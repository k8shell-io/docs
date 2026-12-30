---
sidebar_label: API Server
title: API Server
see_also:
  - label: "Signing In"
    href: /user-guide/sign-in
  - label: "Sign-ins and Devices"
    href: /user-guide/account/sign-ins
  - label: "Access Tokens"
    href: /user-guide/account/access-tokens
  - label: "Applications"
    href: /user-guide/workspaces/workspace-home/applications
---

# API Server

The API Server is the REST API gateway of k8shell. It is the single entry point for the browser-based Console, the k8shell CLI, and any automation, and the way workspaces reach the platform. Requests are authenticated, authorized, and routed to the services behind it over gRPC.

The diagram below shows the API Server and its integration points.

![API Server architecture](diagram:drawings/api-server-architecture.diagram.yaml)

The following list outlines the main interactions of the API Server.

:::NumberedList
* **Console.** The Console, the k8shell web application, uses the API for everything it shows and does. Its terminal and file manager connect over WebSockets.
* **CLI and API clients.** The k8shell CLI and automation use the same [REST API](api.md), with a personal access token. See [Authentication](authentication.md).
* **Sign-in and accounts.** The API Server signs users in through Identity, with an identity provider or a password. It also passes on the administration of users, organizations, roles, onboarding rules, the license and announcements to Identity.
* **Web logins.** Each signed-in browser's session is kept in NATS, so users can see and sign out their logins on other devices.
* **Authorization.** Every request is checked against the policies in the [Authorization service](/architecture/authz/). For the Console, the API Server also asks which actions a user may take, so the Console shows only what the user can do.
* **Workspaces.** The API Server asks the Provisioner to list, provision, start, stop, change and delete workspaces, and serves the blueprint catalog, node usage and organizations' quotas from it.
* **Sessions.** It lists and searches sessions and their recordings in the Session service, and records the sessions of the Console's web terminal.
* **Workspace access.** It connects to a workspace's `k8shelld` for the Console's terminal and file manager and for file transfers, and acts as a reverse proxy for apps and ports published through the web proxy. See [Access](access.md).
* **Calls from workspaces.** Tools in a workspace call the API Server for the user's credentials and last sessions.
* **Credential proxies.** git, Podman and Kubernetes clients in a workspace can reach their services through the API Server, which adds the user's credential on the way, so the workspace holds only a personal access token that can use the credentials but not read them.
:::
