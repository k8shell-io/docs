---
sidebar_position: 3
title: Plans
see_also:
  - label: Plans (configuration)
    href: /configuration/clusters/plans#plans
  - label: Clusters (Administration)
    href: /user-guide/administration/infrastructure/clusters
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Plans

Users create [clusters](/user-guide/clusters/) from plans. A plan fixes a cluster's Kubernetes version, its number of workers and the size of each, its limits, its add-ons and its control plane's resources. Each plan names the roles whose users may create clusters from it.

Select **Plans** under **Infrastructure** in the sidebar. The entry is there when your installation has clusters turned on. Administrators see the plans of every organization. Organization administrators see those of their own organization.

![The Plans page](../img/plans.light.webp "The Plans page with the global plans and those of the organizations")

## Global and organization plans

<StandardInlineTable data={`
columns:
  - header: Kind
    width: 180px
  - header: Where it comes from
rows:
  - - "Global"
    - "The chart values (\`provisioner.clusters.plans\`), the same in every organization. Read-only in the Console, except for its roles, which each organization sets for itself. See [Plans](/configuration/clusters/plans#plans)."
  - - "Organization"
    - "Created in the Console or through the API, for one organization. Only its users can use it."
`} />

A new organization plan can't take the name of a global plan. If the chart values later add a global plan with a name an organization already uses, that organization keeps its own plan under the name.

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Org**"
    - "The organization the plan belongs to, or *global*."
  - - "**Name**"
    - "The plan's name, which users pick."
  - - "**Version**"
    - "The Kubernetes version of its clusters."
  - - "**Workers**, **CPU**, **Memory**, **Disk**"
    - "The number of workers, and the cores, memory and disk of each."
  - - "**Add-ons**"
    - "The add-on sets installed into its clusters."
  - - "**Roles**"
    - "The roles whose users may use it, *All users*, or *Nobody (no roles)*. For a global plan, the roles of your organization; administrators see *Varies by organization* when several organizations gave it different roles."
  - - "**Clusters**"
    - "How many clusters created from it exist."
`} />

Select a column heading to sort by it. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering). Its fields are `name`, `organization`, `global`, `kubernetes_version`, `workers`, `cpus`, `memory`, `disk`, `addons`, `roles` and `clusters`. For example, `global=false` shows only organization plans, and `clusters>0` the plans that clusters were created from.

Select a row to open the plan.

## Adding a plan

Select **Add** above the list.

![Adding a plan](../img/plan-add.light.webp "The Add a plan form with Name, Organization and Description")

- **Name**: lowercase letters, digits and dashes, at most 40 characters. It can't be changed later, and it can't be the name of a global plan.
- **Organization**: the organization the plan belongs to. Organization administrators can choose only their own.
- **Description**: optional, shown to users when they create a cluster.

Select **Create**. The new plan starts small, with one worker of one core, 2 GiB memory and 5 GiB disk, and the newest Kubernetes version of the existing plans. It has no roles, so nobody can use it yet. The plan's page opens, where you set its size and roles.

## A plan's page

The top of the page shows:

- **Organization**: the organization, or *global*.
- **Access mode**: **Read/write**, or **Read only** with a lock for a global plan. A global plan's page says that only its roles can be changed.
- **Revision**: a short code of the plan and its roles. It changes whenever either changes.
- **Clusters**: how many clusters created from the plan exist.

![A plan's page](../img/plan-general.light.webp "The General tab of the plan workshop of brightline-logistics")

The buttons below:

<StandardInlineTable data={`
columns:
  - header: Button
    width: 160px
  - header: What it does
rows:
  - - "**Save**"
    - "Saves the plan. Also Ctrl+S (⌘S on a Mac)."
  - - "**Edit YAML**, **Form editor**"
    - "Switch between the tabs and a YAML editor."
  - - "**Cancel**"
    - "Goes back to the list. Unsaved changes are lost."
  - - "**Delete**"
    - "Deletes the plan. See [Deleting a plan](#deleting-a-plan). Disabled for a global plan."
