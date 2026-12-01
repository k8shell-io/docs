---
sidebar_position: 5
title: File Transfer
see_also:
  - label: Protocol Support
    href: /architecture/ssh-proxy/protocol-support
  - label: Workspace Storage
    href: /architecture/workspace/storage
---

# File Transfer

Copy files between your computer and a workspace with `sftp`, `scp` or `rsync`, or with any graphical client that speaks SFTP, such as FileZilla, WinSCP or Cyberduck. They sign in like `ssh`; see [Signing In over SSH](/user-guide/workspaces/connecting/authentication). For a few files, the file explorer of the web terminal also uploads and downloads; see [The file explorer](/user-guide/workspaces/workspace-home/terminal-and-files#the-file-explorer).

Every workspace has an SFTP server; k8shell adds it when the workspace starts. Paths that don't start with `/` are relative to your home directory.

## SFTP

```bash
# an interactive SFTP session, starting in your home directory
sftp hbenes~jupyter@k8shell.example.com

# with a port other than 22, sftp takes -P
sftp -P 30022 hbenes~jupyter@k8shell.example.com
```

In the session, `get` downloads, `put` uploads, and `ls`, `cd`, `mkdir`, `rm` and `rename` work in the workspace; `lls` and `lcd` work on your computer.

In a graphical client, enter the host, the port, and the user string as the user name. If the client doesn't accept the user string, use its `b64-` form from **Local terminal**; see [The user string](/user-guide/workspaces/connecting/#the-user-string).

## scp

```bash
# download a file into the current directory
scp hbenes~jupyter@k8shell.example.com:notebooks/report.ipynb .

# upload a file into a directory of the workspace
scp ./data.csv hbenes~jupyter@k8shell.example.com:data/

# copy a directory with its contents; scp takes the port with -P
scp -P 30022 -r hbenes~jupyter@k8shell.example.com:notebooks ./notebooks
```

`scp` and `rsync` take an argument with a `/` before the first `:` for a local path. Write a user string that contains `/`, such as `repo=brightline/routing`, with `%2F` instead of `/`, or use its `b64-` form:

```bash
# the repo workspace: / in the user string written as %2F
scp hbenes~repo=brightline%2Frouting@k8shell.example.com:README.md .
```

Current `scp` (OpenSSH 9.0 and later) transfers over SFTP, which every workspace has. `scp -O`, the legacy protocol, and older clients need the `scp` command in the workspace's image; without it they fail.

## rsync

`rsync` copies only what changed, which suits large directories and repeated copies. It needs `rsync` on your computer and in the workspace's image:

```bash
# copy a directory to the workspace, sending only the changes
rsync -av ./project/ hbenes~jupyter@k8shell.example.com:project/

# with a port other than 22
rsync -av -e 'ssh -p 30022' ./project/ hbenes~jupyter@k8shell.example.com:project/
```

## Using your SSH config

With an entry in `~/.ssh/config`, use its name instead of the user string and host, and the port comes from the entry; see [SSH config](/user-guide/workspaces/connecting/#ssh-config):

```bash
sftp jupyter
scp jupyter:notebooks/report.ipynb .
rsync -av ./project/ jupyter:project/
```

## Where files are kept

Files outside persistent storage are lost when the workspace stops. Which paths persist, usually your home directory, depends on the blueprint; see [Storage](/architecture/workspace/storage).
