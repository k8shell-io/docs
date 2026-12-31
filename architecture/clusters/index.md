---
title: Clusters
see_also:
  - label: Configuring Clusters
    href: /configuration/clusters/
  - label: Machines
    href: /configuration/clusters/machines
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Clusters

A cluster is a user's own Kubernetes cluster. Its control plane runs as pods in the k8shell cluster, managed by [Kamaji](https://kamaji.clastix.io/); its worker nodes run on machines the cluster's organization brings, outside the k8shell cluster, each node a [Sysbox](https://github.com/nestybox/sysbox) system container. The Provisioner creates both, keeps them healthy and removes them. Configuring the feature is in [Clusters](/configuration/clusters/).

![Clusters architecture](diagram:drawings/clusters.diagram.yaml)

:::NumberedList
* **Request.** The API Server checks the [policy](/architecture/authz/domain-workspace#cluster) and that one of the owner's roles may use the [plan](#plans), and asks the Provisioner to create the cluster. The Provisioner checks the per-user limit and picks a ready machine of the organization that has room for the plan; see [Placement](/configuration/clusters#placement).
* **Control plane.** The Provisioner creates a Kamaji `TenantControlPlane` in the organization's namespace, with two NodePorts from its range, the API server and the konnectivity server, and the plan's [control plane resources](/configuration/clusters/plans#control-plane-resources).
* **Host agent.** Once the control plane is up, the Provisioner installs the pod network into the cluster, creates a bootstrap token, and asks the machine's agent, over gRPC with mutual TLS, to create the workers.
* **Workers.** The agent runs each worker as a Sysbox container pinned to the plan's cores, with a memory limit, a process limit, a ZFS volume for its data and I/O limits, in a network and firewall chain of the cluster's own. A machine can [share](/configuration/clusters/machines#sharing-cores-memory-and-disk) its cores, memory and disk between workers.
* **Join.** Inside each worker, systemd starts containerd, and the agent runs `kubeadm join` against the control plane's NodePort on the k8shell cluster.
* **Add-ons.** If the plan has add-on sets, the Provisioner registers the cluster with Sveltos, whose ClusterProfiles install them.
* **kubectl.** The owner's workspaces reach the API server at the control plane's Service, `https://<id>.<namespace>.svc:<port>`.
* **Apps.** The owner's workspaces reach the workers' ports, and the cluster's ingress controller through a Service `<id>-ingress`. The API Server opens the cluster's Ingresses in the owner's browser.
:::

## The cluster's record

The Provisioner keeps no table of clusters. The `TenantControlPlane` is the record: its labels hold the owner, organization and machine, its annotations the plan and the last observed status. A worker's spec is kept in its container's labels on the machine. So the Provisioner recovers its whole state after a restart, and deleting a `TenantControlPlane` by hand leaves orphaned workers, which the Provisioner removes once their cluster has stayed unlisted for 10 minutes. The wait keeps a cluster missing from one listing, for example during an upgrade, from losing its workers.

## Plans

The Provisioner keeps the organizations' plans in its PostgreSQL schema: one row per organization and name, with the plan's fields and its roles. The global plans come from its configuration and aren't stored; for them it keeps only each organization's roles. In an organization, its own plan wins over a global plan of the same name. Who manages plans is in [Plans](/user-guide/administration/infrastructure/plans); the fields are in [Plans](/configuration/clusters/plans#plans).

The Provisioner copies the plan into a new cluster's record, so changing or deleting the plan later doesn't touch the cluster. Which plans a user may use is decided by the API Server from the plans' roles, not by a policy.

Each plan has a revision: a hash of its fields and roles, for a global plan of its fields and that organization's roles. An update may name the revision it was made from. The Provisioner then checks and stores the update in one transaction, under a lock for the plan, and refuses it if the plan changed in between; the API Server answers `409`, and the Console offers to reload the plan.

## Reconciling

One Provisioner replica at a time, chosen with a Kubernetes Lease, reconciles every cluster every `reconcileInterval`:

- It checks the [machines](/architecture/clusters/machines): it enrols those whose agent waits with a token, asks the enrolled agents for their workers, capacity and sharing ratios, and renews their certificates.
- It creates workers that are missing, and replaces failed ones.
- It repairs unhealthy workers: a worker that stays stopped, or whose node stays not ready, for `workerRestartAfter` is restarted through its agent, and replaced if it still isn't healthy `workerReplaceAfter` later. A replacement first deletes the old Node object, because a new worker of the same name can't join while it exists.
- It deletes clusters: their workers through the agent first, then the control plane. A machine that stays unreachable holds a deletion for `deleteUnreachableAfter` only; then the control plane goes and the workers are left behind. Workers whose cluster no longer exists are deleted once they have been seen for `orphanGrace` (10 minutes), so those come off a machine that comes back.
- It sets the status. **Ready** needs every worker running, every node ready, and the cluster's system workloads ready: the pod network and kube-proxy DaemonSets with a ready pod on every node, and all CoreDNS replicas. Before that the cluster is **Provisioning**; after it, a problem makes it **Degraded**.
- It keeps the access objects and the add-on registration in step with the cluster.

The host agents repair what they can on their own: they start stopped workers, restart those that ran through a restart of the container runtime, and clean up what the runtime left behind. See [What the agent repairs](/configuration/clusters/machines#what-the-agent-repairs).

## Access

Clusters aren't reachable from outside k8shell. Inside it:

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: How
rows:
  - - "The API server"
    - "The control plane's Service in the organization's namespace. The kubeconfig from \`cluster:kubeconfig\` uses its in-cluster name, which is in the API server's certificate."
  - - "The workers' ports"
    - "When the machine has a routed worker block, a NetworkPolicy in the organization's namespace lets the owner's workspace pods reach the cluster's worker addresses."
  - - "The ingress controller"
    - "A Service \`<id>-ingress\` without a selector, whose EndpointSlice the Provisioner fills with the workers at the ingress NodePort."
  - - "Ingresses in the browser"
    - "The API Server serves \`<host>--<id>.<console domain>\` and \`<id>.<console domain>\` behind the Console's sign-in, for the owner only (\`cluster:proxy\`), and forwards them to \`<id>-ingress\` with \`Host: <host>\`."
`} />

Workspaces with broad egress, the `system` network class or a blueprint's `allowEgressToCIDRs`, would otherwise reach every worker. The Provisioner excludes the machines' worker blocks from their policies: new workspaces get the exclusion when they are created, and when a machine reports a new block, the Provisioner updates the policies of the workspaces that already exist.

## Deleting

Deleting a cluster removes its add-on registration, then its workers on the machine (containers, volumes, network and firewall rules), then its `TenantControlPlane`, with which Kamaji removes the control plane and its data. The cluster shows **Deleting** until the control plane is gone.

## In this section

- [Machines and the Host Agent](/architecture/clusters/machines): the hosts the workers run on, and how their agents enrol and renew their certificates.
- [Workspaces in Clusters](/architecture/clusters/workspaces): workspaces in a user's cluster, injected into a workload or standalone.
