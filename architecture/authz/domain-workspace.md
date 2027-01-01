---
sidebar_position: 4
title: Workspaces
see_also:
  - label: "Workspace List"
    href: /user-guide/workspaces/
  - label: "Workspace Settings"
    href: /user-guide/workspaces/workspace-home/settings
  - label: "Workspaces (Administration)"
    href: /user-guide/administration/workspaces/
---

# Workspaces

This page covers the domains around workspaces: the **Workspace** domain (Rego package `workspace`) for the workspace lifecycle and access, the **Blueprint** domain (`blueprint`) for the blueprint catalog, the **Git**, **Registry**, **Kubernetes** and **HTTP** domains (`git`, `registry`, `kubernetes`, `http`) for the [Gateway](/architecture/gateway/), the **Threat** domain (`threat`) for threat detection by [Worktrace](/architecture/worktrace/), the **Cluster** domain (`cluster`) for users' own Kubernetes clusters, and the **Machine** domain (`machine`) for the machines they run on. Every contract also receives the subject, see [Subject claims](./policy-domains.md#subject-claims).

## Workspace

Most workspace contracts share the same resource: the workspace name in `resource.id` and its owner in `resource.attributes.owner`.

### `workspace:provision`

<CallerBadge services="Provisioner" />

Evaluated by the Provisioner before it provisions a workspace, with the complete blueprint. Obligations can change the blueprint before it is applied.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Workspace name. Required."
  - - "\`resource.attributes.owner\`"
    - "Username of the owner. Required."
  - - "\`resource.attributes.blueprint\`"
    - "Blueprint name. Optional."
  - - "\`context.blueprint\`"
    - "The complete blueprint, as YAML. Required."
  - - "\`context.mode\`"
    - "\`standalone\` for a workspace pod, \`inject\` for a workspace injected into an existing workload. Required."
  - - "\`context.source\`"
    - "\`catalog\` when the blueprint comes from the blueprint catalog, \`git\` when it comes from a k8shell file in a git repository. Set by the server, never by the client. Required."
  - - "\`context.workload_name\`, \`context.workload_namespace\`, \`context.workload_kind\`"
    - "The target workload. Required in \`inject\` mode."
  - - "\`context.cluster\`"
    - "The ID of the owner's [cluster](/architecture/clusters/workspaces) the workspace is created in, in either mode. Absent for the k8shell cluster."
  - - "\`context.blueprint_roles\`"
    - "The roles whose users of the owner's organization may use the blueprint, as a JSON array: the blueprint's own roles and, for a global blueprint, those the organization gave it. \`*\` means every user. Set by the Provisioner when \`context.source\` is \`catalog\`."
  - - "Obligation \`patch:<json-pointer>\`"
    - "A value to write into the blueprint at that path, for example \`patch:/securityContext/privileged\` = \`false\`."
`} />

### `workspace:create`

<CallerBadge services="API Server" />

Decides who may create a workspace for an owner, before any blueprint is fetched.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.attributes.owner\`"
    - "Username of the future owner. Required."
  - - "\`context.mode\`"
    - "\`standalone\` or \`inject\`. Required."
  - - "\`context.source\`"
    - "\`catalog\` or \`git\`. Required."
  - - "\`context.cluster\`"
    - "The ID of the owner's cluster the workspace is created in. Absent for the k8shell cluster."
`} />

### `workspace:list`

<CallerBadge services="API Server" />

Decides who may list workspaces, and narrows the list with obligations. `resource.attributes.owner` is set when the list is for one owner.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "Obligation \`username\`"
    - "Only workspaces of this user are listed."
  - - "Obligation \`org\`"
    - "Only workspaces of users in this organization are listed."
  - - "Obligation \`roles\`"
    - "JSON array of role names. Only workspaces of users with at least one of these roles are listed."
