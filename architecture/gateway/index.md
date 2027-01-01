---
sidebar_label: Gateway
title: Credential Gateway
see_also:
  - label: "Credentials"
    href: /architecture/identity/credentials
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
---

# Credential Gateway

The Gateway lets a workspace use its user's stored credentials without ever getting them. The workspace's requests to git servers, container registries, the Kubernetes API and other HTTPS APIs go through it, and it adds the credential on the way out. Programs in the workspace, an AI agent for example, can use the credentials but not read them or take them away.

The diagram below shows what a request goes through.

![Gateway architecture](diagram:drawings/gateway-architecture.diagram.yaml)

:::NumberedList
* **Request.** A program in the workspace connects to the service, and the connection ends at the Gateway. [Workspaces and the Gateway](workspaces.md) describes the ways it gets there.
* **Workspace.** The Gateway asks the Provisioner which workspace has the pod address the request comes from. Only running workspaces of the user are accepted, so neither a copied token nor another pod can use the credentials. A workspace [in a user's cluster](workspaces.md#workspaces-in-users-clusters) is recognized by a token of its pod instead.
* **Policy.** The [authorization policies](/architecture/authz/domain-workspace#git) decide on the repository, image, namespace or URL. The user must also have an active credential that covers it.
* **Credential.** Identity returns the credential. A Kubernetes credential is a short-lived token. The Gateway keeps a credential in memory for up to a minute and stores nothing.
* **Service.** The Gateway sends the request on and streams the answer back. It logs the user, the workspace, the target and the result, never the credential.
:::

A credential that is removed, deactivated or changed stops being used within a minute. When a user's account is locked, their workspaces' requests are refused at once.

## Git

Requests of git over HTTPS, for the repositories a git credential covers. Only git's own protocol is forwarded, so the credential can't be used for the git server's API. The policy sees `git:fetch` or `git:push` with the repository.

Git LFS works the same way: downloads need `git:fetch`, uploads and file locks `git:push`. An LFS server tells the client where to transfer each file, and its answer can hold a signed address or the credential itself. So the Gateway gives the workspace links to itself instead and carries the files:

- **One transfer each.** A link works for one file of one repository, in the workspace that asked for it, for 24 hours.
- **Checked every time.** Each transfer needs the permission and the credential again.
- **Storage.** LFS servers can keep files on another host. One at an internal address must be allowed with `gateway.git.allowedCIDRs`, like the git server.
- **Public repositories.** When the server refuses the credential for a download, the Gateway tries once without it.

## Container registries

Pulls and pushes for the registries, or the paths in them, that a registry credential covers. The Gateway gets the registry's own access token with the stored credential and follows redirects to the registry's storage itself, so neither the token nor a signed download address reaches the workspace. The policy sees `registry:pull` or `registry:push` with the image repository.

## Kubernetes

Requests to the API of the cluster k8shell runs in. The Gateway sends each one with a short-lived token of the service account named in the user's credential for that namespace, and the RBAC of the service account decides what it may do. `exec`, `port-forward`, `logs -f` and `--watch` work too. The policy sees `kubernetes:proxy` with the namespace.

## Users' clusters

Requests to the API of the user's own [clusters](/architecture/clusters/). No stored credential is needed: the Gateway gets the cluster's admin kubeconfig from the Provisioner and uses it itself. Only the cluster's owner can use this. The policy sees `cluster:kubeconfig` with the cluster.

## HTTPS APIs

An HTTP credential is for any HTTPS API. It covers an address and everything below it, for example `https://api.example.com/v1`. The Gateway adds it in one of three ways:

- **Bearer token**: the header `Authorization: Bearer <secret>`.
- **Username and password**: HTTP Basic authentication.
- **Custom header**: a header with the name you choose, for example `X-Api-Key`.

It replaces that one header, whatever the program put there, and leaves the rest of the request as the program sent it. So a program that insists on a token can be given [a placeholder](/user-guide/workspaces/working/git-and-credentials#programs-that-insist-on-a-token). Cookies are removed from the answer, because a session started with the credential would work without it. When several credentials cover a request, the one with the longest path is used; git and registry credentials come first.

Paths are compared in one normalized form. A path with empty, `.` or `..` segments, in any encoding, never gets a credential, since servers read such paths differently. The policy sees `http:request` with the host, the path and the method; see [HTTP](/architecture/authz/domain-workspace#http).

HTTP credentials need the redirect with Cilium, see [Workspaces and the Gateway](workspaces.md#with-cilium). Without it the Console doesn't offer them.

## Internal services

Users write the addresses of their credentials themselves, so the Gateway connects only to public addresses, checked after the name is resolved. Internal git servers, registries and APIs must be allowed with [`gateway.*.allowedCIDRs`](/configuration/helm-charts/service-values#gateway).
