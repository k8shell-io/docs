---
sidebar_position: 1
title: Node usage
see_also:
  - label: Machine usage
    href: /user-guide/administration/monitoring/machine-usage
  - label: Provisioner Service
    href: /architecture/provisioner/
  - label: Deployment Models
    href: /architecture/workspace/deployment-models
---

# Node usage

The Node usage page shows each node of the cluster with the workspaces on it: what they request, what they are limited to and what they use now, against what the node can allocate. Use it to see which nodes are full, how far the cluster is overcommitted and which workspaces wait for room. The machines that run the nodes of the clusters are on [Machine usage](/user-guide/administration/monitoring/machine-usage).

Select **Node usage** under **Performance** in the sidebar. The entry appears only when node usage is turned on in the installation and your roles allow it. Administrators see every node. Organization administrators and group administrators see the nodes their organization's workspaces may run on; see [Organization administrators](/user-guide/administration/monitoring/usage#organization-administrators).

![The Node usage page](../img/usage.light.webp "The Node usage page in the CPU view, with the tiles on top and a card for each node, grouped by node pool")

The page shows the current state, not a history. It reloads every 15 seconds; the line below the description says when it was last **Updated**. A workspace's usage over the last 12 hours is on its page; see [Usage charts](/user-guide/workspaces/workspace-home#usage-charts).

## CPU and memory

**CPU** and **Memory** at the top right switch the whole page between the two resources. On a cluster with GPUs, the CPU view adds the GPU compute of the GPU nodes and the memory view their GPU memory. The URL keeps the view, so a link or a reload opens the same one. Your browser also remembers the last view you chose, so the page opens with it again.

## The tiles

The tiles sum up the nodes in a node pool. Hover over a tile for what it measures.

<StandardInlineTable data={`
columns:
  - header: Tile
    width: 200px
  - header: Shows
rows:
  - - "**Used**"
    - "What the nodes use now, against what they can allocate."
  - - "**Requested**"
    - "The requests of the workspaces and of the other pods, against what the nodes can allocate. Above 100%, pods wait for room."
  - - "**Limit ratio**"
    - "All limits divided by what the nodes can allocate: the overcommit factor. Above 1×, the pods together may use more than the nodes have."
  - - "**GPU compute**, **GPU memory**"
    - "Only with GPU nodes: what the GPUs use now and what was reserved of them, against their capacity. Compute counts cards: 1 GPU is one card fully busy."
  - - "**Workspaces**"
    - "The workspaces running on the nodes, how many of them are bursting, using more than they requested, and how many are waiting for a node."
  - - "**Idle (<20% of request)**"
    - "Workspaces that use less than a fifth of what they requested: room for more overcommit."
`} />

A share above 100% is orange. With several node pools, **Used** and **Requested** also name the fullest pool, orange from 90%.

## The nodes

Below the tiles, the nodes are grouped by their node pool. Nodes outside every pool, such as the control plane, are left out when any node is in a pool. Every card shows one node:

- The node's name, with **not ready** or **not schedulable** in orange when it can't take workspaces. A node that isn't ready is greyed out.
- What the node can allocate, and its GPUs on a GPU node.
- The number of workspaces and of other pods, and the share used and requested, for example *3 workspaces · 12 other · 41% used · 63% req.*
- Three bars, **used**, **req.** and **limit**, against the node's allocatable amount, the dashed line. What lies right of the line is beyond what the node has. Hover over a bar for the split between workspaces and other pods.
- On a GPU node, a line per card: its model, its utilization and its memory used, with **unhealthy** when the card reports a fault. Bars for the GPU follow.
- A column for each workspace, highest usage first. The light blue part is the request, dark blue is usage within it, orange is usage above it.

A card has room for 30 columns; with more workspaces, the arrows below the columns page through them, and they are disabled when all fit. All columns share one scale, so the workspaces of different nodes can be compared. Hover over a column for the workspace, its owner, organization, blueprint and status, and what it uses against its request and limit. Select the column to open the workspace; see [Workspaces](/user-guide/administration/workspaces).

![A workspace on the Node usage page](../img/usage-workspace.light.webp "The memory view with the tooltip of a workspace of hbenes: what it uses against its request and limit")

The legend below the nodes explains the colors.

## The queue

Workspaces that no node has room for wait in **Queue**, after the node pools. The **Waiting workspaces** card lists them, the oldest first:

- What each one requests and how long it has waited.
- **Blocked by:** the resource the scheduler is missing, such as CPU or memory.
- **May run on:** the node pools it is allowed on, or **May run on any node**.

A waiting workspace you may not see by name appears as **Other workspace**, with its request only.

## When parts are missing

Some figures need extra permissions in the cluster. When the page can't read them, an info box lists what is missing, for example the nodes' own usage or the requests of the pods that aren't workspaces, and the tiles count what is known. Opened while node usage is off, the page says *Node usage is not enabled in this installation.*

Node usage is off by default. It is turned on with the chart value `provisioner.nodeUsage.enabled`, and its parts with `nodeMetrics`, `otherPods` and `gpuMetrics`. See [provisioner.nodeUsage](/configuration/helm-charts/service-values#provisionernodeusage), the [permissions](/installation/permissions#features-that-need-cluster-wide-permissions) they need and, for GPUs, [Node usage and GPU metrics](/configuration/basic-configuration/gpus#node-usage-and-gpu-metrics).

## Organization administrators

By default, organization administrators and group administrators see the nodes of their organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 200px
  - header: Administrators
    width: 220px
  - header: Organization and group administrators
rows:
  - - "Nodes"
    - "Every node"
    - "The nodes of their organization's node pools; every node when the organization has none. See [Nodes](/user-guide/administration/organizations#nodes)."
  - - "Workspaces by name"
    - "Every workspace"
    - "The workspaces they may list. The others on the same nodes count together as *other workspaces*."
  - - "The tiles"
    - "The whole cluster"
    - "The nodes they see, including the other workspaces and pods on them."
`} />

How much of the cluster an organization may take is its quota; see [Quota](/user-guide/administration/organizations#quota). See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, `node:usage:read` in [the administration domain](/architecture/authz/domain-admin#license-audit-announcement-node).
