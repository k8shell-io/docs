---
sidebar_position: 2
title: Policy Domains
see_also:
  - label: "Overview (Administration)"
    href: /user-guide/administration/overview
  - label: "Decisions (Administration)"
    href: /user-guide/administration/monitoring/decisions
---

# Policy Domains

Policies are organized into **domains**. Each domain is a Rego package that covers one area of the platform and defines the **contracts** for it: the actions a caller can ask about, the resource and context it sends, and the obligations the policy may return. A request names its package and its action, for example package `ssh` and action `ssh:exec`.

<StandardInlineTable data={`
columns:
  - header: Domain
    width: 150px
  - header: Actions
  - header: Asked by
    width: 150px
rows:
  - - "[User](/architecture/authz/domain-user)"
    - "Sign-in methods (\`user:auth\`), user accounts (\`user:create\`, \`user:delete\`, \`user:exists\`, \`user:list\`, \`user:read\`, \`user:write\`), and personal access tokens (\`token:create\`, \`token:read\`, \`token:write\`, \`token:delete\`)."
    - "API Server, Identity, SSH Proxy"
  - - "[Workspace](/architecture/authz/domain-workspace#workspace)"
    - "Workspace lifecycle (\`workspace:provision\`, \`create\`, \`list\`, \`read\`, \`update\`, \`delete\`, \`start:force\`), connections (\`workspace:connect\`), files (\`workspace:files\`), commands run through the API (\`workspace:exec\`), and apps (\`workspace:app\`)."
    - "API Server, Provisioner"
  - - "[Session](/architecture/authz/domain-ssh#sessions)"
    - "Which sessions are recorded (\`session:record\`), listing sessions (\`session:list\`), and reading or overriding recordings (\`session:recording:read\`, \`session:recording:override\`)."
    - "SSH Proxy, API Server"
  - - "[SSH](/architecture/authz/domain-ssh#ssh)"
    - "Each SSH channel and request type: \`ssh:shell\`, \`ssh:exec\`, \`ssh:sftp\`, \`ssh:direct-tcpip\`, \`ssh:direct-streamlocal\`, \`ssh:agent-forward\`."
    - "SSH Proxy"
  - - "[Organization](/architecture/authz/domain-admin#organization)"
    - "\`org:list\`, \`org:read\`, \`org:create\`, \`org:update\`, \`org:delete\`, environment variables (\`org:envvar:read\`, \`org:envvar:write\`), node selectors (\`org:node:write\`), and quota (\`org:quota:write\`)."
    - "API Server"
  - - "[Role](/architecture/authz/domain-admin#role)"
    - "\`role:list\`, \`role:create\`, \`role:update\`, \`role:delete\`."
    - "API Server"
  - - "[Onboarding rule](/architecture/authz/domain-admin#onboarding-rule)"
    - "\`onboardrule:list\`, \`onboardrule:create\`, \`onboardrule:update\`, \`onboardrule:delete\`."
    - "API Server"
  - - "[Blueprint](/architecture/authz/domain-workspace#blueprint)"
    - "\`blueprints:read\`, \`blueprints:write\`."
    - "API Server"
  - - "[Git](/architecture/authz/domain-workspace#git)"
    - "Using git with stored credentials: \`git:fetch\`, \`git:push\`."
    - "Gateway, API Server"
  - - "[Registry](/architecture/authz/domain-workspace#registry)"
    - "Using registries with stored credentials: \`registry:pull\`, \`registry:push\`."
    - "Gateway"
  - - "[Kubernetes](/architecture/authz/domain-workspace#kubernetes)"
    - "Using the Kubernetes API with stored credentials: \`kubernetes:proxy\`."
    - "Gateway"
  - - "[HTTP](/architecture/authz/domain-workspace#http)"
    - "Using HTTPS APIs with stored credentials: \`http:request\`."
    - "Gateway"
  - - "[Node](/architecture/authz/domain-admin#license-audit-announcement-node)"
    - "Node capacity and usage: \`node:usage:read\`."
    - "API Server"
  - - "[License](/architecture/authz/domain-admin#license-audit-announcement-node)"
    - "Uploading or removing the license: \`license:write\`."
    - "API Server"
  - - "[Audit](/architecture/authz/domain-admin#license-audit-announcement-node)"
    - "Querying the audit trail: \`audit:list\`."
    - "API Server"
  - - "[Announcement](/architecture/authz/domain-admin#license-audit-announcement-node)"
    - "Publishing announcements: \`announcement:write\`."
    - "API Server"
  - - "[Cluster](/architecture/authz/domain-workspace#cluster)"
    - "Clusters: \`cluster:create\`, \`list\`, \`read\`, \`kubeconfig\`, \`proxy\`, \`delete\`. Cluster plans: \`clusterplans:list\`, \`clusterplans:write\`."
    - "API Server"
  - - "[Machine](/architecture/authz/domain-workspace#machine)"
    - "The hosts organizations bring for their clusters: \`machine:register\`, \`read\`, \`update\`, \`delete\`, \`enrol\`, \`list\`."
    - "API Server"
  - - "[Threat](/architecture/authz/domain-workspace#threat)"
    - "Threat detection in workspaces by [Worktrace](/architecture/worktrace/): \`threat:detect\`, \`threat:list\`, \`threat:detection:override\`."
    - "Provisioner, API Server"
`} />

