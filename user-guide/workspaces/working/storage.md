---
sidebar_position: 1
title: Files and Storage
see_also:
  - label: Workspace Storage
    href: /architecture/workspace/storage
  - label: Blueprint
    href: /architecture/overview/blueprint
---

# Files and Storage

A workspace is a container. Its files live either on the container's own filesystem or on volumes that the blueprint mounts at fixed paths. Only volumes keep data when the workspace stops. Which paths have volumes depends on the blueprint your administrator wrote.

## Your home directory

Your home directory is `/home/<username>`, for example `/home/hbenes`. Shells, SFTP and the file explorer start there.

If the blueprint gives your home directory a volume of its own, its data survives stopping and starting the workspace. Otherwise the home directory is part of the container and is lost when the workspace stops. The **Home directory** gauge in the [status bar](/user-guide/workspaces/workspace-home#the-status-bar) appears only when your home directory has a volume.

:::note
At every start, k8shell copies the image's default dotfiles (`/etc/skel`) into your home directory again, so changes to files such as `~/.bashrc` and `~/.profile` don't survive a restart even on persistent storage ([k8shell#45](https://github.com/k8shell-io/k8shell/issues/45)). Put your own settings into a file of your own, for example `~/.bashrc.local`, and source it from there after each start.
:::

## Which paths persist

A blueprint can mount these kinds of storage. See [Storage](/architecture/workspace/storage#storage-types) for how each works.

<StandardInlineTable data={`
columns:
  - header: Kind
    width: 130px
  - header: Belongs to
    width: 190px
  - header: Kept when the workspace stops
  - header: Kept when it's terminated
rows:
  - - "\`local\`"
    - "This workspace."
    - "Yes."
    - "No, deleted with the workspace."
  - - "\`shared\`"
    - "All workspaces of your organization that mount it."
    - "Yes."
    - "Yes. Other workspaces still use it."
  - - "\`emptyDir\`"
    - "This workspace."
    - "No."
    - "No."
  - - "\`memory\`"
    - "This workspace, in RAM."
    - "No."
    - "No."
  - - "Anything else"
    - "The container's own filesystem: \`/usr\`, \`/etc\`, \`/tmp\` and every path without a volume."
    - "No."
    - "No."
`} />

What stop, start and terminate do to the workspace as a whole is in [Start, stop and terminate](/user-guide/workspaces/#start-stop-and-terminate). A blueprint's schedule can stop and later terminate a workspace on its own; see [The Schedule tab](/user-guide/workspaces/workspace-home/settings#the-schedule-tab).

Programs you install with `sudo apt install` or similar go to the container's filesystem, so they're gone after a stop. Ask your administrator to add them to the image or to the blueprint's init scripts; see [Init Scripts](/architecture/workspace/init-bootstrap#init-scripts). Installing into a persistent path, such as a tool in `~/.local`, keeps it.

### Finding your volumes

```bash
# the volumes of the workspace, with size and use
df -h

# the same per mount point, with the filesystem and its source
kbox info
```

The **Storages** chip on the [Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab) jumps to the blueprint's `storages` section, with each volume's path and type. The fields are listed in [Blueprint](/architecture/provisioner/blueprint#storage).

## Shared storage

A shared volume is mounted at the same path in every workspace of your organization whose blueprint names it, for example `/opt/shared`. Use it for datasets and results that several people or workspaces need. Everyone who mounts it can change and delete its files, as far as their file permissions allow, and they see changes at once.

A shared volume belongs to no workspace. Terminating your workspace leaves it and its data in place.

## Space and limits

Each volume has a size set by the blueprint. `df -h`, `kbox info` and the **Storage** tile of the [usage charts](/user-guide/workspaces/workspace-home#usage-charts) show how much of it is used. When a volume is full, writes fail with *No space left on device*. You can't enlarge a volume yourself; ask your administrator.

- **`emptyDir` with a size limit:** if you write more than the limit, Kubernetes evicts the workspace's pod, which ends everything running in it.
- **`memory`:** the data is held in RAM, counted against memory.
- **The container's own filesystem** has no fixed size, but uses the node's disk. Keep large data on a volume.

Podman's images and containers have storage of their own; see [Containers](/user-guide/workspaces/working/containers#images-and-storage).

## Copying data in and out

- **A few files:** the file explorer next to the web terminal uploads and downloads; see [The file explorer](/user-guide/workspaces/workspace-home/terminal-and-files#the-file-explorer).
- **Folders and many files:** `sftp`, `scp` and `rsync` from your computer; see [File Transfer](/user-guide/workspaces/connecting/files).
- **Code:** clone and push with `git`; see [Git and Credentials](/user-guide/workspaces/working/git-and-credentials).

Copy what you want to keep off the workspace before you terminate it.
