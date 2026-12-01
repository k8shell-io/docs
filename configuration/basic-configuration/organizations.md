---
sidebar_position: 8
title: Organizations and Quotas
---

# Organizations and Quotas

Every k8shell user belongs to one organization. Each organization's workspaces run in their own namespace, on the node pools the organization may use, within its quota. This page shows how an administrator sets them up. For what an organization isolates, see [Tenant isolation](/architecture/overview/security#tenant-isolation--organizations).

## Organizations on or off

`organizations.enabled` (default `true`) decides whether the installation has several organizations:

<StandardInlineTable data={`
columns:
  - header: Setting
    width: 200px
  - header: Organizations
    width: 260px
  - header: Workspace namespaces
rows:
  - - "\`organizations.enabled: true\`"
    - "As many as you create, in the chart or in the Console."
    - "One per organization, \`<provisioner.targetNamespace>-<organization>\`, created by the Provisioner."
  - - "\`organizations.enabled: false\`"
    - "One: the only entry of \`identity.organizations\`. It can't be deleted, and no other can be added."
    - "One, \`organizations.defaultNamespace.name\`, set up by the chart."
`} />

Several organizations need cluster-wide permissions to create, label and delete namespaces. See [Permissions and minimal installations](/installation/permissions) for the single-organization installation.

## The default organization

The chart declares one organization, `default`, which places workspaces on Linux nodes:

```yaml
identity:
  organizations:
    - name: default
      description: Default organization
      nodeSelectors:
        kubernetes.io/os: linux
      roles: []
```

Identity has no built-in organization: an organization exists because it is declared here or created in the Console. Every user of `identity.users` and every onboarding rule names one of them.

## Creating organizations

Create organizations in one of two ways:

- **In the Console**: **Organizations**, then add one with a name and a description. Then set its node pools and quota on the organization's **Nodes** and **Quota** tabs. Only administrators (role `admin`) create and delete organizations.
- **In the chart values**: add entries to `identity.organizations`. Identity creates the missing ones when it starts.

```yaml
identity:
  organizations:
    - name: default
      nodeSelectors:
        kubernetes.io/os: linux
    - name: ml-team
      description: Machine learning
      nodeSelectors:
        k8shell.io/pool: gpu
      quota:
        requestsCpu: "32"
        limitsMemory: 256Gi
        gpus: 4
        workspaces: 10
      roles:
        - name: ml-dev
          description: Access to the ML blueprints
```

A name is a lowercase DNS label of at most 40 characters: letters, digits and `-`. The workspace namespace is `<provisioner.targetNamespace>-<organization>`, so `targetNamespace` may have at most 22 characters. `roles` are roles of this organization; `admin` and `org-admin` are global and can't be declared here.

The chart only seeds organizations. Identity sets `nodeSelectors` and `quota` only while the organization has none, so changes made in the Console are kept across upgrades. To change them later, use the Console.

The Provisioner creates the namespace of an organization created in the Console right away. For an organization added in the chart values, it creates the namespace when it starts. If provisioning fails because the namespace is missing, save the organization in the Console to set it up again. What the namespace holds is described in [Organization namespaces](/architecture/provisioner/standalone-pod#organization-namespaces).

Deleting an organization deletes or moves its users first. Its namespace is deleted once it holds no workspaces.

## Node pools

Node pools are groups of nodes with the same value of a node label. The Provisioner reads the values of the keys in `provisioner.nodeSelectorKeys` from the cluster's nodes and offers them as placement options:

```yaml
provisioner:
  nodeSelectorKeys:
    - k8shell.io/pool
    - kubernetes.io/os
```

:::NumberedList
* **Label the nodes.** Give each pool's nodes a value of a key in the list, for example `kubectl label node gpu-node-1 k8shell.io/pool=gpu`.
* **Assign the pools.** On the organization's **Nodes** tab, choose the values its workspaces may use. Several values of one key allow any of them; several keys must all match. The tab shows the nodes, CPU, memory and GPUs of each value.
* **Provision.** Workspaces provisioned afterwards run only on the selected nodes. Running workspaces stay where they are.
:::

With `nodeSelectorKeys` set, an organization must have node selectors that match existing nodes, or its users can't start workspaces. Node selectors in `identity.organizations` may use only these keys; the chart stops with an error otherwise.

`provisioner.nodeSelectorKeys: []` turns node discovery off, so the Provisioner needs no right to read nodes. Node selectors are then optional and applied as set, without a check.

Setting node selectors is reserved for administrators, because the options reveal the cluster's nodes.

## Quotas

A quota caps what an organization's running workspaces may use together. Stopped workspaces don't count.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Limits
rows:
  - - "\`requestsCpu\`, \`limitsCpu\`"
    - "The sum of the CPU requests and limits, as a Kubernetes quantity, for example \`16\` or \`500m\`."
  - - "\`requestsMemory\`, \`limitsMemory\`"
    - "The sum of the memory requests and limits, for example \`64Gi\`."
  - - "\`gpus\`"
    - "The number of GPUs. A GPU slice counts as one GPU. Applied only when [GPU support](/configuration/basic-configuration/gpus) is on."
  - - "\`workspaces\`"
    - "The number of running workspaces."
`} />

Leave a field out for no limit. Administrators set or remove the quota on the organization's **Quota** tab, which also shows the current usage; org-admins see it but can't change it. When a quota is lowered, running workspaces keep running.

The Provisioner enforces the quota with a ResourceQuota in the organization's namespace. Before it creates or starts a workspace, it checks the quota with a dry run, and refuses a workspace that doesn't fit with a message that says by how much. Workspaces injected into existing workloads run in the workload's namespace and don't count against the quota.

Kubernetes rejects a pod under a CPU or memory quota unless every container declares that resource. A LimitRange in the namespace therefore gives containers without requests or limits defaults: by default, requests of `10m` CPU and `64Mi` memory, and limits of `2` CPUs and `4Gi`. Change them with `provisioner.orgNamespaces.containerDefaults`:

```yaml
provisioner:
  orgNamespaces:
    containerDefaults:
      requests: {cpu: 10m, memory: 64Mi}
      limits: {cpu: "2", memory: 4Gi}
```

`organizations.defaultNamespace.quota: false` turns quotas off in a single-organization installation, for example when a namespace administrator installs k8shell.

## License limits

Without a license, the free tier limits the number of organizations, users per organization and workspaces per organization; stopped and injected workspaces count. Creating an organization, user or workspace beyond a limit is refused, and an organization in `identity.organizations` beyond the limit is not created. A license raises or removes the limits. See [Licensing](/licensing).

All values are listed in the reference: [`organizations`](/configuration/helm-charts/platform-values#organizations), [`identity`](/configuration/helm-charts/service-values#identity) and [`provisioner`](/configuration/helm-charts/service-values#provisioner).
