---
sidebar_position: 4
title: Terminal and Files
see_also:
  - label: Workspace Access
    href: /architecture/workspace/access
  - label: Process Management
    href: /architecture/workspace/process-management
  - label: Session Service
    href: /architecture/session/
---

# Terminal and Files

The **Terminal** tab opens a shell in the workspace, as your user, in the browser. **Open web terminal** on the **Home** tab leads there too. Next to the shell, the file explorer browses the workspace's files and transfers them to and from your computer.

![The Terminal tab with the file explorer](../img/terminal-files.light.webp "The file explorer next to the shell")

## The toolbar

<StandardInlineTable data={`
columns:
  - header: Button
    width: 260px
  - header: What it does
rows:
  - - "**Open file explorer**"
    - "Opens the [file explorer](/user-guide/workspaces/workspace-home/terminal-and-files#the-file-explorer) at the left; **Close file explorer** closes it."
  - - "**Upload files**, **Create directory**, **Refresh**"
    - "Act in the file explorer, while it's open."
  - - "**Show hidden files**, **Hide hidden files**"
    - "Show or hide files whose names start with a dot. They're shown at first."
  - - "**Enter full screen**"
    - "Fills the Console's page with the terminal; **Exit full screen** goes back."
  - - "**Pin terminal to the bottom**"
    - "Moves the shell into a [terminal window](/user-guide/workspaces/workspace-home/terminal-and-files#terminal-windows) that stays open while you move around the Console."
  - - "**Open in new window**"
    - "Opens a terminal in a browser window of its own."
  - - "**Close interactive view**"
    - "Closes the terminal and goes back to the **Home** tab."
`} />

## Working in the terminal

Select the terminal to type in it. Typing `exit` ends the shell and the Console goes back to the **Home** tab.

Hold **Ctrl** (**⌘** on a Mac) and select a link in the output to open it in a new browser tab. A link to `http://localhost:PORT` or `http://127.0.0.1:PORT` opens that port of the workspace through the web proxy, so a development server's address works as printed; see [Applications](/user-guide/workspaces/workspace-home/applications#connect-to-app).

## When the connection drops

The shell keeps running in the workspace when the browser's connection to it ends: when you reload the page, close the terminal, or the network drops. The next time you open the workspace's terminal in the same Console sign-in, it reattaches to that shell, with its programs still running and its recent output. A shell nobody reattaches to ends after a while, 30 minutes by default.

On the **Terminal** tab, a dropped connection closes the terminal and the Console goes back to the **Home** tab; select **Terminal** to reattach. A [terminal window](/user-guide/workspaces/workspace-home/terminal-and-files#terminal-windows) stays open instead and shows *The terminal connection was lost.* with a **Reconnect** button.

The same mechanism lets you detach and reattach shells yourself with `kbox`. For how it works, see [Session persistence across page reloads](/architecture/api-server/access#session-persistence-across-page-reloads) and [Session detach and attach](/architecture/workspace/process-management#session-detach-and-attach).

## Terminal windows

A terminal window keeps a shell open while you use other pages of the Console. **Pin terminal to the bottom** on the **Terminal** tab, and **Open terminal** in the workspace list, open one.

![A terminal window](../img/terminal-window.light.webp "A terminal window docked at the bottom, and its chip in the header")

- The window's bar shows the workspace, its CPU and memory gauges, and the buttons **Dock to the right**, **Dock to the bottom**, **Minimize to the header** and **Close interactive view**.
- Drag the window's inner edge to make it larger or smaller.
- Each terminal window has a chip in the Console's header. Select a minimized window's chip to bring it back. A chip whose connection dropped says *disconnected, click to reconnect* in its tooltip.
- While a workspace's terminal is in a window, its **Terminal** tab says *Terminal is docked*. **Restore terminal here** moves the shell back into the tab.
- The window's bar takes the workspace's color, set with **Set workspace color** on its page.

Terminal windows stay open when you reload the page, and close when you sign out. Stopping or terminating the workspace in the Console closes its window. Terminal windows have no file explorer.

## Full screen and a window of its own

**Enter full screen** gives the terminal the whole page of the Console. **Open in new window** opens a browser window with only the terminal and its toolbar; **Close interactive view** closes that window.

A shell is attached to one terminal at a time. While the workspace's terminal is open on the tab, the new window starts a shell of its own.

## The file explorer

![Uploading files](../img/files-upload.light.webp "The Upload Files dialog of the file explorer")

The file explorer shows the folders and files under its work directory. It opens at the shell's current directory. The work directory's name is at the top; hover over it for the full path.

- Double-click a folder to make it the work directory. **Go up one directory** goes to the parent.
- Right-click a folder for **Set as work directory** and **Upload files**, a file for **Download file**, and either for **Remove**.
- **Create directory** asks for a **Directory name** and creates it in the selected folder, or in the work directory.
- **Refresh** reloads the folders, for example after you created files in the shell.

After that, the work directory is the file explorer's own: changing it doesn't change the shell's current directory, nor the other way round.

### Uploading and downloading

To upload, drag files from your computer onto a folder, or onto the free space below the files for the work directory. **Upload files** opens the **Upload Files** dialog instead: drop the files there, or select **Browse files**. The bottom of the file explorer shows where uploads go. Uploads over the installation's size limit fail with *Failed to upload files. The total size of the files exceeds the maximum allowed size.*

To download a file, right-click it and select **Download file**. The file explorer downloads files one at a time; for folders and many files, use [SFTP or SCP](/user-guide/workspaces/connecting/files).

The file explorer and file transfers need permissions that owners have by default; see [workspace:connect, workspace:files, workspace:app](/architecture/authz/domain-workspace#workspaceconnect-workspacefiles-workspaceapp).
