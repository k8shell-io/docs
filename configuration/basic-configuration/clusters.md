---
sidebar_position: 11
title: Clusters
see_also:
  - label: Machines
    href: /configuration/basic-configuration/machines
  - label: Clusters (architecture)
    href: /architecture/provisioner/clusters
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Clusters

Clusters give users Kubernetes clusters of their own, in which they are `cluster-admin`: for what a namespace can't hold, such as operators, CRDs, cluster-wide RBAC or ingress controllers, in development and testing as much as in courses and workshops. Each cluster has a control plane in the k8shell cluster and worker nodes on **machines** its organization brings, outside the k8shell cluster. The feature is off until you configure it.

How it works is in [Clusters](/architecture/provisioner/clusters) in the architecture part; how users work with clusters is in the [User Guide](/user-guide/clusters/).

## Prerequisites

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: Why
rows:
  - - "[Kamaji](https://kamaji.clastix.io/)"
    - "Runs each cluster's control plane as pods in the k8shell cluster, with a DataStore for their state (for example Kamaji's default etcd). Without it, the Provisioner turns clusters off with a warning."
  - - "Authorization (\`authz.enabled\`)"
    - "Who may create and use clusters is decided by the [policies](/architecture/authz/domain-workspace#cluster). The chart refuses clusters without it."
  - - "One or more machines"
    - "Hosts outside the k8shell cluster that run the worker nodes, with the k8shell host agent, registered in the Console. See [Machines](/configuration/basic-configuration/machines)."
  - - "The Provisioner's database"
    - "The Provisioner keeps the registered machines and the organizations' plans in its PostgreSQL schema. Without it, there are no machines and no plans."
  - - "[Sveltos](https://projectsveltos.github.io/sveltos/) (optional)"
    - "Installs add-ons, such as an ingress controller or a storage class, into new clusters. Without it, plans can't have add-ons."
  - - "[cert-manager](https://cert-manager.io/) with an issuer for the host agents"
    - "The Provisioner and the agents authenticate each other with mutual TLS; the issuer signs the agents' certificates when they enrol. See [Certificates](#certificates)."
`} />

## Network

<StandardInlineTable data={`
columns:
  - header: From
    width: 170px
  - header: To
    width: 230px
  - header: For
rows:
  - - "The Provisioner"
    - "Each machine's agent address (for example port 9443)"
    - "Enrolling the agents, creating, repairing and deleting workers."
  - - "The machines"
    - "\`controlPlane.address\`, the NodePorts in \`controlPlane.nodePortRange\`"
    - "The workers' kubelets reach their API server and konnectivity server."
  - - "The k8shell cluster"
    - "Each machine's worker block, routed to the machine"
    - "Owners' workspaces reach their clusters' ingress and nodes. Optional; without it, clusters get no ingress address and no node access."
`} />

Keep all of it on private networks, for example a VPN between the k8shell cluster and the machines. The agent only ever answers the Provisioner; the machines never connect to it. The clusters aren't meant to be reachable from the internet: users reach their apps through k8shell, see [Apps in the cluster](/user-guide/clusters/using#apps-in-the-cluster).

Workspaces with broad egress, such as the `system` network class or a blueprint's `allowEgressToCIDRs`, never reach the worker blocks: the Provisioner excludes them from those policies, also for workspaces that already run. Only the owner's workspaces reach a cluster's workers.

## Certificates

The host agents accept only the Provisioner's client certificate, and the Provisioner accepts only agents with a certificate for their machine, from the same CA. With [cert-manager](https://cert-manager.io/), a CA of its own does it:

<StandardInlineTable data={`
columns:
  - header: What
    width: 210px
  - header: Requirements
rows:
  - - "The agents' issuer (\`agentIssuer\`)"
    - "A cert-manager \`ClusterIssuer\`, or an \`Issuer\` in the release namespace, of a CA of its own. When an agent enrols or renews, the Provisioner creates a \`CertificateRequest\` for it in the release namespace; the chart gives it the rights to. cert-manager's default approver approves it; with approver-policy, allow requests for this issuer."
  - - "The Provisioner's client certificate (\`agentSecret\`)"
    - "A Secret in the release namespace, \`hostagent-client\` by default, with \`tls.crt\`, \`tls.key\` and the issuer's CA as \`ca.crt\`. Its first DNS SAN, or else its common name, is the client name the agents accept, for example \`provisioner.k8shell-system\`."
