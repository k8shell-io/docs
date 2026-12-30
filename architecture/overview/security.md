---
sidebar_position: 6
see_also:
  - label: "Organizations (Administration)"
    href: /user-guide/administration/organizations
  - label: "License (Administration)"
    href: /user-guide/administration/platform/license
---

# Security

Security is a first-class concern in k8shell. The platform is built for environments where multiple teams share the same cluster, and applies zero-trust principles. Security is enforced at multiple layers:

**Application security** — built into k8shell services and configuration:

- [**Authentication**](#authentication) — SSH public keys, single sign-on, and passwords for local users
- [**Tokens and policy enforcement**](#user-authentication-and-authorization--tokens-and-policy-enforcement) — short-lived tokens, OPA policies, audit trail
- [**Web sessions**](#web-sessions) — limited session lifetime in the Console
- [**No credentials stored in workspaces**](#no-credentials-stored-in-workspaces) — credential helpers and SSH agent forwarding
- [**Tenant isolation**](#tenant-isolation--organizations) — a namespace, quota, and node pools per organization
- [**Least-privileged workspace containers**](#least-privileged-workspace-containers) — workspaces run without elevated privileges
- [**Detection of malicious activities**](#detection-of-malicious-activities--worktrace) — eBPF-based threat detection in workspaces
- [**Brute-force protection**](#brute-force-and-bot-protection--ssh-shield) — dynamic IP blocking driven by failed authentication events

**Infrastructure security** — enforced through Kubernetes setup and deployment configuration:

- [**Network policy enforcement via Cilium**](#network-policy-enforcement--cilium) — eBPF-enforced network policies
- [**TLS and cert management**](#transport-security--tls-and-certificate-management) — encrypted transport, automatic certificate rotation
- [**Service-to-service authorization**](#service-to-service-authorization--kubernetes-projected-tokens) — scoped Kubernetes tokens limit inter-service access
- [**Minimal permissions**](#minimal-permissions) — cluster-wide permissions only for the features that need them
- [**Deployment secrets**](#deployment-secrets) — secrets kept in Kubernetes Secrets you manage
- [**Signed images**](#signed-images-and-sboms) — signed release images with SBOM attestations

## Authentication

SSH user authentication is handled via public key cryptography. The key comparison is delegated to an Identity Provider, which holds the user's registered public keys.

Users from an identity provider such as GitHub or Google sign in to the Console with that provider. Local users, defined in k8shell itself, can also sign in with a password, both to the Console and over SSH. After repeated failed attempts (5 by default), the account is locked for a while, and users can reset a forgotten password by email.

## User authentication and authorization — tokens and policy enforcement

The Identity service handles authentication: it issues a short-lived JWT on login carrying the user's identity and role claims, which the services pass along as a bearer token. A workspace doesn't receive the user's JWT: it gets a personal access token limited to what the workspace needs.

Authorization is handled by the Authorization service, which evaluates [OPA](https://www.openpolicyagent.org) Rego policies on every action against four inputs: **subject**, **action**, **resource**, and **context**. This covers identity management, organizations, SSH access, workspaces, sessions, nodes, and the license. Policies return an allow/deny decision together with any **obligations** — settings the calling service must enforce, such as session recording, sudo privileges, or container privileged mode.

Every decision is recorded in an audit trail that administrators can query in the Console.

For details see the [Identity service](../identity/index.md) and [Authorization service](../authz/index.md) documentation.

## Web sessions

A Console session ends after a period of inactivity, and after at most 7 days in any case. The user's token is renewed in the background while the session is active, so it stays short-lived. Users see their active sessions and can sign them out; locking an account ends all its sessions.

## No credentials stored in workspaces

No credentials are written to the workspace filesystem. Instead, k8shell provides credential helpers for the tools that need them — git, Docker, and kubectl retrieve credentials on-demand by calling the API Server, which checks the workspace's token and returns the appropriate credential. Credentials are not cached on disk.

For workspaces that run code you don't fully trust, such as AI agents, the credentials can stay out of the workspace altogether: git, registry and Kubernetes requests go through the API Server, which adds the credential on the way. Programs in the workspace can use the credentials, but not read them or take them away. The blueprint turns it on, and a policy can enforce it. See [Credential proxies](/architecture/identity/credential-helpers#credential-proxies).

The workspace's own token is a personal access token that k8shell creates when the workspace starts and deletes when it stops. It is in the workspace's environment, and its scopes cover what the workspace needs: the user's profile and sessions, and either the user's credentials or only the use of the proxies.

For more details, see [Credential Helpers](/architecture/workspace/access#credential-helpers).

For SSH authentication to external hosts, k8shell supports standard SSH agent forwarding (`ssh -A`). When enabled, signing requests are forwarded back to the agent on the client machine — the private key never leaves the client.

For more details, see [Agent Forwarding](/architecture/ssh-proxy/communication-flows#agent-forwarding).

## Tenant isolation — organizations

Each organization's workspaces run in their own namespace. Administrators can give an organization a quota for CPU, memory, GPUs, and the number of running workspaces, and limit its workspaces to selected node pools. Network policies, selected per blueprint, control which workspaces and services each workspace can reach, and whether it reaches the internet: freely, not at all, or [only the listed domains](/architecture/workspace/access#internet-access).

## Least-privileged workspace containers

Workspace pods run as non-privileged containers by default. No elevated Linux capabilities are granted unless explicitly required — the container security context starts from a minimal capability set, and any additions must be intentionally configured in the blueprint. The default authorization policy also turns privileged mode off for every workspace except those of administrators, whatever the blueprint says. This limits the blast radius if a workspace is compromised: a process running inside cannot trivially escape to the host or affect other pods.

For container build and run support inside workspaces, k8shell uses **Podman** as a sidecar. With the `rootless` profile, Podman runs as the workspace user without privileges, and the sidecar itself is the security boundary, enforced by Kubernetes. Full container isolation needs a privileged sidecar, which is safe only with **Kata Containers**: the whole workspace pod then runs in a lightweight virtual machine, and the privileges end at the VM. See [Podman Sidecar](/architecture/workspace/podman-sidecar#profiles).

## Detection of malicious activities — Worktrace

Worktrace is an optional k8shell service that uses [Tetragon](https://tetragon.io) to observe activity inside workspace pods — system calls, process executions, network connections, and file access patterns — without modifying the workspace image or requiring any in-workspace agent. Tetragon uses eBPF in the kernel.

Worktrace matches this activity against detection rules for known attacks, such as container escapes, credential theft and reverse shells, correlates multi-step attacks, and flags rare behavior. The authorization policies decide which categories of attack are watched on each workspace; detected threats are stored and shown to administrators in the Console, and a matching threat can stop its workspace.

For more details see [Worktrace](../worktrace/index.md).

:::note
Worktrace needs Tetragon installed in the cluster.
:::

## Brute-force and bot protection — SSH Shield

Because TCP/22 is a well-known port, it is routinely targeted by automated scanners and credential-stuffing bots. To address this, the SSH Proxy can be configured to publish failed authentication events — containing the client IP, attempted username, and failure reason — to NATS. The SSH Shield service subscribes to this stream and applies configurable rule-based policies: when an IP address accumulates failures beyond a defined threshold, SSH Shield blocks it at the network layer.

For more details see [IP Address Protection](../ssh-proxy/ip-protection.md) and [SSH Shield](/architecture/ssh-shield).

## Network policy enforcement — Cilium

[Cilium](https://cilium.io) is the preferred CNI for k8shell deployments. It enforces network policy using eBPF directly in the kernel, which brings both performance and security improvements over traditional bridge-based CNI plugins. For example, Cilium bypasses the ARP/bridge layer and makes forwarding decisions based on cryptographic pod identity. Link-layer attacks such as ARP spoofing, in which a pod with `CAP_NET_RAW` poisons ARP caches to intercept traffic, therefore have no effect.

## Transport security — TLS and certificate management

Service-to-service communication inside the cluster uses gRPC over TLS, with certificates provisioned and rotated automatically by [cert-manager](https://cert-manager.io). cert-manager is optional, but recommended for every installation. k8shell works with any cert-manager ClusterIssuer, for example an internal CA, and can use a separate issuer, such as a public ACME issuer, for the web host. Service certificates are short-lived (24 hours by default) and renewed well before they expire. When a new certificate is issued, services reload it and re-establish their gRPC listeners without downtime — there is no manual certificate management and no service restart required.

## Service-to-service authorization — Kubernetes projected tokens

Every k8shell service verifies *who* is calling before processing a request. Each service uses a Kubernetes-projected service account token scoped to the specific target service as its bearer credential. The receiving service validates the token audience, service account name, and namespace before handling the request, ensuring that only authorized services can invoke each API.

## Minimal permissions

k8shell asks for cluster-wide permissions only for the features that need them, such as a namespace per organization or node information. Without those features, it installs with permissions in its own namespaces only, down to a single namespace for a namespace administrator.

## Deployment secrets

The secrets k8shell's deployment needs, such as signing keys, database and registry credentials, and the license, can be given to the Helm chart as values, or as references to Kubernetes Secrets you manage — for example Secrets synchronized from an external secrets manager. The chart never needs the secret values themselves in that case.

## Signed images and SBOMs

Every release image is signed with [Sigstore cosign](https://docs.sigstore.dev/cosign/overview/) and carries an SBOM attestation, and is published on ghcr.io only after it has been tested. See [Releases](/releases) for how to verify them.
