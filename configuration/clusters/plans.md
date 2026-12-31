---
sidebar_position: 1
title: Plans and Add-ons
see_also:
  - label: Plans (Administration)
    href: /user-guide/administration/infrastructure/plans
  - label: Clusters (architecture)
    href: /architecture/clusters/
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Plans and Add-ons

A cluster is created from a plan, which fixes its size, its Kubernetes version and the add-ons installed into it. Global plans come from the chart values; organizations add their own in the Console.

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
- A machine refuses workers that don't fit its free cores, memory or disk, counted with its [sharing ratios](/configuration/clusters/machines#sharing-cores-memory-and-disk).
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
