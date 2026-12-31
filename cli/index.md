---
sidebar_label: Overview
sidebar_position: 1
title: CLI
see_also:
  - label: "API Server"
    href: /architecture/api-server/
  - label: "Workspace"
    href: /architecture/workspace/
  - label: "Access Tokens"
    href: /user-guide/account/access-tokens
---

# CLI

k8shell has two command-line tools: one inside every workspace, one on your machine.

## kbox CLI

[kbox](/cli/kbox-cli) runs inside a workspace and talks to the workspace's [k8shelld](/architecture/workspace/). It needs no token: access to the workspace is enough.

- **[Status and info](/cli/kbox-cli/status):** the workspace's state, resources and uptime.
- **[Sessions](/cli/kbox-cli/sessions):** detach from a shell session and attach to it again.
- **[Lifecycle](/cli/kbox-cli/lifecycle):** the workspace's logs, shutting it down.
- **[Identity](/cli/kbox-cli/identity):** who you are, your recent sign-ins, git credentials.
- **[Apps](/cli/kbox-cli/apps):** install, start and stop apps in the workspace.
- **[Clusters](/cli/kbox-cli/clusters):** create your clusters and use them with kubectl.

## k8shell CLI

[k8shell](/cli/k8shell-cli) runs on your machine and talks to the [API Server](/architecture/api-server/). It signs you in with your browser and keeps a token per server.

- **[Sign-in](/cli/k8shell-cli#logging-in):** sign in with your browser, switch between servers.
- **[Workspaces](/cli/k8shell-cli/workspace):** create, list, stop and delete workspaces.
- **[Connecting](/cli/k8shell-cli/workspace#connecting-via-ssh):** open a workspace with SSH or VS Code, copy files.
- **[Users and sessions](/cli/k8shell-cli/user):** look up users and their sessions.

To connect to workspaces from the Console, see the [User Guide](/user-guide/overview).