`} />

Each obligation is optional; when several are set, a workspace must match all of them.

### `workspace:read`, `workspace:delete`

<CallerBadge services="API Server" />

Decide who may see a workspace's details and delete it. No context and no obligations.

### `workspace:update`

<CallerBadge services="API Server" />

Decides who may change a running workspace. `context.data_type` names what changes: `cpu`, `memory`, `network` (network policy, internet access and egress rules), or `schedule` (expiry and grace periods). A request that changes several is checked once for each.

### `workspace:start:force`

<CallerBadge services="API Server" />

Evaluated on every start. When allowed, a workspace stopped because its schedule expired can be started again, with a new expiry; the start itself is decided by the start request's own check.

### `workspace:exec`

<CallerBadge services="API Server" />

Decides who may [run commands through the API](/user-guide/workspaces/connecting/api-exec) in a workspace. No context and no obligations. The API Server runs commands for the workspace's owner only, whatever the policy says. Whether a command is recorded is decided by [`session:record`](/architecture/authz/domain-ssh#sessionrecord).

### `workspace:connect`, `workspace:files`, `workspace:app`

<CallerBadge services="API Server" />

Decide access to a workspace from the Console.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 180px
  - header: Context
    width: 220px
  - header: Covers
rows:
  - - "\`workspace:connect\`"
    - "\`type\`: \`webshell\` or \`webfiles\`"
    - "Opening the web terminal or the file manager."
  - - "\`workspace:files\`"
    - "\`op\`: \`download\` or \`upload\`"
    - "Transferring files."
  - - "\`workspace:app\`"
    - "\`op\`: \`read\`, \`install\`, \`start\`, or \`stop\`"
    - "Managing [apps](/architecture/workspace/apps). The app name is in \`resource.attributes.app\`."
`} />

The web proxy to a workspace's published ports is not part of these contracts: it allows the owner and the roles listed in the workspace's `network.webProxy.allowedRoles`.

### Default policy

- **Owners** may provision, create, read, delete, connect to, and transfer files and manage apps in their own workspaces.
- **`<group>-admins`** may do the same on the workspaces of the users they manage; **admins** may do everything.
- **Updates** of CPU, memory, network and schedule: only admins, and org-admins in their own organization.
- **Force start:** admins; org-admins and `<group>-admins` for the workspaces they manage and their own.
- **Where and how:** the owner needs the role for the workspace's location and mode: `local-standalone` or `local-inject` in the k8shell cluster, `cluster-standalone` or `cluster-inject` in one of their clusters (`context.cluster`). For `workspace:create` the owner's roles count, whoever creates the workspace. Admins are exempt; org-admins and `<group>-admins` are not. In a cluster, the cluster itself is checked with [`cluster:workspace`](#clusterworkspace).
- **Git as the blueprint source** needs the `git-workspace` role, also for admins (for `workspace:create`, the owner must have it).
- **Catalog blueprints** in `standalone` mode: the owner needs one of the roles in `context.blueprint_roles`, or the blueprint names `*`. Admins and org-admins may use every blueprint. Without `context.blueprint_roles` the request is denied.
- **Privileged containers:** for users who are not admins or org-admins, the Provisioner sets `securityContext.privileged` to `false`.
- **Listing:** users list their own workspaces, `<group>-admins` the workspaces of their groups, org-admins those of their organization.

## Blueprint

### `blueprints:read`, `blueprints:write`

<CallerBadge services="API Server" />

Decide who may read the blueprint catalog and create, change or delete blueprints of an organization, including the roles an organization gives a global blueprint. The resource type is `blueprint`, with no id and no context.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "Obligation \`org\` (\`blueprints:read\`)"
    - "The organization whose blueprints are listed, together with the global ones, or \`*\` for all organizations. When missing, the caller's own organization is used."
`} />

**Default policy:** admins read and write the blueprints of every organization; org-admins those of their own.

## Git

### `git:fetch`, `git:push`

<CallerBadge services="Gateway, API Server" />

Decide access to repositories with the user's git credentials, through the Gateway or the API Server's git proxy: `git:fetch` for clone, fetch and pull, `git:push` for push.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "The repository, for example \`github.com/acme/app\` (lowercase host, no scheme, no \`.git\`). The resource type is \`repo\`."
  - - "\`resource.attributes.host\`"
    - "The repository host, for example \`github.com\`."
  - - "\`context.workspace\`"
    - "The workspace the request comes from, when it could be identified. Optional."
  - - "\`context.workspace_owner\`"
    - "The owner of that workspace. Set whenever \`context.workspace\` is."
`} />

