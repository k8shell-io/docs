---
sidebar_position: 12
title: Machines
see_also:
  - label: Clusters
    href: /configuration/basic-configuration/clusters
  - label: Machines (User Guide)
    href: /user-guide/administration/machines
  - label: Clusters (architecture)
    href: /architecture/provisioner/clusters
---

# Machines

The worker nodes of [clusters](/configuration/basic-configuration/clusters) run on machines: hosts that an organization brings for its clusters, outside the k8shell cluster. Each runs the k8shell **host agent**, which creates, repairs and deletes the nodes for the Provisioner. A machine isn't a Kubernetes node itself, and k8shell neither creates nor changes it: you prepare it, register it in the Console, and its agent enrols with a one-time token.

A machine runs nodes as [Sysbox](https://github.com/nestybox/sysbox) system containers on Docker: each node has its own systemd, containerd and kubelet, pinned to cores of its own, with a ZFS volume for its data. That suits many small clusters on one machine, with nodes that start in seconds.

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
    - "\`net.bridge.bridge-nf-call-iptables=1\`, \`net.bridge.bridge-nf-call-ip6tables=1\`, \`net.ipv4.ip_forward=1\`."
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
    - "Where the agent keeps what it gets when it enrols: its key and certificate, the CA of the Provisioner's certificate and the client names it accepts. Default: \`/var/lib/k8shell/hostagent\`."
  - - "\`enrolmentTokenFile\`"
    - "Where the agent reads its enrolment token. It removes the file once enrolled. Default: \`/etc/k8shell/hostagent-enrolment-token\`."
  - - "\`storage.workersDataset\`"
    - "The ZFS dataset under which each node gets a sparse volume of the plan's \`disk\` size, formatted XFS and mounted under \`mountRoot\`. The node's \`/var/lib/containerd\` and \`/var/lib/kubelet\` are on it."
  - - "\`storage.sharedDevices\`"
    - "Other block devices the nodes write to; a plan's \`io\` limits apply to them as well."
  - - "\`resources\`"
    - "Cores and memory kept for the machine, and the defaults for plans that don't set \`pidsLimit\` or \`rootDisk\`."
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

## Registering and enrolling

:::NumberedList
* **Register.** Under **Administration → Machines**, select **Register**, and give the machine's organization, a name and the agent address, the `listen` address as the Provisioner reaches it. The Console shows the machine's enrolment token once. See [Machines](/user-guide/administration/machines) in the User Guide.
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

**Delete** removes a machine from k8shell. Delete the clusters with nodes on it first: as long as it runs nodes, deleting it fails. Deleting also releases the agent: it deletes its certificate and key and waits for a new enrolment token, so the machine can be registered again, in this installation or another. Nothing else on the machine changes. If the Provisioner can't reach the agent, the machine is deleted anyway and the Console says so: then remove the agent's `stateDir` on the machine before it is registered again.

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
* **Check.** Under **Administration → Clusters**, filter on `host=<machine>` and wait until the clusters are **Ready**. The Provisioner repairs nodes that don't come back on their own.
* **Uncordon.** Remove the cordon file.
:::

Tell the users of the machine's clusters in advance, for example with an [announcement](/user-guide/administration/platform/announcements): their nodes restart, and a node that has to be replaced loses its data.

## Data on replaced nodes

A node's disk is its volume on the machine. A restart keeps it. A replaced node gets a new, empty volume: images, containers and the volumes of local storage classes are gone, and the workloads that lived only there have to be created again. The cluster's API objects are kept, because they live in the control plane's DataStore, not on the nodes. Deleting a cluster deletes its volumes.
