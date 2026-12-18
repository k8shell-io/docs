---
sidebar_position: 2
title: Object Model
see_also:
  - label: "Administration Overview"
    href: /user-guide/administration/overview
  - label: "API"
    href: /architecture/api-server/api
---

# Object Model

k8shell manages a small set of objects: who may sign in and what they may do, the templates that workspaces and clusters are built from, and the workspaces, sessions and clusters that users run. This page shows what each object is for and how the objects relate; the details are on the pages each one links to.

![k8shell object model](diagram:drawings/object-model.diagram.yaml)

Each box is an object and links to its page. An arrow reads as a sentence, for example "a user owns a workspace" or "a role grants a blueprint". The outer frame holds what exists once per installation, the inner frame what belongs to one organization. Blueprints, roles and cluster plans can also be global: defined once for the installation and available in every organization.

## Objects

<StandardInlineTable data={`
columns:
  - header: Object
    width: 150px
  - header: Belongs to
    width: 150px
  - header: What it is for
rows:
  - - "**[Organization](/user-guide/administration/organizations)**"
    - "Installation"
    - "The tenant: a team or a company that shares the installation with others. It has its own namespace with a quota, node selectors for its workspaces and environment variables for its users, and holds its own users, roles, blueprints, cluster plans, onboarding rules and machines. Every user belongs to exactly one organization."
  - - "**[Identity provider](/architecture/identity/providers)**"
    - "Installation"
    - "Where users sign in: GitHub, Google, or the local provider for users defined in the chart or created by an administrator. For a user it onboarded, the provider stays the source of the profile."
  - - "**[License](/licensing)**"
    - "Installation"
    - "Raises or removes the free-tier limits, such as users and workspaces per organization. Without a license, the installation runs the free tier."
  - - "**[Announcement](/user-guide/administration/platform/announcements)**"
    - "Installation"
    - "A message shown to users in the Console, such as a maintenance window. It targets organizations and roles, or everyone."
  - - "**[Onboarding rule](/architecture/identity/user-management#onboarding-rules)**"
    - "Organization"
    - "Decides whether a user who signs in for the first time through an identity provider is admitted, waitlisted for an administrator's approval, or rejected, and with which roles and sudo setting."
  - - "**[User](/architecture/identity/user-management)**"
    - "Organization"
    - "A person who works in k8shell over SSH, in the Console or through the API. A user holds roles, owns workspaces and clusters, and keeps their own SSH keys, personal access tokens, git credentials and environment variables."
  - - "**[Role](/architecture/identity/user-management#roles)**"
    - "Installation or organization"
    - "Grants permissions in the authorization policies, and the use of blueprints and cluster plans. \`admin\` and \`org-admin\` are built in; a \`<group>-admin\` role administers the users who hold \`<group>-user\`."
  - - "**[Blueprint](/architecture/overview/blueprint)**"
    - "Installation, organization or repository"
    - "The template a workspace is built from: image, resources, network, storage, apps and more. Global blueprints come from the chart, organization blueprints from the Console, custom ones from a repository's \`.k8shell\` file; a blueprint can build on another one."
  - - "**[Workspace](/architecture/overview/workspace)**"
    - "User"
    - "A user's isolated Linux environment, built from a blueprint: its own pod in the organization's namespace, or a container injected into an existing workload. Its apps, such as VS Code Server, run inside it."
  - - "**[Session](/architecture/session/)**"
    - "User, workspace"
    - "One connection to a workspace, over SSH or in the Console's terminal, with its activity and, when the policy asks for it, its recordings for audit and replay."
  - - "**[Cluster plan](/architecture/provisioner/clusters#plans)**"
    - "Installation or organization"
    - "The size and add-ons of a cluster. Its roles decide who may use it. A new cluster gets a copy of the plan, so changing the plan later doesn't change existing clusters."
  - - "**[Cluster](/architecture/provisioner/clusters)**"
    - "User"
    - "A user's own Kubernetes cluster, built from a plan: a control plane in the organization's namespace and worker nodes on one of its machines. The owner reaches it from their workspaces."
  - - "**[Machine](/architecture/provisioner/clusters#machines)**"
    - "Organization"
    - "A host that an organization brings for its clusters. Its host agent runs the clusters' worker nodes; a machine serves only the clusters of its own organization."
`} />

Besides these objects, k8shell keeps records about them: the provisioning jobs of workspaces, the [audit trail](/architecture/authz/) of authorization decisions, and the threats that [Worktrace](/architecture/worktrace/) detects in workspaces.