The proxy only ever reaches repositories the user has a git credential for, whatever the policy answers; the policy can only narrow that further, for example deny push to some hosts.

**Default policy:** allowed only from a workspace the user owns.

## Registry

### `registry:pull`, `registry:push`

<CallerBadge services="Gateway" />

Decide access to image repositories with the user's registry credentials: `registry:pull` for reading images and tags, `registry:push` for everything that changes the repository, including deletes.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "The repository, for example \`ghcr.io/acme/app\` (lowercase, no tag or digest; \`docker.io\` for Docker Hub). The resource type is \`image-repository\`."
  - - "\`resource.attributes.host\`"
    - "The registry host, for example \`ghcr.io\`."
  - - "\`context.workspace\`"
    - "The workspace the request comes from. Optional."
  - - "\`context.workspace_owner\`"
    - "The owner of that workspace. Set whenever \`context.workspace\` is."
`} />

As with git, only registries the user has a credential for can be reached, whatever the policy answers.

**Default policy:** allowed only from a workspace the user owns.

## Kubernetes

### `kubernetes:proxy`

<CallerBadge services="Gateway" />

Decides access to the Kubernetes API with the user's Kubernetes credentials.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "The namespace of the Kubernetes credential the request uses. The resource type is \`namespace\`."
  - - "\`context.workspace\`"
    - "The workspace the request comes from. Optional."
  - - "\`context.workspace_owner\`"
    - "The owner of that workspace. Set whenever \`context.workspace\` is."
`} />

What the request may do in the cluster is decided by the RBAC of the credential's service account, not by the policy.

**Default policy:** allowed only from a workspace the user owns.

## HTTP

### `http:request`

<CallerBadge services="Gateway" />

Decides on each request to an HTTPS API with one of the user's [HTTP credentials](/architecture/gateway/#https-apis).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Host and path without the query, for example \`api.example.com/v1/items\`. The resource type is \`url\`."
  - - "\`resource.attributes.host\`"
    - "The host, with the port unless it is 443."
  - - "\`resource.attributes.path\`"
    - "The path, for example \`/v1/items\`. It is normalized: no empty, \`.\` or \`..\` segments, and only characters that need it are escaped."
  - - "\`resource.attributes.method\`"
    - "The method, for example \`GET\`."
  - - "\`context.workspace\`, \`context.workspace_owner\`"
    - "The workspace the request comes from, and its owner."
`} />

Requests that no credential covers are not sent with one and don't reach the policy; the workspace's network policy decides on them.

**Default policy:** allowed only from a workspace the user owns. A policy can narrow it, for example to reading; see [Limit an HTTP credential](#limit-an-http-credential).

:::note
An installation with its own policy set (`authz.policiesConfigMap`) must add the packages `registry`, `kubernetes` and `http`; without them, the Gateway refuses these requests.
:::

## Threat

### `threat:detect`

<CallerBadge services="Provisioner" />

Decides which attack categories Worktrace watches on a workspace. It is not an access check: the Provisioner evaluates it when it provisions a workspace and uses only the obligation.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.id\`, \`resource.attributes.owner\`, \`resource.attributes.blueprint\`"
    - "Workspace name, owner, and blueprint name."
  - - "\`context.resources\`"
    - "The workspace's Kubernetes resources as the Provisioner renders them, without Secrets and ConfigMap data. Optional."
  - - "\`context.mode\`, \`context.namespace\`"
    - "\`standalone\` or \`inject\`, and the namespace of the workspace pod."
  - - "\`context.workload_name\`, \`context.workload_kind\`"
    - "The target workload. Required in \`inject\` mode."
  - - "Obligation \`detect\`"
    - "\`none\`, \`all\`, or a comma-separated list of Worktrace rule categories."
`} />