The Helm chart ships a default policy for every domain. To change them, copy the chart's `files/policies/` directory, edit it, and point `authz.policiesConfigMap` at a ConfigMap with your files; it must hold the complete set.

## Input structure

Every request is evaluated against an `input` document with the same top-level shape:

- **`input.subject`**: the user making the request, see [Subject claims](#subject-claims). Services fill it in from the verified JWT; it never comes from unverified caller input.
- **`input.action`**: the action being evaluated, for example `ssh:exec` or `workspace:create`.
- **`input.resource`**: the object acted on, with a `type` (for example `user`, `workspace`, `org`), an `id`, and contract-specific `attributes`, such as `input.resource.attributes.owner`.
- **`input.context`**: details of the request that are not part of the resource, such as the SSH channel type, the sign-in surface, or the provisioning mode. The fields depend on the contract.

## Policy output

A policy package sets these values:

<StandardInlineTable data={`
columns:
  - header: Value
    width: 160px
  - header: Description
rows:
  - - "\`allow\`"
    - "Must be \`true\` for the request to be allowed."
  - - "\`deny\`"
    - "When \`true\`, refuses the request even if \`allow\` is \`true\`."
  - - "\`reason\`"
    - "Optional explanation, returned to the caller and recorded in the audit trail."
  - - "\`obligations\`"
    - "Key-value strings the caller must apply when the request is allowed, for example which sessions to record or which blueprint patches to apply. The keys depend on the contract."
`} />

List actions, such as `workspace:list` and `session:list`, use obligations to narrow the result instead of refusing it: `username`, `org` and `roles` limit the list to the user's own items, their organization, or the members of the groups they administer.

:::info
k8shell uses **attribute-based access control (ABAC)**. The engine has no built-in mapping from roles to permissions: policies decide using any attributes of the subject, resource and context. The default policies use these roles:

- **`admin`**: full access to the whole platform.
- **`org-admin`**: administers every user and workspace in their own organization.
- **`<group>-admin`**: administers the users who hold the matching `<group>-user` role in their organization.
- **`local-standalone`**, **`local-inject`**: may create standalone workspaces, or inject workspaces into existing workloads, in the k8shell cluster.
- **`cluster-standalone`**, **`cluster-inject`**: the same in their own clusters.
- **`clusters`**: may create clusters of their own and use them.
- **`git-workspace`**: may browse the repositories of their identity provider and create workspaces from git.
- **`record-<type>`** (`record-shell`, `record-exec`, `record-tcpip`, `record-sftp`): the user's sessions of that type are recorded.
- **`session-recorder`**: may read their own recordings and override the recording of their own workspaces.
- **`detect-<category>`** (`detect-all` for every category): Worktrace watches the user's workspaces for that category of threat.

Which of these roles exist from the start, and which you create, is in [Roles](/configuration/basic-configuration/adding-users#roles).
:::

## Subject claims

The subject comes from the JWT issued by the [Identity service](../identity/tokens.md) and is the same in every contract. For requests with a personal access token, the API Server exchanges the token for the user's JWT first.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`input.subject.username\`"
    - "The user's username (\`sub\` claim)."
  - - "\`input.subject.roles\`"
    - "The user's roles."
  - - "\`input.subject.org\`"
    - "The organization the user belongs to."
  - - "\`input.subject.email\`"
    - "The user's email address."
  - - "\`input.subject.name\`"
    - "The user's full name."
  - - "\`input.subject.uid\`, \`input.subject.gid\`"
    - "The user's Linux user and primary group IDs."
  - - "\`input.subject.source\`"
    - "The identity provider that owns the user record."
  - - "\`input.subject.shell\`"
    - "The user's login shell."
  - - "\`input.subject.sudo\`"
    - "Whether the user has sudo in workspaces."
`} />

Policies can also look up the current record of any user with the `enrich.user(username)` function, for example `enrich.user(input.resource.attributes.owner).sudo`.
