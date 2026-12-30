---
sidebar_position: 3
title: API
---

# API

The API Server exposes a REST API over HTTP, versioned under `/api/v1`. The Console and the k8shell CLI use it for everything they do, and it is available to automation and integrations.

:::tip Go SDK
[k8shell-go](https://github.com/k8shell-io/k8shell-go) is the official Go client for this API. If you are building automation or tooling in Go, use it instead of calling the REST endpoints directly.
:::

## OpenAPI description

The API Server serves an OpenAPI 3.1 description of every endpoint, with its parameters, request and response schemas and required authentication, at:

```
GET /api/v1/openapi
```

It needs no authentication. Load it into an OpenAPI viewer or a client generator for the full reference; this page only gives an overview.

## Authentication

All endpoints except sign-in, the health check, versions and the OpenAPI description require authentication:

- **Session cookie**: the browser session the Console gets at sign-in.
- **Bearer token**: `Authorization: Bearer <token>` with a [personal access token](/architecture/identity/tokens#personal-access-token-pat) (`k8sh_…`), limited by its scopes.
- **Basic authentication**: for the credential proxies only, with a personal access token as the password.

What a caller may do is decided by the [authorization policies](/architecture/authz/policy-domains). See [Authentication](authentication.md) for the details.

## API groups

<StandardInlineTable data={`
columns:
  - header: Group
    width: 140px
  - header: Base path
    width: 270px
  - header: Purpose
rows:
  - - "auth"
    - "\`/api/v1/auth\`"
    - "Identity providers, sign-in with OAuth or password, the CLI's token, sign-out, and password reset."
  - - "platform"
    - "\`/api/v1/healthcheck\`, \`/versions\`, \`/openapi\`, \`/features\`, \`/license\`"
    - "Health, service versions, this API description, enabled features, and the license."
  - - "me"
    - "\`/api/v1/me\`"
    - "The signed-in user's own account: profile, credentials, keys, tokens, environment variables, settings, sign-in sessions, repositories, permissions and announcements."
  - - "users"
    - "\`/api/v1/users\`"
    - "User administration: the same data as \`me\` for any user, and creating and deleting users."
  - - "organizations"
    - "\`/api/v1/organizations\`"
    - "Organizations, their environment variables, node selectors, quotas, roles, blueprints, cluster plans and onboarding rules."
  - - "workspaces"
    - "\`/api/v1/workspaces\`"
    - "Workspace lifecycle, details, resources, network, schedule, blueprint and its changes, usage, logs, apps, [running commands](/user-guide/workspaces/connecting/api-exec), and recording and detection overrides."
  - - "interactive"
    - "\`/api/v1/workspaces/{name}/interactive\`, \`/files\`"
    - "WebSocket terminal and file manager sessions, and file transfer."
  - - "jobs"
    - "\`/api/v1/jobs\`"
    - "Progress of workspace provisioning jobs."
  - - "blueprints"
    - "\`/api/v1/blueprints\`"
    - "The blueprint catalog, validation, and organization blueprints."
  - - "clusters"
    - "\`/api/v1/clusters\`"
    - "Clusters, their nodes, kubeconfig, Ingresses, add-ons and usage, the plans users may create them from, and the namespaces and workloads workspaces can be injected into in them."
  - - "machines"
    - "\`/api/v1/machines\`"
    - "Machines for the clusters, their enrolment and usage."
  - - "inject"
    - "\`/api/v1/inject\`"
    - "Namespaces and workloads a workspace can be injected into."
  - - "nodes"
    - "\`/api/v1/nodes\`"
    - "Node capacity and usage."
  - - "sessions"
    - "\`/api/v1/sessions\`"
    - "Sessions, their recordings, recording content and the commands typed in them."
  - - "audit"
    - "\`/api/v1/audit\`"
    - "The authorization audit trail."
  - - "threats"
    - "\`/api/v1/threats\`"
    - "Threats detected by [Worktrace](/architecture/worktrace/)."
  - - "announcements"
    - "\`/api/v1/announcements\`"
    - "Announcements shown to users."
  - - "git"
    - "\`/git\`"
    - "The git proxy for workspaces, using the user's stored git credentials."
  - - "registry"
    - "\`/registry\`"
    - "The registry proxy for workspaces, using the user's stored registry credentials."
  - - "kubernetes"
    - "\`/kubernetes\`"
    - "The Kubernetes proxy for workspaces, using the user's stored Kubernetes credentials."
`} />

Lists of users, organizations, workspaces, blueprints, clusters, cluster plans, machines, sessions, announcements, audit records and threats can be searched: `POST <group>/_query` takes filters, sorting and paging, and `GET <group>/_schema` describes the fields that can be used.