**Default policy:** watches the categories granted by the owner's `detect-<category>` roles (`detect-all` for all), plus the rules configured in the policy for an organization, blueprint, or class of workspace (for example privileged workspaces); nothing otherwise.

### `threat:list`, `threat:detection:override`

<CallerBadge services="API Server" />

`threat:list` decides who may query detected threats; its obligations, such as `org`, narrow the query. `threat:detection:override` decides who may read, set and clear a workspace's detection override, which replaces the `detect` obligation until it is cleared.

**Default policy:** admins see all threats; org-admins those of their organization. Overrides can switch detection off, so they are allowed only to admins, org-admins and `<group>-admins` for the workspaces they manage, and never to the owner alone.

## Cluster

The **Cluster** domain (Rego package `cluster`) covers [clusters](/architecture/clusters/). Every contract has `resource.type` `cluster`, the cluster id in `resource.id` (empty for `cluster:create` and `cluster:list`) and its owner in `resource.attributes.owner`.

### `cluster:create`

<CallerBadge services="API Server" />

Decides who may create a cluster for an owner. The per-user limit is the Provisioner's, not the policy's.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.attributes.owner\`"
    - "Username of the future owner: the caller, or the user an administrator creates the cluster for. Required."
  - - "\`context.plan\`"
    - "Name of the plan. Required."
`} />

### `cluster:read`, `cluster:kubeconfig`, `cluster:proxy`, `cluster:delete`

<CallerBadge services="API Server, Gateway" />

Decide access to an existing cluster. `resource.attributes.organization` holds the cluster's organization. No context and no obligations.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 200px
  - header: Covers
rows:
  - - "\`cluster:read\`"
    - "Seeing the cluster, its nodes, Ingresses and add-ons."
  - - "\`cluster:kubeconfig\`"
    - "Using the cluster: getting its admin kubeconfig, or sending requests through the [Gateway](/architecture/gateway/#users-clusters), which adds the credential."
  - - "\`cluster:proxy\`"
    - "Opening the cluster's Ingresses in the browser through the API Server."
  - - "\`cluster:delete\`"
    - "Deleting the cluster."
`} />

### `cluster:workspace`

<CallerBadge services="API Server" />

Decides who may create a [workspace in the cluster](/architecture/clusters/workspaces), injected or standalone, and list the cluster's namespaces and workloads for it. Same resource as the actions above, no context. The workspace always belongs to the cluster's owner: the API Server refuses any other owner, whatever the policy allows.

### `cluster:list`

<CallerBadge services="API Server" />

Decides who may list clusters, and narrows the list with obligations. `resource.attributes.owner` is set when the list is for one owner.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "Obligation \`username\`"
    - "Only clusters of this user are listed."
  - - "Obligation \`org\`"
    - "Only clusters in this organization are listed."
  - - "Obligation \`exclude_roles\`"
    - "JSON array of role names. Clusters of users with one of these roles are left out."
`} />

### `clusterplans:list`, `clusterplans:write`

<CallerBadge services="API Server" />

Decide who may list and manage an organization's [cluster plans](/user-guide/administration/infrastructure/plans): its own plans, and the roles it gives the global plans. They are flat actions, like `blueprints:write`, in the Rego package `cluster`. The resource type is `clusterplan`, with no id and no context.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "\`resource.attributes.org\`"
    - "\`clusterplans:write\`: the organization whose plans are created, changed, deleted or given roles. Required."
  - - "Obligation \`org\` (\`clusterplans:list\`)"
    - "Only this organization's plans are listed, together with the global ones. When missing, every organization's."
