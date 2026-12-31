---
sidebar_position: 4
title: Permissions and Minimal Installations
sidebar_label: Permissions
---

# Permissions and Minimal Installations

The k8shell chart creates cluster-wide RBAC only for the features that need it; everything else is namespaced. So k8shell can be installed by a cluster administrator with every feature, or with fewer permissions and the features that need cluster-wide access turned off. The [Quick Start](quickstart.md) script finds out which installation your permissions allow and sets these values for you.

## Features that need cluster-wide permissions

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 220px
  - header: Values
    width: 250px
  - header: Needs, cluster-wide
rows:
  - - "Organizations, each with its own workspace namespace"
    - "\`organizations.enabled\` (default \`true\`)"
    - "Create, label and delete namespaces; RoleBindings, and \`bind\` on the Provisioner's workspace ClusterRole."
  - - "Node pools and placement options"
    - "\`provisioner.nodeSelectorKeys\` (default: two keys)"
    - "Read nodes."
  - - "Node usage"
    - "\`provisioner.nodeUsage.enabled\` (default \`false\`) and its parts"
    - "Read nodes; for the optional parts, node metrics and other pods."
  - - "Injection into every namespace"
    - '\`provisioner.injectNamespaces: ["*"]\`'
    - "The injection rights in every namespace. Namespaces listed explicitly get a Role each instead."
  - - "Redirect to the [Gateway](/architecture/gateway/workspaces#with-cilium)"
    - "\`gateway.redirect.enabled\` (default \`false\`)"
    - "Create a CiliumClusterwideEnvoyConfig; read CiliumNodes."
`} />

With organizations off there is a single organization, the only entry of `identity.organizations`; it can't be deleted, and no other can be added. Its workspaces run in `organizations.defaultNamespace.name` (default `<provisioner.targetNamespace>-<organization>`), which the chart sets up with a Role. The Console shows which features are turned off.

## Installation without cluster-wide RBAC

A minimal installation creates no cluster-scoped object at all:

```yaml
organizations:
  enabled: false
  defaultNamespace:
    create: false   # the namespace exists already; true lets the chart create it (a Namespace is cluster-scoped)
provisioner:
  nodeSelectorKeys: []
  nodeUsage:
    enabled: false
```

The namespaces it uses must exist: the release namespace, `provisioner.targetNamespace`, and the workspace namespace, which may be the target namespace.

## Installation as a namespace administrator

A user bound to Kubernetes' built-in `admin` role in those namespaces can install the minimal installation, as long as the Roles it creates hold nothing beyond `admin`. Two more features need more than that and are turned off:

```yaml
organizations:
  defaultNamespace:
    quota: false      # no organization quota: namespace admins may not change their quotas
provisioner:
  liveResize: false   # no in-place resize (pods/resize): resources change when a workspace is provisioned again
```

On clusters with Cilium, workspaces also need CiliumNetworkPolicies, which Cilium doesn't add to the `admin` role by default. A cluster administrator has to aggregate them into `admin` first.

## Clusters

[Clusters](/configuration/clusters/) need no cluster-wide RBAC of k8shell's own, but they need [Kamaji](https://kamaji.clastix.io/) in the cluster, and [Sveltos](https://projectsveltos.github.io/sveltos/) for plans with add-ons. A cluster administrator installs those. In the workspace namespaces, the Provisioner then also gets these rights:

- Kamaji's `TenantControlPlanes`: the clusters' control planes.
- `EndpointSlices`: the workers behind each cluster's ingress Service.
- With add-ons, Sveltos' `SveltosClusters` and `ClusterSummaries`: the clusters' registrations and their status.

Kubernetes' built-in `admin` role doesn't hold the Kamaji and Sveltos resources unless they are aggregated into it, so a namespace administrator can install clusters only after a cluster administrator has done so.

## Installation modes of the Quick Start

<StandardInlineTable data={`
columns:
  - header: Mode
    width: 160px
  - header: Permissions
    width: 260px
  - header: Values it sets
rows:
  - - "\`full\`"
    - "Cluster-wide RBAC and namespaces."
    - "None: every feature on. Node usage only when the cluster has metrics-server."
  - - "\`no-cluster-rbac\`"
    - "Namespaces, but no cluster-wide RBAC."
    - "The minimal installation above; the script creates the namespaces."
  - - "\`namespace-admin\`"
    - "Kubernetes' \`admin\` role in existing namespaces."
    - "The minimal installation, and no quota or live resize unless you may grant them."
`} />
