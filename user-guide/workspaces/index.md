---
sidebar_position: 1
sidebar_label: Workspace List
title: Workspaces
see_also:
  - label: Workspace
    href: /architecture/overview/workspace
  - label: Provisioning Flow
    href: /architecture/provisioner/provisioning-flow
  - label: Workspace Policies
    href: /architecture/authz/domain-workspace
---

# Workspaces

Select **Workspaces** in the sidebar to see your workspaces. This section describes the list and every part of a workspace's page. For a short first walk through, see [Your First Workspace](/user-guide/first-workspace).

- **[Creating a Workspace](/user-guide/workspaces/create):** from a blueprint or a repository.
- **[Workspace Home](/user-guide/workspaces/workspace-home):** the status bar and the **Home** tab.
- **[Terminal and Files](/user-guide/workspaces/workspace-home/terminal-and-files):** the web terminal, terminal windows and the file explorer.
- **[Applications](/user-guide/workspaces/workspace-home/applications):** the blueprint's apps and other ports in the browser.
- **[Workspace Settings](/user-guide/workspaces/workspace-home/settings):** the **Resources**, **Network**, **Schedule**, **Security** and **Blueprint** tabs.
- **[Logs](/user-guide/workspaces/workspace-home/logs):** how the workspace started, and the log of `k8shelld`.

## The list

![The Workspaces page](./img/workspaces-filter.light.webp "Typing a filter: the field and operator, then a value from the suggestions")

<StandardInlineTable data={`
columns:
  - header: Column
    width: 130px
  - header: What it shows
rows:
  - - "**Workspace**"
    - "The workspace's name, your username and a short code. The icon before it shows a standalone workspace or one injected into a workload."
  - - "**Origin**"
    - "The blueprint or the repository the workspace was created from."
  - - "**Cluster**"
    - "**local** for a workspace in this installation, or the name of the [cluster of yours](/user-guide/clusters/workspaces) it runs in; hover for the cluster's ID."
  - - "**Namespace**"
    - "The Kubernetes namespace the workspace runs in."
  - - "**CPU**, **Mem**"
    - "The workspace's CPU and memory limits."
  - - "**Created**"
    - "When the workspace was created."
  - - "**Last used**"
    - "When its most recent connection started: **Active now** while one is open, **Never** if there was none. Hover for when, from where and with which client."
  - - "**Connect**"
    - "**Open terminal** and **Copy VS Code command**, for running workspaces."
  - - "**Status**"
    - "The workspace's status. Hover over it to see why a workspace isn't running."
`} />

Marks next to the name:

- **\***: the blueprint, or one of its templates, has changed since the workspace was created; see [The Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab).
- **VM icon:** the workspace runs in a Kata VM.
- **Info icon:** an injected workspace; hover to see its workload. See [Deployment Models](/architecture/workspace/deployment-models).

Select a row to open the workspace's page. The row of a stopped workspace doesn't open; start the workspace first. The list refreshes on its own every few seconds.

### The Connect icons

