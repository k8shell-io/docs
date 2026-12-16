---
sidebar_position: 5.5
title: Clusters
see_also:
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
  - label: Configuring Clusters
    href: /configuration/basic-configuration/clusters
---

# Clusters

Select **Clusters** under **Administration** in the sidebar to see other users' [clusters](/user-guide/clusters/). The entry is there when your installation has clusters turned on. Administrators see every cluster. Organization administrators see the clusters of their organization's users, except those of administrators. Your own clusters stay under **Clusters** at the top of the sidebar.

![The administration Clusters list](./img/admin-clusters.light.webp "The Clusters list under Administration")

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
  - - "**Plan**, **Version**"
    - "The plan it was created from, and its Kubernetes version."
  - - "**Nodes**"
    - "Ready nodes against the plan's nodes."
  - - "**Add-ons**"
    - "The state of the plan's add-ons."
  - - "**Host**"
    - "The [machine](/user-guide/administration/machines) its nodes run on."
  - - "**Status**"
    - "See [Statuses](/user-guide/clusters/#statuses)."
  - - "**Created**"
    - "When it was created."
`} />

The filter bar works as on the workspace lists; see [Filtering](/user-guide/workspaces/#filtering). Its fields are `name`, `id`, `username`, `organization`, `plan`, `kubernetes_version`, `status`, `addons`, `nodes_ready`, `host` and `created`. For example:

- `status=degraded` shows the clusters that need attention.
- `host=host-1` shows the clusters on one machine, for example before its [maintenance](/configuration/basic-configuration/machines#maintenance).

Select a row to open the cluster's page, with the same tabs as the owner's; see [The cluster's page](/user-guide/clusters/#the-clusters-page). Its **Machine** opens the [machine's page](/user-guide/administration/machines#the-machines-page). You can download the cluster's kubeconfig, which makes you its administrator too. You can't open its apps in the browser: that is for the owner only.

## Creating a cluster for a user

Select **Create**. Next to the name and the plan, pick the **User** the cluster is for, for example to prepare clusters for the students of a course. They see the cluster under **Clusters** and can delete it. To use it, with its kubeconfig and its apps in the browser, they need the role `clusters`, so give them the role as well.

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

These are the default [authorization policies](/architecture/authz/domain-workspace#cluster); your installation can change them. Give users the role `clusters` on their **Roles** tab, or through an onboarding rule; see [Roles](/user-guide/administration/users#roles).
