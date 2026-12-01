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

k8shell has two command-line tools: one on your machine, one inside every workspace.

- **[k8shell CLI](/cli/k8shell-cli)** runs on your machine and talks to the [API Server](/architecture/api-server). It signs you in and manages workspaces, users, sessions and contexts.
- **[kbox CLI](/cli/kbox-cli)** runs inside a workspace and talks to the workspace's [k8shelld](/architecture/workspace/). It needs no token: access to the workspace is enough.

To connect to workspaces with SSH or the Console, see the [User Guide](/user-guide/overview).
