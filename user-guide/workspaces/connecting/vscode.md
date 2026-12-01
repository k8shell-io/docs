---
sidebar_position: 6
title: VS Code
see_also:
  - label: Protocol Support
    href: /architecture/ssh-proxy/protocol-support
  - label: App Manager
    href: /architecture/workspace/apps
---

# VS Code

Work in a workspace with VS Code in two ways:

- **Your local VS Code** connects over SSH with the Remote – SSH extension. The editor runs on your computer, the files, terminals and extensions' servers in the workspace.
- **VS Code in the browser** runs as an app of the workspace, if the blueprint has one. Nothing to install.

## Local VS Code

You need VS Code with Microsoft's **Remote – SSH** extension (`ms-vscode-remote.remote-ssh`), and the `code` command on your `PATH` to run the command below. VS Code signs in like `ssh`, with your SSH key or password; see [Signing In over SSH](/user-guide/workspaces/connecting/authentication).

### From the Console

The **Local VSCode IDE** card in the workspace's **Connection details** has the command that opens the workspace. See [Connection details](/user-guide/workspaces/workspace-home#connection-details).

- Select the VS Code icon or the command to open VS Code right away. Your browser may ask first whether to open VS Code.
- Select **Copy VS Code command** and run the command in a terminal.

**Copy VS Code command** in the **Connect** column of the workspace list copies the same command; see [The Connect icons](/user-guide/workspaces/#the-connect-icons).

```bash
# open the workspace in a new VS Code window, in your home directory
code -n \
  --folder-uri=vscode-remote://ssh-remote+b64-aGJlbmVzfmp1cHl0ZXI@k8shell.example.com/home/hbenes
```

The user string is always in its `b64-` form, because VS Code doesn't accept `~` and the other characters in a remote's user name. The folder is your home directory, or the repository's folder in it for a workspace from a repository, for example `/home/hbenes/routing`.

The command contains no port. If your installation's SSH port isn't 22, give the host a port in `~/.ssh/config`; VS Code uses it:

```bash
# ~/.ssh/config: every connection to the host uses port 30022
Host k8shell.example.com
    Port 30022
```

### From your SSH config

With an entry for the workspace in `~/.ssh/config`, VS Code lists it under its name; see [SSH config](/user-guide/workspaces/connecting/#ssh-config). Run **Remote-SSH: Connect to Host...** from the Command Palette and pick the entry, or open it from a terminal:

```bash
# open the workspace of the SSH config entry jupyter
code -n --remote ssh-remote+jupyter /home/hbenes
```

### The first connection

The first time, VS Code installs its server in the workspace, in `~/.vscode-server`, which takes a minute. It downloads the server in the workspace. If the workspace can't reach the internet, set `remote.SSH.localServerDownload` to `always` in VS Code's settings, so VS Code downloads the server on your computer and copies it over.

If your home directory isn't on persistent storage, VS Code installs its server again after the workspace was stopped; see [Storage](/architecture/workspace/storage).

If the workspace isn't running, VS Code starts it or creates it, as `ssh` does; see [When the workspace isn't running](/user-guide/workspaces/connecting/#when-the-workspace-isnt-running). VS Code doesn't show the progress, so a start looks like a slow connection.

Ports that VS Code forwards for you, for example of a development server, work like `ssh -L`; see [Forwarding](/user-guide/workspaces/connecting/forwarding).

## VS Code in the browser

Select **Open web IDE** in the **Web VSCode IDE** card to open VS Code in a new browser tab. It works when the workspace's blueprint has an app named `vscode` and the app is running; otherwise the card's tooltip says *VS Code is not running in this workspace*.

The app also has a card on the **Applications** tab, where you start, stop and restart it. See [Applications](/user-guide/workspaces/workspace-home/applications).