`} />

### The tabs

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 160px
  - header: Sets
rows:
  - - "**General**"
    - "**Name** (fixed), **Description** and **Add-on sets**."
  - - "**Roles**"
    - "Who may create clusters from it. See [Roles](#roles)."
  - - "**Size and limits**"
    - "**Kubernetes version** and, for each worker, **Cores**, **Memory** and **Disk**; next to them each worker's root disk, process limit and disk I/O limits. An empty limit keeps the default or leaves the worker unlimited."
  - - "**Control plane**"
    - "The CPU and memory requests and the memory limit of the API server, controller manager and scheduler, as Kubernetes quantities such as \`250m\` or \`512Mi\`. Empty keeps the default; see [Control plane resources](/configuration/clusters/plans#control-plane-resources)."
`} />

![The Size and limits tab](../img/plan-size.light.webp "The Size and limits tab: version and worker size on the left, the worker's limits on the right")

The Kubernetes version needs a node image in the installation; ask the person who runs it which versions there are. The fields are described in [Plans](/configuration/clusters/plans#plans).

### Roles

The **Roles** tab sets who may use the plan. **Roles that may use it** lists the organization's roles whose users may create clusters from the plan. **All users** lets every user of the organization use it. With no role, nobody can, administrators included; this differs from blueprints, which administrators and organization administrators may always use. A role the organization doesn't have is marked *not found* and lets nobody use the plan.

Users also need the role `clusters` to create clusters at all; the plan's roles only decide which plans they see. When you create a cluster for a user, the plans offered are those the user's roles allow. See [Creating a cluster for a user](/user-guide/administration/infrastructure/clusters#creating-a-cluster-for-a-user).

A global plan's roles belong to each organization: they start empty, so nobody in an organization can use a global plan until that organization's roles are set. Its **Roles** tab lists the organizations, each with its roles; organization administrators see only their own. **Remove all roles** in a row clears them, and **Save** saves every row you changed.

![A global plan's roles](../img/plan-roles-global.light.webp "The Roles tab of the global plan small with the roles each organization gives it")

### The YAML editor

**Edit YAML** opens the whole plan as YAML, in the shape of the chart's `provisioner.clusters.plans`. The chips above the editor jump to each tab's part. Edit it and select **Save**, or **Form editor** to go back to the tabs; YAML that can't be read, or with a field the plan doesn't know, stays in the editor with the reason. A global plan's YAML is read-only: set its roles on the **Roles** tab.

![The YAML editor](../img/plan-yaml.light.webp "The YAML editor with a plan's fields")

### When someone else saved the plan

If someone saved the plan since you opened it, **Save** doesn't overwrite their change: the page shows *The plan was changed meanwhile*. Select **Reload** to load the plan as it is now. Your edits stay visible until then, so you can make them again.

## Changing a plan

A saved change applies to clusters created afterwards. Clusters already created from the plan keep the size they were created with: each cluster has a copy of its plan. To give a user a bigger cluster, they create a new one from another plan.

## Deleting a plan

Select **Delete** on the plan's page and confirm with **Delete**. To delete several, select their checkboxes in the list, then **Delete**. Global plans can't be deleted; remove them from the chart values instead.

You can delete a plan that clusters were created from: the confirmation says how many. Those clusters keep running unchanged, but no new cluster can be created from the plan. It can't be undone.

## Organization administrators

By default, organization administrators manage the plans of their own organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See plans"
    - "Every organization's and the global ones"
    - "Their own and the global ones"
  - - "Add, change and delete organization plans"
    - "In every organization"
    - "In their own"
  - - "Set the roles of a global plan"
    - "For every organization"
    - "For their own"
`} />

These are the actions `clusterplans:list` and `clusterplans:write`; see [Cluster plans](/architecture/authz/domain-workspace#clusterplanslist-clusterplanswrite).
