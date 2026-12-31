---
sidebar_position: 1
see_also:
  - label: "User Guide Overview"
    href: /user-guide/overview
---

# Overview

K8shell provides developer access to Kubernetes-based workspaces via SSH, a browser-based console, or the REST API. Each workspace runs as an isolated pod, giving users a Linux environment to code, build, and debug with their preferred tools.

The platform is composed of independent microservices communicating over gRPC, REST, and NATS — each with a well-defined responsibility.

The objects these services manage, such as organizations, users, blueprints, workspaces and clusters, and how they relate are described in [Object Model](./object-model.md).

The following figure shows the k8shell components.

![k8shell components](diagram:drawings/k8shell-architecture.diagram.yaml)

The color of a box marks its category; a dashed box is an optional component, off by default.

## Clients

* **SSH Client** – Any SSH-compatible client: the `ssh` CLI, VS Code Remote, IntelliJ, or similar.
* **Browser** – Web browser for accessing the k8shell Console.
* **k8shell CLI** – Command-line tool for operating and managing the k8shell platform.

## Access

* **[SSH Proxy](../ssh-proxy/)** – SSH entry point: authenticates users via Identity, applies SSH policies, and forwards SSH to the workspace's k8shelld gRPC interface. Exposes an HTTP health endpoint for load balancers and probes.
* **[API Server](../api-server/)** – REST API (OpenAPI) for the Console, the CLI, and automation. Routes requests to the core services.
* **[Console](/user-guide/console-tour)** – Web UI for workspaces and sessions, and for administering organizations, users, blueprints, node usage, and the license.
* **[Gateway](../gateway/)** – Adds the user's credentials to the workspaces' requests to git servers, registries, the Kubernetes API and other HTTPS APIs, so the workspaces never get them.

## Core Platform Services

* **[Identity](../identity/)** – Manages users, organizations, roles, and onboarding. Authenticates users through identity providers and local passwords, issues JWTs and personal access tokens, and stores the license.
* **[Authz](../authz/)** – Applies OPA policies for every service: SSH, workspaces, sessions, organizations, nodes, and the license. Keeps an audit trail of its decisions.
* **[Session](../session/)** – Tracks active sessions, and records sessions for audit and replay.
* **[Provisioner](../provisioner/)** – Creates and manages workspace pods from blueprints: a namespace with a quota for each organization, GPUs, node pools, and injection into existing workloads with hot reload.
* **[k8shelld](../workspace/)** – In-workspace daemon exposing gRPC services for shell, PTY, port forwarding, and SFTP. Provides the `kbox` CLI and workspace metrics, including GPU usage.

## Identity Providers

* **GitHub** – Sign-in with GitHub accounts, and access to GitHub repositories through a GitHub App.
* **Google** – Sign-in with Google accounts, optionally limited to allowed domains.

## Security

* **[SSH Shield](../ssh-shield/)** – Evaluates SSH authentication failures and requests IP address blocks at the firewall level.
* **[nfgate](../ssh-shield/nfgate)** – Blocks IP addresses on request using Linux nftables.
* **[Worktrace](../worktrace/)** – Optional. Detects attacks in workspaces from their kernel activity, captured with eBPF by Tetragon, and stores the threats it finds.

## Infrastructure

* **PostgreSQL** – Persistent store for the k8shell services. Installed by the chart, or an existing database.
* **NATS** – Async messaging backbone for event propagation across services. Installed by the chart, or an existing server.
* **cert-manager** – Optional. Issues the TLS certificates for the services and workspaces.
* **[Cilium](./security.md#network-policy-enforcement--cilium)** – Optional, recommended. The cluster's network plugin: applies the network policies of workspaces, including internet access limited to listed domains, and [redirects](../gateway/workspaces.md#with-cilium) their connections to the Gateway.
* **[Kamaji](../clusters/)** – Optional. Runs the control planes of user clusters as pods in the k8shell cluster.
* **[Sveltos](../clusters/)** – Optional. Installs the add-ons of user clusters.
