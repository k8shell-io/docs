---
sidebar_position: 12
title: Machines
see_also:
  - label: Clusters
    href: /configuration/basic-configuration/clusters
  - label: Machines (User Guide)
    href: /user-guide/administration/infrastructure/machines
  - label: Clusters (architecture)
    href: /architecture/provisioner/clusters
---

# Machines

The worker nodes of [clusters](/configuration/basic-configuration/clusters) run on machines: hosts that an organization brings for its clusters, outside the k8shell cluster. Each runs the k8shell **host agent**, which creates, repairs and deletes the nodes for the Provisioner. A machine isn't a Kubernetes node itself, and k8shell neither creates nor changes it: you prepare it, register it in the Console, and its agent enrols with a one-time token.

A machine runs nodes as [Sysbox](https://github.com/nestybox/sysbox) system containers on Docker: each node has its own systemd, containerd and kubelet, pinned to as many cores as its plan has, with a ZFS volume for its data. That suits many small clusters on one machine, with nodes that start in seconds. A machine can also [share](#sharing-cores-memory-and-disk) its cores, memory and disk between nodes, so that many lightly used clusters fit on a few machines.

## Requirements

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: Requirement
rows:
  - - "Operating system"
    - "A Linux with cgroup v2 and a kernel Sysbox supports. Tested with Ubuntu 24.04 on amd64."
  - - "Container runtime"
    - "Docker CE with Sysbox CE 0.7 registered as the runtime \`sysbox-runc\`."
  - - "Storage"
    - "A ZFS pool. The agent creates one sparse volume per node in a dataset of it (\`storage.workersDataset\`). Docker's and Sysbox's data (\`/var/lib/docker\`, \`/var/lib/sysbox\`) on XFS with project quotas, so that a node's root filesystem can be limited."
  - - "Kernel modules"
    - "Loaded at boot, because a node can't load modules: \`br_netfilter\`, \`bridge\`, \`overlay\`, \`veth\`, \`vxlan\`, the conntrack, NAT and nftables modules, \`ip_tables\` and the \`xt_*\` matches that kube-proxy and the pod network use."
  - - "Sysctls"
    - "\`net.bridge.bridge-nf-call-iptables=1\`, \`net.bridge.bridge-nf-call-ip6tables=1\`, \`net.ipv4.ip_forward=1\`. With more than about 15 clusters, a larger neighbour table too; see [Many clusters on a machine](#many-clusters-on-a-machine)."
  - - "Network"
    - "A private address the Provisioner reaches the agent at, and a route to the k8shell cluster's \`controlPlane.address\`; see [Network](/configuration/basic-configuration/clusters#network). Docker's address pools must not overlap the k8shell cluster's networks."
  - - "Node image"
    - "An image per Kubernetes version with systemd, containerd, kubeadm and kubelet, listed in \`provisioner.clusters.images\`."
`} />

Without `br_netfilter` after a reboot, the pod network of every cluster on the machine fails while its nodes still look ready. Load the modules from `/etc/modules-load.d/` and set the sysctls in `/etc/sysctl.d/`, not only at runtime.

## The host agent

The agent is a single binary, run by systemd as root. It listens for the Provisioner on the machine's private address, with mutual TLS. It keeps no database: a node's spec is stored in its container's labels, its state in a file on its volume.

The binary is `/usr/local/bin/hostagent`, its systemd unit `hostagent`.

Its configuration is `/etc/k8shell/hostagent.yaml`:

```yaml
listen: 10.20.0.11:9443              # private address, never public
storage:
  workersDataset: pool1/workers
  mountRoot: /var/lib/k8shell-workers
  sharedDevices:                      # Docker/Sysbox volumes, limited too
    - /dev/zvol/pool1/docker
    - /dev/zvol/pool1/sysbox
resources:
  reservedCPUs: "0"                   # cores never given to nodes
  reservedMemory: 4Gi                 # memory kept for the machine
  defaultPidsLimit: 4096
  defaultRootDisk: 10Gi
  overcommit:                         # sharing between nodes; 1: none
    cpu: 3
    memory: 1.4
    disk: 2
workerBlock: 10.240.8.0/22            # routed node addresses; optional
siteSources: [10.10.0.0/24]           # k8shell's nodes, as seen here
dnsServers: [1.1.1.1, 8.8.8.8]
reconcileSeconds: 60
cordonFile: /etc/k8shell/cordon
```

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`listen\`"
    - "Address and port of the gRPC API. The machine's agent address in k8shell must lead here."
  - - "\`stateDir\`"
    - "Where the agent keeps what it gets when it enrols (its key and certificate, the CA of the Provisioner's certificate and the client names it accepts) and the usage history of the machine and its nodes: one point a minute for a day, kept across restarts. Default: \`/var/lib/k8shell/hostagent\`."
  - - "\`enrolmentTokenFile\`"
    - "Where the agent reads its enrolment token. It removes the file once enrolled. Default: \`/etc/k8shell/hostagent-enrolment-token\`."
  - - "\`storage.workersDataset\`"
    - "The ZFS dataset under which each node gets a sparse volume of the plan's \`disk\` size, formatted XFS and mounted under \`mountRoot\`. The node's \`/var/lib/containerd\` and \`/var/lib/kubelet\` are on it."
  - - "\`storage.sharedDevices\`"
    - "Other block devices the nodes write to; a plan's \`io\` limits apply to them as well."
  - - "\`resources\`"
    - "Cores and memory kept for the machine, and the defaults for plans that don't set \`pidsLimit\` or \`rootDisk\`."
  - - "\`resources.overcommit\`"
    - "How far nodes share the machine: \`cpu\` (1 to 8), \`memory\` (1 to 2) and \`disk\` (1 to 10). Default: \`1\` each, no sharing. See [Sharing cores, memory and disk](#sharing-cores-memory-and-disk)."
  - - "\`workerBlock\`"
    - "An address range the k8shell cluster routes to this machine. Each cluster gets a subnet of it, sized to its nodes, so owners' workspaces reach their nodes and ingress. Empty: Docker's pools; clusters on the machine then get no ingress address and no node access."
  - - "\`siteSources\`"
    - "The addresses the k8shell cluster's traffic comes from at this machine (its nodes, or the VPN addresses they use). Only they reach the nodes in \`workerBlock\`, on any port; the Provisioner's network policies then decide which workspaces may. Required with \`workerBlock\`."
  - - "\`workerNetworks\`"
    - "The range of Docker's pools, used when there is no \`workerBlock\`."
  - - "\`dnsServers\`"
    - "Upstream resolvers of the nodes' kubelets, and so of the clusters' DNS, when the Provisioner sends none."
  - - "\`reconcileSeconds\`"
    - "How often the agent checks its nodes, firewall rules and limits. Default: \`60\`."
  - - "\`cordonFile\`"
    - "While this file exists, the machine is cordoned; see [Maintenance](#maintenance). Default: \`/etc/k8shell/cordon\`."
`} />

