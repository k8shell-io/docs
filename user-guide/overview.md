---
sidebar_label: Overview
sidebar_position: 1
title: User Guide
see_also:
  - label: Architecture Overview
    href: /architecture/overview/
  - label: Workspace
    href: /architecture/overview/workspace
  - label: Blueprint
    href: /architecture/overview/blueprint
---

# User Guide

A workspace is your own Linux environment in a Kubernetes cluster, created from a [blueprint](/architecture/overview/blueprint) your administrator prepared. See [Workspace](/architecture/overview/workspace) for the concept.

![The k8shell Console](./img/console-annotated.light.webp "An organization administrator's Console with a workspace's Home tab; select a label to read more")

## How the guide is organized

- **First steps:** [sign in](/user-guide/sign-in), [tour the Console](/user-guide/console-tour), [create a workspace](/user-guide/first-workspace).
- **Workspaces:** the [list](/user-guide/workspaces/), [creating](/user-guide/workspaces/create), [Workspace Home](/user-guide/workspaces/workspace-home/) and its tabs.
- **Connecting:** [SSH](/user-guide/workspaces/connecting/), forwarding, file transfer and [VS Code](/user-guide/workspaces/connecting/vscode).
- **Working in a Workspace:** [storage](/user-guide/workspaces/working/storage), containers, git, environment, GPUs.
- **Your Account:** [profile](/user-guide/account/profile), [access tokens](/user-guide/account/access-tokens), sign-ins, sessions.
- **Administration:** for administrators and organization administrators: [organizations](/user-guide/administration/organizations), [users](/user-guide/administration/users/), [blueprints](/user-guide/administration/workspaces/blueprints), [workspaces](/user-guide/administration/workspaces/), monitoring and the platform. Start with the [overview](/user-guide/administration/overview).

Start with [Signing In](/user-guide/sign-in), then take [A Tour of the Console](/user-guide/console-tour) and create [Your First Workspace](/user-guide/first-workspace).

## Ways to reach a workspace

- **Console:** the web interface; create workspaces and open a terminal in the browser.
- **[SSH](/user-guide/workspaces/connecting/):** any SSH client, for shells, commands, forwarding and file transfer.
- **[VS Code](/user-guide/workspaces/connecting/vscode):** your local VS Code over Remote – SSH, or VS Code in the browser.
- **CLI:** the `k8shell` CLI on your machine and the `kbox` CLI inside a workspace.

All of them reach the same workspace: create it in the Console and connect over SSH, or the other way round.