`} />

For example, with a CA from an existing `ClusterIssuer` `root-ca`:

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: hostagent-ca
  namespace: cert-manager              # cert-manager's own namespace
spec:
  isCA: true
  commonName: k8shell host agent CA
  secretName: hostagent-ca
  privateKey: {algorithm: ECDSA, size: 256}
  issuerRef: {kind: ClusterIssuer, name: root-ca}
---
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: hostagent-ca
spec:
  ca: {secretName: hostagent-ca}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: hostagent-client
  namespace: k8shell-system            # the release namespace
spec:
  commonName: provisioner.k8shell-system
  usages: [client auth, digital signature]
  secretName: hostagent-client
  issuerRef: {kind: ClusterIssuer, name: hostagent-ca}
```

The agents' certificates are valid for `agentIssuer.duration`, `2160h` (90 days) by default, and renewed when a third is left; see [Certificates](/configuration/basic-configuration/machines#certificates). The Provisioner reads its client certificate again when the Secret changes, so its renewals need no restart.

## Enabling clusters

:::NumberedList
* **Prepare the certificates.** Create the agents' issuer and the Provisioner's client certificate; see [Certificates](#certificates).
* **Configure the chart.** Set `provisioner.clusters`, at least `agentIssuer`, `controlPlane` and `images`, and the global `plans`, as in the example below.
* **Grant the role.** The chart creates the role `clusters`. Give it to the users who may create clusters; see [Roles](/user-guide/administration/users#roles).
* **Upgrade the release.** **Clusters** appears in the Console for those users, and **Clusters**, **Plans** and **Machines** under **Infrastructure** for administrators.
* **Make plans available.** In each organization, set the roles that may use the global plans, or add plans of its own, under **Infrastructure → Plans**. A plan without roles is offered to nobody. See [Who may use a plan](#who-may-use-a-plan).
* **Add machines.** Prepare each machine and its agent, register it and let it enrol; see [Machines](/configuration/basic-configuration/machines).
:::

```yaml
provisioner:
  clusters:
    enabled: true
    maxPerUser: 1
    agentSecret: hostagent-client
    agentIssuer:
      kind: ClusterIssuer
      name: hostagent-ca
      duration: 2160h                  # the agents' certificates
    controlPlane:
      address: 10.10.0.21              # a k8shell node the machines reach
      nodePortRange: 31600-31699       # two ports per cluster
    images:
      v1.35.11: registry.example.com/k8shell/cluster-node:v1.35.11
    plans:                             # global, in every organization
      - name: small
        description: Two workers, 2 cores and 4 GiB each
        kubernetesVersion: v1.35.11
        workers: 2
        cpus: 2
        memory: 4Gi
        disk: 10Gi
        addons: [base]
      - name: tiny
        description: One worker, 1 core and 2 GiB
        kubernetesVersion: v1.35.11
        workers: 1
        cpus: 1
        memory: 2Gi
        disk: 5Gi
```

The Provisioner checks the configuration at startup and refuses to start with a list of what's wrong, for example a NodePort range outside 30000-32767 or a plan whose Kubernetes version has no image.

## Placement

A cluster's nodes run on the machines of its organization: an organization's machines serve only its own clusters, registered by its organization administrators or by administrators. A new cluster goes to a machine that is **Ready**, isn't [cordoned](/configuration/basic-configuration/machines#maintenance) and has room for all of the plan's nodes: free cores, memory and disk, counted with the machine's [sharing ratios](/configuration/basic-configuration/machines#sharing-cores-memory-and-disk) when it shares them. Of those, it takes the one with the fewest cores left afterwards (best fit), so that larger plans still find a machine. All of a cluster's nodes run on the same machine. If no machine has room for the plan, creating the cluster fails and names the reason per machine.

## Plans

Users create clusters from plans. There are two kinds:

- **Global plans** come from `plans` in the chart values. They are the same in every organization and read-only in the Console.
- **Organization plans** belong to one organization. Administrators and organization administrators create them under **Infrastructure → Plans**, see [Plans](/user-guide/administration/infrastructure/plans); the Provisioner keeps them in its database.

A plan fixes the cluster's size for its whole life. Both kinds have the same fields, in the chart values as in the Console's YAML editor:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`name\`, \`description\`"
    - "What users pick and see. The name is a lowercase DNS label."
  - - "\`kubernetesVersion\`"
    - "For example \`v1.35.11\`. \`images\` needs a node image for it."
  - - "\`workers\`"
    - "Number of worker nodes."
  - - "\`cpus\`"
    - "CPU cores per node. Each node is pinned to that many cores of its machine, shared with other nodes if the machine shares its cores."
  - - "\`memory\`"
    - "Memory per node, for example \`4Gi\`. No swap."
  - - "\`disk\`"
    - "Disk per node for containers, images and volumes, for example \`10Gi\`."
  - - "\`rootDisk\`"
    - "Size of the node's root filesystem. Default: the host agent's \`defaultRootDisk\`."
  - - "\`pidsLimit\`"
    - "Maximum processes per node. Default: the host agent's \`defaultPidsLimit\`."
  - - "\`io\`"
    - "Disk I/O limits per node: \`readBytesPerSecond\`, \`writeBytesPerSecond\` (for example \`100Mi\`), \`readIOPS\`, \`writeIOPS\`. \`0\` or unset: unlimited."
  - - "\`addons\`"
    - "Names of add-on sets installed into the plan's clusters. See [Add-ons](#add-ons)."
  - - "\`controlPlane\`"
    - "Resources of the control plane's pods: \`apiServer\`, \`controllerManager\` and \`scheduler\`, each with \`cpu\` and \`memory\` requests and a \`memoryLimit\`. See [Control plane resources](#control-plane-resources)."
`} />

Changing a plan affects only clusters created afterwards: a cluster keeps a copy of its plan. Deleting a plan leaves its clusters running unchanged.

### Who may use a plan

Each plan lists the roles of its organization whose users may create clusters from it; `*` stands for all users, and with no role, nobody may. Users also need the role `clusters` to create clusters at all; the plan's roles decide which plans they see. A cluster an administrator creates for a user can only have a plan that the user's roles may use.

A global plan's roles are set per organization, in the Console, and start empty: nobody in an organization can use a global plan until its roles are set there. An organization plan can't take the name of a global plan. If the chart values later add a global plan with a name an organization already uses, that organization keeps its own plan under the name.

:::warning
In releases before plans had roles, every user with the role `clusters` could use every plan. After the upgrade, the global plans have no roles in any organization: set them under **Infrastructure → Plans** before users create clusters again.
:::

### Control plane resources

Each cluster's control plane runs in the k8shell cluster, and its requests count against the k8shell cluster's nodes. A plan that sets no `controlPlane` gets resources for clusters in regular use:

<StandardInlineTable data={`
columns:
  - header: Component
    width: 200px
  - header: cpu
    width: 100px
  - header: memory
    width: 100px
  - header: memoryLimit
rows:
  - - "\`apiServer\`"
    - "250m"
    - "512Mi"
    - "1Gi"
  - - "\`controllerManager\`"
    - "100m"
    - "128Mi"
    - "256Mi"
  - - "\`scheduler\`"
    - "50m"
    - "64Mi"
    - "128Mi"
`} />

Lightly used clusters need much less, so that many of them fit. Set only what differs; the rest keeps the defaults:

```yaml
plans:
  - name: course
    description: Two workers, 2 cores and 2 GiB each
    kubernetesVersion: v1.35.11
    workers: 2
    cpus: 2
    memory: 2Gi
    disk: 10Gi
    controlPlane:
      apiServer: { cpu: 100m, memory: 320Mi }
      controllerManager: { cpu: 50m, memory: 64Mi }
      scheduler: { cpu: 25m, memory: 32Mi }
```

With these requests, 120 idle control planes used about 46m CPU and 410 MiB memory each. The limits stay, so a busy control plane still has room above its requests.

### Limits

- `maxPerUser` is how many clusters a user may have at a time, also those an administrator created for them. Default: `1`.
- Who may create clusters, and for whom, comes from the [policies](/architecture/authz/domain-workspace#cluster): by default users with the role `clusters` for themselves, organization administrators for the users of their organization, and administrators for everyone. Which plans they may use comes from the plans' [roles](#who-may-use-a-plan).
- A machine refuses workers that don't fit its free cores, memory or disk, counted with its [sharing ratios](/configuration/basic-configuration/machines#sharing-cores-memory-and-disk).
- Each cluster takes two ports of `controlPlane.nodePortRange`. When none are left, creating a cluster fails and names the range and how many clusters it holds.

## Add-ons

An add-on set is a Sveltos [ClusterProfile](https://projectsveltos.github.io/sveltos/addons/addons/) that you define. When a plan lists the set, the Provisioner registers each of the plan's clusters with Sveltos, labelled `addons.k8shell.io/<set>: "true"`, and the profile installs what it holds into the cluster. A cluster's **Add-ons** tab and `kbox cluster show` show the state the Provisioner reads back from Sveltos. The cluster's status doesn't wait for its add-ons, but `kbox cluster create --wait` does.

```yaml
apiVersion: config.projectsveltos.io/v1beta1
kind: ClusterProfile
metadata:
  name: k8shell-addons-base
spec:
  clusterSelector:
    matchLabels:
      addons.k8shell.io/base: "true"
  syncMode: OneTime                    # once; users may change it later
  helmCharts:
    - repositoryURL: https://traefik.github.io/charts
      repositoryName: traefik
      chartName: traefik/traefik
      chartVersion: 43.0.0
      releaseName: traefik
      releaseNamespace: traefik
      helmChartAction: Install
      values: |
        ingressClass:
          enabled: true
          isDefaultClass: true
        service:
          spec:
            type: NodePort
        ports:
          web:
            nodePort: 30080            # = clusters.ingress.nodePort
            forwardedHeaders:
              insecure: true
```

A typical set holds a default storage class (for example local-path-provisioner), metrics-server for `kubectl top`, and an ingress controller. `syncMode: OneTime` installs the set once, so users may change or remove its parts; a later change of the profile reaches new clusters only.

## Ingress

When a machine has a routed worker block, every cluster on it gets a Service `<id>-ingress` in the organization's namespace, whose endpoints are the cluster's nodes at `ingress.nodePort` (default `30080`). The owner's workspaces reach the cluster's ingress controller through it, and the API Server opens the cluster's Ingresses in the owner's browser at `<host>--<id>.<console domain>`. For this, an add-on set must expose the ingress controller's HTTP port at that NodePort, as in the example above. Set `ingress.enabled: false` to leave the Service out.

## Self-healing

The Provisioner checks every cluster every `reconcileInterval` (default `30s`). A node that stays stopped, or not ready, for `workerRestartAfter` (default `5m`) is restarted; if it still isn't healthy `workerReplaceAfter` later (default `5m`), it's replaced by a new node with an empty disk. A node that failed outright is replaced at once. Tell your users that a replaced node loses its data; see [When a node fails](/user-guide/clusters/using#when-a-node-fails).

## Many small clusters

For a course or a workshop, with a cluster and a workspace for each of a hundred or more users, let the machines [share their resources](/configuration/basic-configuration/machines#sharing-cores-memory-and-disk), give the plan small [control plane resources](#control-plane-resources), and check these limits of the k8shell cluster first. A scale test with 120 clusters ran into each of them:

<StandardInlineTable data={`
columns:
  - header: Limit
    width: 200px
  - header: What to do
rows:
  - - "NodePort range"
    - "Each cluster takes two ports of \`controlPlane.nodePortRange\`: 120 clusters need 240 ports, for example \`31600-31899\`."
  - - "Pods per node"
    - "Each control plane is a pod on the k8shell cluster's nodes, next to the users' workspaces. The kubelet's default of 110 pods per node may be too few: raise its \`max-pods\` (the node's pod network must have the addresses for it)."
  - - "inotify instances"
    - "Each control plane's containers open inotify instances, all counted for root on their node. With \`fs.inotify.max_user_instances\` at 1,024 (the kernel's default is 128), a node with about 60 control planes can't start more API servers: they fail with \`too many open files\`. Raise it to \`8192\` on the nodes that run control planes."
  - - "Kamaji"
    - "Kamaji's controller needs more memory with every control plane: about 1 GiB for 120. Give it a memory limit of 2 GiB, or it is killed for lack of memory and no control plane is created or changed until it is back."
  - - "Connection tracking"
    - "Workspaces reach their clusters' ingress and nodes over the network between the k8shell cluster and the machines. A router, firewall or NAT gateway on that path tracks each connection: with many workspaces opening connections, its table can fill up and it drops new connections, the clusters' health checks included. Size the table for it, or leave routed traffic between the networks untracked."
  - - "Cluster DNS"
    - "Every new connection from a workspace looks up its cluster's \`<id>-ingress\` Service name in the k8shell cluster's DNS. Give the DNS enough replicas and CPU for many workspaces at once."
`} />

The machines' own limits are in [Many clusters on a machine](/configuration/basic-configuration/machines#many-clusters-on-a-machine).

All `provisioner.clusters` values are listed in the [values reference](/configuration/helm-charts/service-values#provisionerclusters).
