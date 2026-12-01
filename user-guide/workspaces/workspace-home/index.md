---
sidebar_position: 3
title: Workspace Home
see_also:
  - label: Workspace (k8shelld)
    href: /architecture/workspace/
  - label: Deployment Models
    href: /architecture/workspace/deployment-models
  - label: Process Management
    href: /architecture/workspace/process-management
---

# Workspace Home

Select a workspace in the [list](/user-guide/workspaces/), or find it with [search](/user-guide/console-tour#search), to open its page. The status bar sits at the top, the tabs below it. The selected tab is part of the page's address, for example `/workspaces/hbenes-1ebebb2?tab=network`, so you can bookmark it.

## The status bar

![The status bar](../../img/workspace-home.light.webp "The status bar at the top of a running workspace's page")

The status bar shows the workspace's status; hover over it for k8shell's message. Next to it, gauges show the current usage against the workspace's limits:

- **CPU** and **Memory:** always.
- **GPU:** when the workspace has a GPU. The tooltip shows each card's memory and utilization.
- **Home directory:** when your home directory has storage of its own.
- **Docker:** when the workspace runs Podman with storage of a set size; see [Podman Sidecar](/architecture/workspace/podman-sidecar).

Hover over a gauge for the exact numbers. The gauges refresh every 10 seconds.

The icons at the right:

<StandardInlineTable data={`
columns:
  - header: Icon
    width: 190px
  - header: What it does
rows:
  - - "**Set workspace color**"
    - "Gives the workspace a color, which tints the bar of its [terminal windows](/user-guide/workspaces/workspace-home/terminal-and-files#terminal-windows). The color is kept in this browser."
  - - "**Show logs**"
    - "Opens the workspace's [logs](/user-guide/workspaces/workspace-home/logs)."
  - - "**Start**"
    - "Starts a stopped workspace. Shown, disabled, while it starts."
  - - "**Stop**"
    - "Stops a running workspace after you confirm. Not shown for injected workspaces."
  - - "**Terminate**"
    - "Deletes the workspace after you confirm. Shown while it's running, starting, failing or stopped."
  - - "**Eject**"
    - "Instead of **Terminate** for an injected workspace: removes it from its workload."
`} />

What each action keeps is in [Start, stop and terminate](/user-guide/workspaces/#start-stop-and-terminate). A stopped workspace's page shows **Start** instead of **Stop**.

## The tabs

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 150px
  - header: Described in
  - header: Shown
    width: 260px
rows:
  - - "**Home**"
    - "[The Home tab](/user-guide/workspaces/workspace-home#the-home-tab)"
    - "Always."
  - - "**Terminal**"
    - "[Terminal and Files](/user-guide/workspaces/workspace-home/terminal-and-files)"
    - "With the permission to open the web terminal."
  - - "**Applications**"
    - "[Applications](/user-guide/workspaces/workspace-home/applications)"
    - "With the permission to see the workspace's apps."
  - - "**Resources**, **Network**, **Schedule**"
    - "[Workspace Settings](/user-guide/workspaces/workspace-home/settings)"
    - "For standalone workspaces."
  - - "**Security**"
    - "[The Security tab](/user-guide/workspaces/workspace-home/settings#the-security-tab)"
    - "With the permission to change session recording or threat detection."
  - - "**Blueprint**"
    - "[The Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab)"
    - "Always."
`} />

**Sessions** at the end of the tab bar opens your session list, filtered to this workspace. It's there if you may list sessions.

## The Home tab

### Usage charts

The tiles at the top show the last 12 hours of **CPU**, **Memory**, **Storage** and, when the workspace has them, **Docker** and **GPU**. Each tile shows the current value; hover over the chart for earlier values, and over the info icon for what the tile measures. A new workspace shows *Waiting to get more data* until there is enough to draw.

The **Storage** tile shows one volume at a time, your home directory first. Select the volume's name in the tile to switch to another. See [Inspecting storage usage](/architecture/workspace/storage#inspecting-storage-usage).

### Overview

<StandardInlineTable data={`
columns:
  - header: Field
    width: 190px
  - header: What it shows
rows:
  - - "**Name**"
    - "The workspace's name, and how often its container has restarted."
  - - "**Start time**"
    - "When the workspace was created, and how long ago."
  - - "**Hostname**"
    - "The workspace's host name in the cluster, with a copy button, and its IP address."
  - - "**Node**"
    - "The Kubernetes node it runs on. An info icon lists the node selectors that placed it."
  - - "**Username**"
    - "The workspace's owner."
  - - "**Type**"
    - "**standalone** or **injected**, with a VM icon when it runs in a Kata VM."
  - - "**Workload**"
    - "For an injected workspace, the workload it runs in."
  - - "**Namespace**"
    - "The Kubernetes namespace."
  - - "**Network policy class**"
    - "For a standalone workspace, which workspaces it can reach; see [The Network tab](/user-guide/workspaces/workspace-home/settings#the-network-tab)."
`} />

### Connection details

![Overview and connection details](../img/workspace-connection.light.webp "The Overview and the Connection details, with the tooltip of the base64 switch")

<StandardInlineTable data={`
columns:
  - header: Card
    width: 170px
  - header: What it offers
rows:
  - - "**Local terminal**"
    - "The SSH command for your own terminal, with **Copy SSH command**. The switch gives the same command with the user name in base64; see [Base64-wrapped user strings](/architecture/overview/user-string#base64-wrapped-user-strings)."
  - - "**Local VSCode IDE**"
    - "The command that opens the workspace in your local VS Code, with **Copy VS Code command**. Select the VS Code icon or the command to open VS Code right away."
  - - "**Web terminal**"
    - "**Open web terminal** switches to the **Terminal** tab."
  - - "**Web VSCode IDE**"
    - "**Open web IDE** opens VS Code in the browser, in a new tab."
`} />

**Local terminal**, **Local VSCode IDE** and **Web VSCode IDE** appear only on your own workspaces. **Open web IDE** works when the blueprint has an app named `vscode` and it's running; otherwise its tooltip says *VS Code is not running in this workspace*. See [Applications](/user-guide/workspaces/workspace-home/applications) for the app.

For connecting over SSH and with your local VS Code, see [SSH](/user-guide/workspaces/connecting/) and [VS Code](/user-guide/workspaces/connecting/vscode).