## Sharing cores, memory and disk

Without sharing, a node owns its cores, and its memory and disk are counted in full: a machine is full after as many nodes as its cores and memory hold, even when they're idle. Lightly used clusters, such as one for each participant of a course, use a fraction of that. With `resources.overcommit`, the nodes share the machine:

<StandardInlineTable data={`
columns:
  - header: Ratio
    width: 150px
  - header: How nodes share
rows:
  - - "\`cpu\`"
    - "A node stays pinned to as many cores as its plan has, so it never gets more, but a core takes up to \`cpu\` nodes (rounded up), the least used cores first. The nodes' cores add up to at most the usable cores (all but \`reservedCPUs\`) times \`cpu\`. Busy nodes on the same cores slow each other down; nothing fails."
  - - "\`memory\`"
    - "A node's limit stays its plan's memory. The limits add up to at most the usable memory (less \`reservedMemory\`) times \`memory\`. Each node reserves its limit divided by \`memory\`: when the machine runs short, the kernel takes memory back from the nodes above their reservation first. If the nodes together use more than the machine has, workloads or nodes are killed for lack of memory, so \`memory\` is at most 2."
  - - "\`disk\`"
    - "A node's volume is sparse: it takes space only as the node writes to it. The volumes' sizes add up to at most the pool's size times \`disk\`. If the pool fills up, writes fail on every node of the machine, so watch the pool's use."
`} />

