---
sidebar_position: 1.5
title: Machine usage
see_also:
  - label: Machines (Administration)
    href: /user-guide/administration/infrastructure/machines
  - label: Configuring Machines
    href: /configuration/basic-configuration/machines
  - label: Node usage
    href: /user-guide/administration/monitoring/usage
---

# Machine usage

The Machine usage page shows an organization's [machines](/user-guide/administration/infrastructure/machines), each with the clusters whose nodes run on it: what they are allocated and what they use now, against what the machine has and may share. Use it to see which machines are full, how far they share their cores, memory and disk, and which clusters sit idle. [Node usage](/user-guide/administration/monitoring/usage) is the same for the nodes of the installation's own cluster, where the workspaces run.

Select **Machine usage** under **Performance** in the sidebar. The entry is there when your installation has clusters turned on and your roles let you see machines.

![The Machine usage page](../img/machine-usage.light.webp "The Machine usage page in the CPU view, with the tiles on top and a card for each machine of the organization")

The page shows the current state, not a history. It reloads every 15 seconds; the line below the description says when it was last **Updated**. The figures come from the machines' host agents, asked at most every 10 seconds. A cluster's usage over the last 12 hours is on its page; see [Usage](/user-guide/clusters/#usage).

## Organization, CPU, memory and disk

A machine belongs to one organization and runs only its clusters, so the page shows one organization at a time. **Organization** at the top right chooses it: administrators may choose any organization that has machines, and it opens on their own when it has some, until they choose another. Organization administrators see their own organization: the choice shows it, disabled, as it does whenever only one organization has machines.

**CPU**, **Memory** and **Disk** switch the whole page between the three resources. The URL keeps the organization and the view, so a link or a reload opens the same ones. Your browser also remembers the last ones you chose, so the page opens with them again.

## The tiles

The tiles sum up the organization's machines that answered. Hover over a tile for what it measures.

<StandardInlineTable data={`
columns:
  - header: Tile
    width: 200px
  - header: Shows
rows:
  - - "**Used**"
    - "What the machines use as a whole, against their capacity: what the nodes may use after the host agent's reserves."
  - - "**Allocated**"
    - "What the clusters' nodes are allocated, their cores, memory limits and volumes, against the capacity. Above 100%, the machines share."
  - - "**Sharing**"
    - "Allocated divided by capacity, and the sharing ratio the machines allow. Orange from 90% of what they may allocate."
  - - "**Clusters**"
    - "The clusters with nodes on the machines, and their nodes."
  - - "**Idle (<20% CPU)**"
    - "Running clusters whose nodes use less than a fifth of the cores allocated to them: candidates to stop or delete. Always counted by CPU."
  - - "**Machines**"
    - "The registered machines, and how many are unavailable or cordoned."
`} />

## The machines

Below the tiles, every card shows one machine of the organization:

- The machine's name, which opens its page, with **cordoned**, **unavailable** or **not enrolled** when it takes no new clusters or doesn't answer.
- Its capacity and, on a machine that [shares](/configuration/basic-configuration/machines#sharing-cores-memory-and-disk), the ratio, for example *31 CPU · shared up to 3×*.
- The number of clusters and nodes, and the share used and allocated.
- Two bars against the capacity, the dashed line. **used** splits into the clusters' nodes and the rest of the machine, **alloc.** is what the nodes are allocated. Right of the dashed line the machine shares; the dotted line is as far as it may share.
- A column for each cluster on the machine. The light part is what its nodes there are allocated, the dark part what they use.

A card has room for 30 columns, as on Node usage; with more clusters, the arrows below the columns page through them, and they are disabled when all fit. All columns share one scale, so the clusters of different machines can be compared. Hover over a column for the cluster, its owner and what it uses against its allocation. Select the column to open the cluster; see [Clusters](/user-guide/administration/infrastructure/clusters).

![A cluster on the Machine usage page](../img/machine-usage-cluster.light.webp "The memory view with the tooltip of an idle cluster")

The legend below the machines explains the colors.

## When a machine doesn't answer

A machine whose host agent doesn't answer within a few seconds is **unavailable**: its card shows the reason, and the tiles leave it out. A registered machine whose agent hasn't enrolled yet is **not enrolled**. See [States](/user-guide/administration/infrastructure/machines#states).

Opened while clusters are off, the page says *Machines are not enabled in this installation*. With no machine registered, it points to **Infrastructure** > **Machines**.

## Organization administrators

By default, organization administrators see the machines of their own organization and the clusters on them; administrators see every organization's. Listing machines is the `machine:list` action; see [the machine domain](/architecture/authz/domain-workspace#machine).
