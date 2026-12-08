---
sidebar_position: 11
title: Clusters
see_also:
  - label: Cluster Hosts
    href: /configuration/basic-configuration/cluster-hosts
  - label: Clusters (architecture)
    href: /architecture/provisioner/clusters
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Clusters

Clusters give users Kubernetes clusters of their own, in which they are `cluster-admin`: for what a namespace can't hold, such as operators, CRDs, cluster-wide RBAC or ingress controllers, in development and testing as much as in courses and workshops. Each cluster has a control plane in the k8shell cluster and worker nodes on **cluster hosts**, machines outside the k8shell cluster. The feature is off until you configure it.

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
  - - "One or more cluster hosts"
    - "Machines outside the k8shell cluster that run the worker nodes, with the k8shell host agent. See [Cluster Hosts](/configuration/basic-configuration/cluster-hosts)."
  - - "[Sveltos](https://projectsveltos.github.io/sveltos/) (optional)"
    - "Installs add-ons, such as an ingress controller or a storage class, into new clusters. Without it, plans can't have add-ons."
  - - "A certificate authority for the host agents"
    - "The Provisioner and the agents authenticate each other with mutual TLS. See [Certificates](#certificates)."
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
    - "Each host agent, at its address and port (for example 9443)"
    - "Creating, repairing and deleting workers."
  - - "The cluster hosts"
    - "\`controlPlane.address\`, the NodePorts in \`controlPlane.nodePortRange\`"
    - "The workers' kubelets reach their API server and konnectivity server."
  - - "The k8shell cluster"
    - "Each host's worker block, routed to the host"
    - "Owners' workspaces reach their clusters' ingress and nodes. Optional; without it, clusters get no ingress address and no node access."
`} />

Keep all of it on private networks, for example a VPN between the k8shell cluster and the hosts. The clusters aren't meant to be reachable from the internet: users reach their apps through k8shell, see [Apps in the cluster](/user-guide/clusters/using#apps-in-the-cluster).

Workspaces with broad egress, such as the `system` network class or a blueprint's `allowEgressToCIDRs`, never reach the worker blocks: the Provisioner excludes them from those policies, also for workspaces that already run. Only the owner's workspaces reach a cluster's workers.

## Certificates

The host agent accepts only clients with a certificate from its CA, and the Provisioner accepts only agents with a server certificate from the same CA. With cert-manager, a CA issuer of its own does it:

<StandardInlineTable data={`
columns:
  - header: Certificate
    width: 210px
  - header: Requirements
rows:
  - - "Provisioner (client)"
    - "A Secret in the release namespace, \`hostagent-client\` by default (\`agentSecret\`), with \`tls.crt\`, \`tls.key\` and the CA as \`ca.crt\`. Its common name or a DNS or URI SAN must be in the agents' \`allowedClients\`, for example \`provisioner.k8shell-system\`."
  - - "Each host agent (server)"
    - "Common name or DNS SAN: the host's \`name\` in the values; an IP SAN: the address the Provisioner connects to."
`} />

The Provisioner and the agents read their certificates again when the files change, so renewals need no restart.

## Enabling clusters

:::NumberedList
* **Prepare the hosts.** Set up each cluster host and its agent; see [Cluster Hosts](/configuration/basic-configuration/cluster-hosts).
* **Configure the chart.** Set `provisioner.clusters`, at least `hosts`, `controlPlane`, `images` and `plans`, as in the example below.
* **Grant the role.** The chart creates the role `clusters`. Give it to the users who may create clusters; see [Roles](/user-guide/administration/users#roles).
* **Upgrade the release.** **Clusters** appears in the Console for those users, and under **Administration** for administrators.
:::

```yaml
provisioner:
  clusters:
    enabled: true
    maxPerUser: 1
    agentSecret: hostagent-client
    hosts:
      - name: host-1
        address: 10.20.0.11:9443       # the agent, on a private network
        organizations: ["*"]           # or a list of organization names
    controlPlane:
      address: 10.10.0.21              # a k8shell node the hosts reach
      nodePortRange: 31600-31699       # two ports per cluster
    images:
      v1.35.11: registry.example.com/k8shell/cluster-node:v1.35.11
    plans:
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

## Hosts

Each entry in `hosts` is one cluster host. `organizations` lists the organizations whose clusters may run on it; `"*"` or an empty list allows all. A new cluster goes to a host its organization may use, that isn't [cordoned](/configuration/basic-configuration/cluster-hosts#maintenance) and that has room for all of the plan's nodes. Of those, it takes the one with the fewest cores left afterwards (best fit), so that larger plans still find a host. All of a cluster's nodes run on the same host. If no host has room for the plan, creating the cluster fails and names the reason per host.

## Plans

Users create clusters from plans. A plan fixes the cluster's size for its whole life:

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
    - "CPU cores per node. Each node gets cores of its own on the host."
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
`} />

Changing a plan affects only clusters created afterwards: a cluster keeps a copy of its plan.

### Limits

- `maxPerUser` is how many clusters a user may have at a time, also those an administrator created for them. Default: `1`.
- Who may create clusters, and for whom, comes from the [policies](/architecture/authz/domain-workspace#cluster): by default users with the role `clusters` for themselves, organization administrators for the users of their organization, and administrators for everyone.
- A host refuses workers that don't fit its free cores, memory or disk. Cores and memory aren't shared between nodes.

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

When a cluster host has a routed worker block, every cluster on it gets a Service `<id>-ingress` in the organization's namespace, whose endpoints are the cluster's nodes at `ingress.nodePort` (default `30080`). The owner's workspaces reach the cluster's ingress controller through it, and the API Server opens the cluster's Ingresses in the owner's browser at `<host>--<id>.<console domain>`. For this, an add-on set must expose the ingress controller's HTTP port at that NodePort, as in the example above. Set `ingress.enabled: false` to leave the Service out.

## Self-healing

The Provisioner checks every cluster every `reconcileInterval` (default `30s`). A node that stays stopped, or not ready, for `workerRestartAfter` (default `5m`) is restarted; if it still isn't healthy `workerReplaceAfter` later (default `5m`), it's replaced by a new node with an empty disk. A node that failed outright is replaced at once. Tell your users that a replaced node loses its data; see [When a node fails](/user-guide/clusters/using#when-a-node-fails).

All `provisioner.clusters` values are listed in the [values reference](/configuration/helm-charts/service-values#provisionerclusters).
