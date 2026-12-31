---
sidebar_position: 2
title: Clusters
see_also:
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
  - label: Configuring Clusters
    href: /configuration/clusters/
---

# Clusters

Select **Clusters** under **Infrastructure** in the sidebar to see other users' [clusters](/user-guide/clusters/). The entry is there when your installation has clusters turned on. Administrators see every cluster. Organization administrators see the clusters of their organization's users, except those of administrators. Your own clusters stay under **Clusters** at the top of the sidebar.

![The administration Clusters list](../img/admin-clusters.light.webp "The Clusters list under Infrastructure")

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 140px
  - header: Shows
rows:
  - - "**Cluster**"
    - "The cluster's name."
  - - "**Owner**, **Org**"
    - "The user the cluster belongs to, and their organization."
  - - "**Plan**"
    - "The plan it was created from. Its Kubernetes version is on the cluster's page."
  - - "**Nodes**"
    - "Ready nodes against the plan's nodes."
  - - "**CPU**, **Memory**, **Disk**"
    - "How much of what the plan gives its nodes they use now, as on the cluster's [usage tiles](/user-guide/clusters/#usage). As a percentage; hover over it for the amounts. A dash when its machine doesn't answer."
  - - "**Add-ons**"
    - "The state of the plan's add-ons."
  - - "**Machine**"
    - "The [machine](/user-guide/administration/infrastructure/machines) its nodes run on."
  - - "**Status**"
    - "See [Statuses](/user-guide/clusters/#statuses)."
  - - "**Created**"
    - "When it was created."
`} />

The filter bar works as on the workspace lists; see [Filtering](/user-guide/workspaces/#filtering). Its fields are `name`, `id`, `username`, `organization`, `plan`, `kubernetes_version`, `status`, `addons`, `nodes_ready`, `host` and `created`. For example:

- `status=degraded` shows the clusters that need attention.
- `host=host-1` shows the clusters on one machine, for example before its [maintenance](/configuration/clusters/machines#maintenance).

Select a row to open the cluster's page, with the same tabs as the owner's; see [The cluster's page](/user-guide/clusters/#the-clusters-page). Its **Machine** opens the [machine's page](/user-guide/administration/infrastructure/machines#the-machines-page). Only the owner uses the cluster, from their workspaces with `kbox cluster use`, and opens its apps in the browser: the page offers you neither. On the **Workspaces** tab you see the workspaces in the cluster, and **Create** opens the [create form](/user-guide/administration/workspaces/#creating-a-workspace-for-a-user) with the owner and the cluster chosen: a workspace in the cluster is always the owner's.

## Creating a cluster for a user

Select **Create**. Next to the name and the plan, pick the **User** the cluster is for, for example to prepare clusters for the students of a course. The plans offered are those the user's roles may use; see [Roles](/user-guide/administration/infrastructure/plans#roles). They see the cluster under **Clusters** and can delete it. To use it, with its kubeconfig and its apps in the browser, they need the role `clusters`, so give them the role as well.

The per-user limit (one cluster by default) applies to clusters you create for a user as well.

## Deleting clusters

Select the checkboxes of rows and **Delete clusters**, or **Delete** on a cluster's page. The clusters are deleted with everything in them. This can't be undone.

## Who may do what

<StandardInlineTable data={`
columns:
  - header: Role
    width: 230px
  - header: Clusters
rows:
  - - "Administrators"
    - "See, create, delete and get the kubeconfig of every cluster."
  - - "Organization administrators"
    - "The same for the users of their organization, except administrators."
  - - "Users with the role \`clusters\`"
    - "Create clusters for themselves; use and delete their own."
  - - "Other users"
    - "See and delete their own clusters, but not use them."
`} />

These are the default [authorization policies](/architecture/authz/domain-workspace#cluster); your installation can change them. Give users the role `clusters` on their **Roles** tab, or through an onboarding rule; see [Roles](/user-guide/administration/users#roles). Workspaces in a user's clusters need the role `cluster-standalone` or `cluster-inject` instead; see [Workspaces in a Cluster](/user-guide/clusters/workspaces).
