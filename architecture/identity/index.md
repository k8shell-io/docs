---
sidebar_label: Identity
title: Identity Service
see_also:
  - label: "Users (Administration)"
    href: /user-guide/administration/users/
  - label: "Onboarding Rules (Administration)"
    href: /user-guide/administration/users/onboarding
  - label: "Access Tokens"
    href: /user-guide/account/access-tokens
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
---

# Identity Service

The Identity service manages k8shell users and organizations. It integrates with identity providers such as GitHub and Google, onboards users through the OAuth web and device flows, and also supports local users with passwords. Once a user is authenticated, Identity issues the tokens used throughout the platform and keeps the credentials their workspaces use.

The diagram below shows a high-level architecture of the Identity service and its integration points.

![Identity architecture](diagram:drawings/identity-architecture.diagram.yaml)

The following list outlines the main responsibilities of the Identity service.

:::NumberedList
* **Onboarding and Sign-in.** The SSH Proxy onboards users through the OAuth device flow when the identity provider supports it (GitHub), and authenticates SSH keys and passwords. The API Server uses the OAuth web flow and passwords for sign-in to the Console. Onboarding rules decide whether a new user is allowed, rejected, or put on a waitlist for an administrator to approve. See [User Management](./user-management.md).
* **User Lookup and Refresh.** Services such as the Provisioner and Authz look up users and their roles. When a stored user record has expired, Identity refreshes the user's profile from the identity provider before returning it.
* **Authorization.** Identity asks the [Authorization service](/architecture/authz) which sign-in methods a user may use, and before issuing personal access tokens. Administrative operations, such as creating users, organizations, roles, and onboarding rules, are authorized by the API Server before they reach Identity. See [Users and Tokens](../authz/domain-user.md).
* **Storage.** Identity stores users, organizations, roles, credentials, and settings in PostgreSQL.
* **Tokens.** Identity [issues](./tokens.md) short-lived JWTs for signed-in users and manages personal access tokens limited by scopes.
* **Identity Providers.** [Identity providers](./providers.md) are plugins with a gRPC interface. They authenticate users with GitHub, Google, or your own provider, and give access to the provider's repositories and credentials.
* **Credentials.** Identity stores the users' [credentials](./credential-helpers.md) for git, container registries, Kubernetes and HTTPS APIs, and gives them to the [Gateway](/architecture/gateway/) or to the credential helpers in workspaces. For Kubernetes, it requests tokens for a service account from the Kubernetes API.
* **Organizations and Roles.** Each user belongs to an organization. Administrators set an organization's quota, node pools, and environment variables, and define roles, which blueprints and cluster plans name to choose who may use them.
* **Local Users, License, and Announcements.** Local users sign in with a password, are locked out after repeated failures, and can reset a forgotten password by email. Identity also stores the [license](/licensing) and enforces its limits, and sends announcements to users, by email too when a mail server is configured.
:::
