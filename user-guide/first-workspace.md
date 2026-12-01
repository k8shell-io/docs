---
sidebar_position: 4
title: Your First Workspace
see_also:
  - label: Workspace
    href: /architecture/overview/workspace
  - label: Provisioning Flow
    href: /architecture/provisioner/provisioning-flow
  - label: Blueprint
    href: /architecture/overview/blueprint
---

# Your First Workspace

A workspace is your own Linux environment in the cluster. You create it from a blueprint, which decides its image, resources, storage and tools; your administrator decides which blueprints you may use. See [Workspace](/architecture/overview/workspace) and [Blueprint](/architecture/overview/blueprint) for the concepts.

## Your workspaces

Select **Workspaces** in the sidebar. The list shows each of your workspaces with its **Status**, its **Origin** (the blueprint or repository it was created from), its CPU and memory, when it was **Created** and when it was **Last used**.

![The Workspaces page](./img/workspaces-list.light.webp "The Workspaces page with one running workspace")

Select a running workspace's row to open its page. The two icons in the **Connect** column work without opening it: **Open terminal** opens a terminal in the browser, and **Copy VS Code command** copies the command that opens the workspace in your local VS Code.

## Creating a workspace

Select **Create** above the list. The page has two tabs:

- **From blueprint:** a workspace from one of the blueprints you may use.
- **From repository:** a workspace from a Git repository, with the blueprint it describes.

### From blueprint

Choose the blueprint in **Blueprint**; the list shows each blueprint's description. Then select **Create**.

![Creating a workspace from a blueprint](./img/create-workspace.light.webp "The blueprints you may use, each with its description")

If the page says *No blueprints available for this user.*, ask your administrator to give you a blueprint.

### From repository

Enter the **Repository Name**, and the **Repository Owner** if the repository isn't yours. To use a particular version, fill in **Reference (branch name, tag, or commit hash)**. If the repository has a `.k8shell` file, its [custom blueprint](/architecture/overview/blueprint#the-k8shell-file) shapes the workspace.

The tab is available only if you signed in with an identity provider that supports repositories, such as GitHub, and your administrator allows workspaces from repositories. Otherwise it's disabled and its tooltip says *This user's identity provider does not support creating workspaces from a repository.*

Some users also see **Inject into an existing workload**, which adds the workspace to a running application instead of creating a new pod. See [Deployment Models](/architecture/workspace/deployment-models).

### The workspace's name

k8shell names the workspace after your username and a short code, for example `hbenes-3f9a1c2`. The name is the same each time for the same blueprint or repository, so you have one workspace per blueprint. See [Canonical ID](/architecture/overview/user-string#canonical-id).

## While it starts

After **Create**, the Console returns to the list with *Workspace creation request submitted.* and the new workspace appears in it. Its status changes as k8shell prepares it: **Starting**, **Pulling image** while the image downloads, then **Running**. Hover over the status to see what k8shell is doing. A workspace that can't start shows **Warning** or **Failing**, and the tooltip says why. See [Stages](/architecture/provisioner/provisioning-flow#stages) for every status.

To follow the start in detail, open the workspace's page and select **Show logs** among the icons at the right of the status bar. The **Kubernetes** tab shows the start's events and its progress in percent; the **Daemon** tab shows the log of `k8shelld`, the service that runs the workspace from inside.

## The workspace's page

The status bar at the top shows the workspace's status, its current CPU and memory usage, and its actions. The tabs below it:

![A workspace's page](./img/workspace-home.light.webp "A running workspace's Home tab")

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 150px
  - header: What it shows
rows:
  - - "**Home**"
    - "Usage charts, an overview of the workspace, and its connection details."
  - - "**Terminal**"
    - "A shell in the workspace, in the browser."
  - - "**Applications**"
    - "The apps the blueprint defines, such as VS Code in the browser, and ports to connect to."
  - - "**Resources**"
    - "The workspace's CPU and memory limits."
  - - "**Network**"
    - "Its network policy, egress rules and web proxy route."
  - - "**Schedule**"
    - "When the workspace stops on its own, if its blueprint sets a schedule."
  - - "**Security**"
    - "Session recording and threat detection settings; only with the permission to change them."
  - - "**Blueprint**"
    - "The blueprint the workspace was created from, as YAML."
  - - "**Sessions** ↗"
    - "Opens your session list, filtered to this workspace; only with the permission to list sessions."
`} />

The section Workspaces in the Console describes each tab in detail.

## Connecting

The **Connection details** at the bottom of the **Home** tab offer four ways in:

![Connection details](./img/connection-details.light.webp "The four ways to connect to a workspace")

- **Local terminal:** the SSH command for your own terminal.
- **Local VSCode IDE:** the command that opens the workspace in your local VS Code.
- **Web terminal:** a terminal in the browser.
- **Web VSCode IDE:** VS Code in the browser, when the blueprint runs it.

### In the browser

Select **Open web terminal**, or the **Terminal** tab. The terminal opens a shell as your user in the workspace.

![The web terminal](./img/terminal.light.webp "A shell in the Terminal tab")

The bar above the terminal opens the file explorer, switches to full screen, pins the terminal to the bottom of the window so it stays open while you move around the Console, and opens it in a new browser window. Type `exit` to close the shell.

### Over SSH

Select **Copy SSH command** in **Local terminal** and paste the command into your terminal. You connect with your SSH key or your password; see [SSH](/user-guide/workspaces/connecting/) for keys, forwarding and file transfer.

Some SSH tools don't accept the characters in the command's user name. Turn on the switch next to **Local terminal** to get the same command with the user name in base64, which every client accepts.

### With VS Code

Select the VS Code icon or the command in **Local VSCode IDE** to open the workspace in your local VS Code, or **Copy VS Code command** to copy the command. VS Code needs the Remote – SSH extension; see [VS Code](/user-guide/workspaces/connecting/vscode).

**Open web IDE** opens VS Code in the browser. It's available only when the workspace's blueprint runs VS Code as an app and it's running.

## Stopping, starting and terminating

On the workspace's page, the icons **Stop** and **Terminate** at the right of the status bar stop and delete it; each asks you to confirm. A stopped workspace shows **Start** there instead.

![Stopping a workspace](./img/stop-dialog.light.webp "Stopping a workspace asks for confirmation")

<StandardInlineTable data={`
columns:
  - header: Action
    width: 120px
  - header: What happens
  - header: What is kept
    width: 260px
rows:
  - - "**Stop**"
    - "The workspace's container is removed. It no longer uses CPU or memory."
    - "Persistent storage and the workspace's configuration."
  - - "**Start**"
    - "The container is created again with the same configuration."
    - "What was on persistent storage."
  - - "**Terminate**"
    - "The workspace is deleted with all its storage. This can't be undone."
    - "Nothing of the workspace."
`} />

Stopping deletes everything that isn't on persistent storage: programs you installed in the system, files in `/tmp` and anything else on the container's own filesystem. Which paths are persistent, for example your home directory, depends on the blueprint; ask your administrator if you're not sure. The status bar shows a **Home directory** gauge only when your home directory has storage of its own. See [Storage](/architecture/workspace/storage).

To start a stopped workspace from the list, select its checkbox and then **Start workspaces** in the toolbar. The same toolbar stops and terminates several workspaces at once. A blueprint with a schedule can also stop a workspace on its own; see [Schedules](/architecture/provisioner/provisioning-flow#schedules).