- **Open terminal:** opens a [terminal window](/user-guide/workspaces/workspace-home/terminal-and-files#terminal-windows) docked at the bottom of the Console. If the workspace already has one, it comes back and reconnects.
- **Copy VS Code command:** copies the command that opens the workspace in your local VS Code; see [VS Code](/user-guide/workspaces/connecting/vscode).

Both icons are disabled while the workspace isn't **Running**.

## Statuses

<StandardInlineTable data={`
columns:
  - header: Status
    width: 140px
  - header: Meaning
rows:
  - - "**Starting**"
    - "k8shell is creating the workspace's pod and preparing it."
  - - "**Pulling image**"
    - "The container image is being downloaded."
  - - "**Warning**"
    - "The workspace can't be placed on a node yet, for example because no node has room for it. k8shell keeps trying."
  - - "**Running**"
    - "The workspace is ready to use."
  - - "**Failing**"
    - "The workspace can't start, for example because its image doesn't exist or a container keeps crashing."
  - - "**Error**"
    - "Starting the workspace ended with an error."
  - - "**Stopping**"
    - "The workspace is being stopped."
  - - "**Stopped**"
    - "The workspace's pod is gone; its storage and settings are kept."
  - - "**Terminating**"
    - "The workspace is being deleted."
  - - "**Node lost**"
    - "The node the workspace runs on doesn't respond. The workspace stops when the node is back."
  - - "**Unknown**"
    - "k8shell can't tell the workspace's state, for example because the [cluster](/user-guide/clusters/workspaces#status) it runs in can't be reached."
`} />

The tooltip over a status that isn't **Running** shows k8shell's message, and the last error if there was one. For how k8shell derives each status, see [Stages](/architecture/provisioner/provisioning-flow#stages).

## Filtering

The filter bar above the list narrows it down with conditions. Select **Filter**, or press **Ctrl+Alt+Q** (**⌘⌥Q** on a Mac), and type a condition: a field, an operator and a value, for example `status=Running`. The bar suggests fields, operators and the values of the listed workspaces as you type. Press **Enter** to add the condition; it becomes a chip. A workspace must match all conditions.

<StandardInlineTable data={`
columns:
  - header: Operator
    width: 120px
  - header: Matches
  - header: Example
    width: 240px
rows:
  - - "\`=\`, \`!=\`"
    - "Equal, not equal. In text, \`*\` stands for any characters and \`?\` for one; case doesn't matter."
    - "\`origin=*python*\`"
  - - "\`>\`, \`>=\`, \`<\`, \`<=\`"
    - "Greater or less than. For **CPU** and **Mem**, and for dates."
    - "\`memory>=4Gi\`"
  - - "\`in\`"
    - "Any value of a comma-separated list."
    - "\`status in Stopped,Failing\`"
`} />

Dates take a date and time, or a time relative to `now`, `today`, `yesterday` or `lastweek`, for example `created>now-7d`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Contains
rows:
  - - "\`name\`, \`blueprint\`, \`origin\`, \`namespace\`"
    - "The workspace's name, blueprint, origin and namespace."
  - - "\`cluster\`"
    - "The ID of the cluster the workspace runs in, for example \`cluster=tc-3f9a1c2b7e\`, or \`cluster=local\` for the workspaces in this installation."
  - - "\`status\`"
    - "The status as k8shell reports it: \`Starting\`, \`Warning\`, \`Pulling\`, \`Running\`, \`Failing\`, \`Stopping\`, \`Terminating\`, \`Stopped\`, \`NodeLost\`, \`Error\` or \`Unknown\`."
  - - "\`cpu\`, \`memory\`"
    - "The CPU and memory limits, compared as amounts, for example \`2\` or \`500m\`, \`512Mi\` or \`4Gi\`."
  - - "\`created\`, \`lastConnectedAt\`"
    - "When the workspace was created and when its most recent connection started."
  - - "\`repo_owner\`, \`repo_name\`, \`repo_ref\`"
    - "The repository of a workspace created from one."
  - - "\`workspace_type\`, \`workload_kind\`, \`workload_name\`"
    - "\`standalone\` or \`injected\`, and the workload of an injected workspace."
  - - "\`runtime\`, \`network_policy_class\`, \`web_proxy_port\`"
    - "The runtime class, the network policy class and the published web proxy port."
  - - "\`blueprint_revision\`, \`blueprint_outdated\`"
    - "The blueprint's revision, and \`true\` when the blueprint has changed since."
`} />

To add a filter from the table, hold **Ctrl** (**⌘** on a Mac) and hover over a cell, then choose an operator for its value. Select a chip to change its condition, its × to remove it, or **Clear filters** to remove them all.

If a filter fails, the Console shows *Failed to load results. The filter has been reset.* and the list goes back to all your workspaces. The list remembers your last filter, sort and page in this browser.

### Saved filters

Select **Save filter**, the pin at the end of the bar, or press **Ctrl+Alt+S** (**⌘⌥S**), name the filter and select **Save filter**. Saved filters appear as chips when no other filter is active:

- Select a chip to apply it. **Ctrl**+select (**⌘**+select) applies several at once.
- Each chip has buttons to edit and delete it. Drag a chip to move it.
- **Filter** starts a new filter instead.

Saved filters are stored with your account, separately for each list.

## Sorting and paging

Select the heading of **Workspace**, **Cluster**, **Namespace**, **Created**, **Last used** or **Status** to sort by it; select it again to reverse the order. The list is sorted by name at first.

The controls at the right of the bar set the **Page size**, 10 to 50 rows, and move to the **First page**, **Previous page** and **Next page**. The [keyboard shortcuts](/user-guide/console-tour#keyboard-shortcuts) of lists work here.

## Acting on several workspaces

Select the checkboxes of rows, or the checkbox in the heading for every row on the page. The filter bar gives way to these icons:

<StandardInlineTable data={`
columns:
  - header: Icon
    width: 220px
  - header: What it does
rows:
  - - "**Pin workspaces**"
    - "Adds the workspaces to the saved filter **Pinned** and applies it."
  - - "**Start workspaces**"
    - "Starts each workspace."
  - - "**Stop workspaces**"
    - "Stops each workspace."
  - - "**Terminate/Eject workspaces**"
    - "Deletes each workspace with all its data. Injected workspaces are ejected instead."
  - - "**Clear selection**"
    - "Clears the checkboxes."
`} />

Except for **Pin workspaces**, each icon asks you to confirm. The Console then works through the workspaces one after another and shows which one it's at, for example *Stopping hbenes-1ebebb2 (1/2)*.

![Acting on selected workspaces](./img/workspaces-bulk.light.webp "Two workspaces selected, with the icons for them in the bar")

## Start, stop and terminate

You stop, start and terminate a single workspace with the icons on [its page](/user-guide/workspaces/workspace-home#the-status-bar), or several at once from the list.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 120px
  - header: What happens
rows:
  - - "**Stop**"
    - "The workspace's pod is deleted. Data on persistent storage is kept, everything else in the container is lost. The workspace keeps its settings and its name."
  - - "**Start**"
    - "The pod is created again with the same settings and storage."
  - - "**Terminate**"
    - "The workspace is deleted with all its storage. This can't be undone."
  - - "**Eject**"
    - "For an injected workspace, instead of **Terminate**: its containers are removed from the workload, which restarts without them."
`} />

Which paths are persistent depends on the blueprint; see [Storage](/architecture/workspace/storage). Injected workspaces can't be stopped, only ejected; see [Eject](/architecture/provisioner/workload-injection#eject).

A blueprint can give workspaces a schedule, which stops and later deletes them on its own; see the [Schedule tab](/user-guide/workspaces/workspace-home/settings#the-schedule-tab). A workspace stopped because its schedule ended starts again only with a permission to force it, which administrators have; see [Acting on workspaces](/user-guide/administration/workspaces/#acting-on-workspaces) and [Stop and Start](/architecture/provisioner/provisioning-flow#stop-and-start).
