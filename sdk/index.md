---
sidebar_position: 1
sidebar_label: Overview
title: SDKs
description: "Client libraries of the k8shell API for Python, TypeScript and Go: create workspaces, run commands in them and move files."
see_also:
  - label: "Agent Sandbox"
    href: /architecture/overview/agent-sandbox
  - label: "Commands through the API"
    href: /user-guide/workspaces/connecting/api-exec
  - label: "API"
    href: /architecture/api-server/api
---

# SDKs

The SDKs are client libraries for the k8shell [API](/architecture/api-server/api). A program uses them to create workspaces, run commands in them and move files, for example to give an AI agent a [sandbox](/architecture/overview/agent-sandbox). They are open source, under the Apache-2.0 license.

<StandardInlineTable data={`
columns:
  - header: SDK
    width: 110px
  - header: Package
    width: 200px
  - header: Needs
    width: 125px
  - header: Covers
rows:
  - - "[Python](/sdk/python)"
    - "[k8shell](https://github.com/k8shell-io/k8shell-py)"
    - "Python 3.11"
    - "Workspaces, also with asyncio"
  - - "[TypeScript](/sdk/typescript)"
    - "[@k8shell/sdk](https://github.com/k8shell-io/k8shell-js)"
    - "Node.js 22"
    - "Workspaces, also from JavaScript"
  - - "[Go](/sdk/go)"
    - "[k8shell-io/k8shell-go](https://github.com/k8shell-io/k8shell-go)"
    - "Go 1.24"
    - "Workspaces and administration"
`} />

Every SDK has a `request` method for the endpoints it has no method for, and types for the objects of the whole API.

## Before you start

1. **Blueprint:** choose the [blueprint](/architecture/overview/blueprint) the program creates workspaces from. It sets the image, the resources, the network access and the lifetime.
2. **Token:** create an [access token](/user-guide/account/access-tokens) with only the scopes the program needs:

<StandardInlineTable data={`
columns:
  - header: To
    width: 230px
  - header: Scopes
rows:
  - - "Create and delete workspaces"
    - "\`workspace:create\`, \`workspace:list\`, \`workspace:read\`, \`workspace:delete\`, \`user:read:profile\`"
  - - "Run commands"
    - "\`workspace:exec\`"
  - - "Read and write files"
    - "\`workspace:files\`"
`} />

3. **Environment:** the Python and TypeScript SDKs read the address and the token from two variables:

```bash
export K8SHELL_URL=https://k8shell.example.com
export K8SHELL_TOKEN=k8sh_...
```

A program works with the rights of the token's owner, and runs commands in that user's workspaces only. Give an agent a [local user](/architecture/identity/user-management#kinds-of-users) of its own.

## Other languages

The API Server serves an [OpenAPI description](/architecture/api-server/api#openapi-description) of every endpoint, which client generators can read.