The agent reports its ratios. The Provisioner places clusters by what each machine can take with them (see [Placement](/configuration/basic-configuration/clusters#placement)), and the machine's page in the Console shows the cores, memory and disk allocated against the shared amounts. [Machine usage](/user-guide/administration/monitoring/machine-usage) shows all machines with what they allocate and use.

To change the ratios, edit the configuration and restart the agent (`systemctl restart hostagent`); its nodes keep running. The new ratios count for the nodes created afterwards: running nodes keep their cores and reservations. A machine with more allocated than its new ratios allow takes no new nodes until enough clusters are deleted.

### Choosing the ratios

- **`cpu`**: by how busy the nodes are on average. Nodes of courses and workshops idle most of the time, and `3` leaves plenty of room.
- **`memory`**: carefully. A node with a small application uses well under its limit: about 1 GiB of its 2 GiB under load in the test below. Stay at `1` for nodes whose workloads fill their memory, and between `1.2` and `1.5` for light use.
- **`disk`**: by how much the nodes write. `2` suits nodes that hold images and small volumes.

The ratios of a scale test with 120 clusters, one for each of 120 users running a small web shop:

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: Size
rows:
  - - "Plan"
    - "2 workers of 2 cores, 2 GiB memory and 10 GiB disk each"
  - - "Machines"
    - "6, each with 32 cores, 64 GiB memory and a 250 GiB ZFS pool; 1 core and 4 GiB reserved"
  - - "Ratios"
    - "\`cpu: 3\`, \`memory: 1.4\`, \`disk: 2\`"
  - - "Per machine"
    - "20 clusters, 40 nodes: 80 of 93 shared cores, 80 of 82 GiB shared memory and 400 of 500 GiB shared disk allocated"
  - - "Under load"
    - "All 120 shops together served about 1,200 requests a second with a median response of 7 ms. Each machine had 2 to 4 cores busy and about 41 GiB of memory in use."
`} />

## Many clusters on a machine

All of a machine's network namespaces share one neighbour (ARP) table: the machine's own, its nodes' and their pods'. Each cluster takes about 60 entries, more with more pods, and the kernel's default limit is 1,024. Above about 15 clusters, the machine drops packets once the table is full: connections to the clusters' ingress and nodes time out at random, and the kernel log repeats `neighbour: arp_cache: neighbor table overflow!`. Raise the limits in `/etc/sysctl.d/`:

```ini
net.ipv4.neigh.default.gc_thresh1 = 4096
net.ipv4.neigh.default.gc_thresh2 = 8192
net.ipv4.neigh.default.gc_thresh3 = 16384
```

That is room for well over 100 clusters, and an entry takes under a kilobyte of memory. What many clusters need in the k8shell cluster is in [Many small clusters](/configuration/basic-configuration/clusters#many-small-clusters).

## Registering and enrolling

:::NumberedList
* **Register.** Under **Infrastructure → Machines**, select **Register**, and give the machine's organization, a name and the agent address, the `listen` address as the Provisioner reaches it. The Console shows the machine's enrolment token once. See [Machines](/user-guide/administration/infrastructure/machines) in the User Guide.
* **Give the agent the token.** On the machine, save the token in `/etc/k8shell/hostagent-enrolment-token`, readable only by root, with the command the Console shows.
* **Start the agent.** Until it has a token, the agent waits for one and looks for it every few seconds. With the token, it serves the enrolment on its `listen` address.
* **Enrolment.** The Provisioner connects within a minute. The agent and the Provisioner prove to each other that they know the token, and the agent gets its certificate, signed by the installation's agent issuer. It removes the token and from then on accepts only the Provisioner. The machine is **Ready** and shows its cores, memory and system.
:::

The token is valid for 24 hours and works once. If it expires or is lost, select **New enrolment token** on the machine's page; the old one stops working. How the enrolment is secured is in [Enrolment](/architecture/provisioner/clusters#enrolment).

## Certificates

The agent's certificate names the machine's ID and is valid for `agentIssuer.duration`, 90 days by default; see [Certificates](/configuration/basic-configuration/clusters#certificates). When a third of it is left, the Provisioner renews it over the agent's mutual TLS: the agent makes a new key, the issuer signs its request, and the agent serves with the new certificate. Nothing needs to be done on the machine.

If a renewal fails, the machine's page says so, with the date the certificate expires, and the Provisioner tries again on every check. Once the certificate has expired, the Provisioner can't reach the agent and the machine is **Unreachable**: delete the machine, remove the agent's `stateDir` on the machine, and register and enrol it again.

## Changing and removing a machine

On a machine's page, **Edit** changes its description and agent address; its name stays. The agent stays enrolled with a new address: change `listen` on the machine, or the route to it, to match.

**Delete** removes a machine from k8shell. Delete the clusters with nodes on it first: as long as it runs nodes, deleting it fails. A lost machine doesn't hold its clusters for good: a cluster being deleted waits `deleteUnreachableAfter` (default `10m`, in the Provisioner's cluster configuration) for an **Unreachable** machine, then deletes its control plane and leaves its nodes behind. Once no cluster uses the unreachable machine, it can be deleted even though its agent last reported nodes. If the machine comes back, register and enrol it again: the Provisioner removes the nodes of deleted clusters on it. Deleting also releases the agent: it deletes its certificate and key and waits for a new enrolment token, so the machine can be registered again, in this installation or another. Nothing else on the machine changes. If the Provisioner can't reach the agent, the machine is deleted anyway and the Console says so: then remove the agent's `stateDir` on the machine before it is registered again.

Every cluster gets a Docker network and a firewall chain of its own: its nodes reach their control plane and the internet, but not the machine, other clusters' nodes or the networks behind it. The agent applies the rules again on every check, so a Docker restart that drops them doesn't leave a node unconfined.

## What the agent repairs

On every check, the agent:

- starts nodes that have stopped, for example after a reboot or a crash, except nodes that failed;
- restarts nodes that have been running since before the container runtime (Sysbox) last started: they look up, but their kubelet is gone;
- before it starts a node, unmounts what an earlier Sysbox left for the container, and gives files on the node's volume that ended up owned in the machine's Sysbox ID range back the owners the node sees;
- reapplies the firewall rules, the I/O limits and the volume mounts.

What the agent can't repair, the Provisioner does: it restarts a node that stays stopped or not ready, and replaces it if that doesn't help. See [Self-healing](/configuration/basic-configuration/clusters#self-healing).

## Maintenance

Running nodes don't survive a restart of the container runtime, so never let a machine update Docker, containerd or Sysbox by itself:

- Hold their packages (for example `apt-mark hold docker-ce docker-ce-cli containerd.io sysbox-ce`), and allow other security updates.
- Keep `needrestart` from restarting their services after a library update, for example in `/etc/needrestart/conf.d/`:

  ```perl
  $nrconf{override_rc}->{qr(^(?:docker|containerd)\.service$)} = 0;
  $nrconf{override_rc}->{qr(^sysbox(?:-mgr|-fs)?\.service$)} = 0;
  ```

Update the runtime, change Docker's configuration and reboot in a planned maintenance, one machine at a time:

:::NumberedList
* **Cordon.** Write the reason into the cordon file, for example `echo "runtime update" > /etc/k8shell/cordon`. The machine takes no new clusters; when no other machine has room, creating a cluster fails with this reason. Existing clusters keep running.
* **Update.** Unhold and upgrade the packages, apply Docker's configuration, reboot if needed. The nodes stop with the runtime. When it's back, the agent starts them again, and restarts those that kept running without it.
* **Check.** Under **Infrastructure → Clusters**, filter on `host=<machine>` and wait until the clusters are **Ready**. The Provisioner repairs nodes that don't come back on their own.
* **Uncordon.** Remove the cordon file.
:::

Tell the users of the machine's clusters in advance, for example with an [announcement](/user-guide/administration/platform/announcements): their nodes restart, and a node that has to be replaced loses its data.

## Data on replaced nodes

A node's disk is its volume on the machine. A restart keeps it. A replaced node gets a new, empty volume: images, containers and the volumes of local storage classes are gone, and the workloads that lived only there have to be created again. The cluster's API objects are kept, because they live in the control plane's DataStore, not on the nodes. Deleting a cluster deletes its volumes.
