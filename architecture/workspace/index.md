---
title: Workspace
see_also:
  - label: "Workspace Home"
    href: /user-guide/workspaces/workspace-home/
---

# Workspace

At the core of every workspace is `k8shelld`, which runs as **PID 1** in the main workspace container. It prepares the environment, serves the SSH and Console connections over gRPC, runs the user's processes and apps, and gives in-workspace tools a local API.

A workspace runs either as a **standalone pod** or **injected into an existing workload**, see [Deployment Models](deployment-models.md). `k8shelld` behaves the same in both; the differences are in how the workspace is provisioned and what is available.

The diagram below shows a high-level architecture with `k8shelld` as the core component.

![Workspace architecture](diagram:drawings/workspace-architecture.diagram.yaml)

The following list outlines the main interactions of `k8shelld`.

:::NumberedList
* **Init.** Before the main container starts, an init container copies `k8shelld`, the `kbox` CLI and an SFTP server into the workspace, so the workspace image needs no changes. `k8shelld` then sets up the user from the profile the Provisioner wrote, runs init scripts and starts apps. See [Init and Bootstrap](init-bootstrap.md).
* **SSH channels.** Users connect over SSH through the SSH Proxy, which turns shell sessions, commands, port forwarding, SFTP and SSH agent forwarding into gRPC calls to `k8shelld`.
* **Web access.** In the Console, the API Server uses the same gRPC interface for the web terminal and file manager, and reaches in-workspace apps and the web proxy.
* **User processes.** `k8shelld` starts shells and commands as the workspace user, keeps sessions that users detach from, and cleans up orphaned processes. See [Process Management](process-management.md).
* **kbox CLI.** Tools inside the workspace, above all `kbox`, use `k8shelld`'s local REST API over a Unix socket that is reachable only from inside the pod. `kbox info` shows the workspace's resources and usage, GPUs included.
* **Credentials.** `k8shelld` configures the git, Docker and Kubernetes credential helpers, which get the user's credentials through the API Server when needed, so no long-lived credentials are stored in the workspace. With `credentials: proxy`, the requests of these tools go through the API Server instead and the workspace never gets the credentials. See [Credential Helpers](/architecture/identity/credential-helpers).
* **Apps.** Apps defined in the blueprint, such as VS Code Server, are installed, started and supervised by `k8shelld`'s app manager. See [Apps](apps.md).
:::

An optional [Podman sidecar](podman-sidecar.md) lets users build images and run containers, and [storage](storage.md) volumes keep the user's files across restarts. In an injected workspace, users can also [hot-reload](/architecture/provisioner/workload-injection#hot-reload-with-devrun) the service the workspace runs next to.