`} />

Which plans a user may create clusters from isn't a policy decision: the API Server offers a user the plans of their organization whose roles include one of the user's roles, or `*`, and checks it again on `cluster:create`.

### Default policy

- **Users with the role `clusters`** may create clusters for themselves, get their kubeconfig and open their Ingresses in the browser.
- **Owners** may see and delete their clusters, also after the role was taken away.
- **Org-admins** may create, see, delete, get the kubeconfig of and create workspaces in the clusters of their organization's users, whether or not the user has the role; administrators' clusters are off limits to them.
- **Admins** may do everything except open other users' Ingresses: `cluster:proxy` is for the owner only.
- **Workspaces in a cluster** (`cluster:workspace`): the owner with the role `cluster-standalone` or `cluster-inject`, without needing `clusters`; org-admins and admins create them on the owner's behalf, but `workspace:create` still needs the role for the owner.
- **Listing:** users list their own clusters, org-admins those of their organization, admins all.
- **Plans:** admins list and manage the plans of every organization, org-admins those of their own.

## Machine

The **Machine** domain (Rego package `machine`) covers [machines](/architecture/clusters/machines), the hosts an organization brings for its clusters. Every contract has `resource.type` `machine`, the machine id in `resource.id` (empty for `machine:list` and `machine:register`) and its organization in `resource.attributes.org`. No context.

### `machine:register`, `machine:read`, `machine:update`, `machine:delete`, `machine:enrol`

<CallerBadge services="API Server" />

Decide access to one organization's machines. `resource.attributes.org` is required: for `machine:register` the organization the machine will belong to. No obligations.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 200px
  - header: Covers
rows:
  - - "\`machine:register\`"
    - "Registering a machine, which gives its first enrolment token."
  - - "\`machine:read\`"
    - "Seeing the machine, its state and what its agent reports."
  - - "\`machine:update\`"
    - "Changing its description and agent address."
  - - "\`machine:delete\`"
    - "Deleting it, which also releases its agent."
  - - "\`machine:enrol\`"
    - "Giving a machine that isn't enrolled yet a new enrolment token."
`} />

### `machine:list`

<CallerBadge services="API Server" />

Decides who may list machines, and narrows the list with an obligation. The same decision covers the machines' usage on the Machine usage page. `resource.attributes.org` is set when the list is for one organization.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 230px
  - header: Description
rows:
  - - "Obligation \`org\`"
    - "Only machines of this organization are listed."
`} />

### Default policy

- **Org-admins** may register, see, change and delete their organization's machines, give them new enrolment tokens, and list them.
- **Admins** may do all of it for every organization.
- **Other users** have no machine actions: their clusters are placed on their organization's machines without them.

## Example

The workspace-role and privileged-container rules of the default `workspace` policy:

```rego
package workspace

import rego.v1
import data.common

# the owner needs the role for the workspace's location and mode,
# for example local-inject to inject into a workload of the k8shell cluster
deny if {
    input.action == "workspace:provision"
    not common.holds_workspace_role(input.context, input.subject.roles)
    not common.is_admin(input.subject)
}

# no privileged containers, except for admins and org-admins
obligations["patch:/securityContext/privileged"] := false if {
    input.action == "workspace:provision"
    not common.is_admin(input.subject)
    not common.is_org_admin(input.subject)
}
```

### Limit internet access

An obligation on `patch:/network/internet` sets the [internet access](/architecture/workspace/access#internet-access) of new workspaces, whatever their blueprint says. This rule blocks it for everyone who uses the blueprint `agent`:

```rego
obligations["patch:/network/internet"] := "deny" if {
    input.action == "workspace:provision"
    input.resource.attributes.blueprint == "agent"
}
```

The internet access can't be changed on a running workspace that got it this way. A workspace that already exists gets the rule when it is deleted and created again, not when it is stopped and started.

### Keep credentials out of workspaces

An obligation on `patch:/credentials` sets how new workspaces use the user's [stored credentials](/architecture/gateway/workspaces), whatever their blueprint says. This rule keeps them out of every workspace created from a blueprint in a git repository:

```rego
obligations["patch:/credentials"] := "proxy" if {
    input.action == "workspace:provision"
    input.context.source == "git"
}
```

As with the internet access, a workspace that already exists gets the rule when it is deleted and created again.

### Limit an HTTP credential

In the package `http`, this rule lets everyone read from `api.example.com` but not change anything there:

```rego
deny if {
    input.action == "http:request"
    input.resource.attributes.host == "api.example.com"
    not input.resource.attributes.method in {"GET", "HEAD"}
}
```
