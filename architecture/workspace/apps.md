---
sidebar_position: 7
title: App Manager
see_also:
  - label: "Applications"
    href: /user-guide/workspaces/workspace-home/applications
  - label: "VS Code"
    href: /user-guide/workspaces/connecting/vscode
---

# App Manager

The app manager is a component of `k8shelld` that installs, starts, and supervises long-running processes inside the workspace. Its primary purpose is to provide pre-configured services that users can connect to from the Console — without any manual setup.

## Apps vs. containers

Apps are not containers. They are processes that run directly inside the main workspace container, managed by `k8shelld`. This is a deliberate choice: apps need to be reachable by the API Server's reverse proxy, which forwards browser traffic to in-workspace processes over the existing `k8shelld` gRPC channel. 

The distinction matters in practice:

<StandardInlineTable data={`
columns:
  - header: "Feature"
    width: 200px
  - header: Apps
  - header: "Containers (Podman)"
rows:
  - - "**Runtime**"
    - "Process in main container"
    - "Container in Podman sidecar"
  - - "**Managed by**"
    - "\`k8shelld\` app manager"
    - "User, via Podman CLI"
  - - "**Console access**"
    - "Built-in via API Server reverse proxy"
    - "Manual setup required"
  - - "**Lifecycle**"
    - "Starts at workspace boot, supervised"
    - "User/Podman-controlled"
  - - "**Typical use**"
    - "VS Code Server, language servers"
    - "Build environments, service dependencies"
`} />

## Configuration

Apps are defined in the blueprint. Most workspaces define a single app, but multiple apps are supported. The entire app manager can be disabled with `enableApps: false`, in which case no apps are started and no install scripts are run regardless of individual app configuration.

```yaml
apps:
  vscode:
    enabled: true
    listen: 8080
    installAsRoot: true
    binary: "/usr/bin/code-server"
    versionCmd: ["/usr/bin/code-server", "--version"]
    versionRegex: "^([0-9]+\\.[0-9]+\\.[0-9]+)"
    install: |
      curl -fsSL https://code-server.dev/install.sh | sh
    start: ["/usr/bin/code-server", "--auth=none", "--bind-addr=127.0.0.1:8080", "."]
    autoStart: true
    restartPolicy: always
    protocol: "http"
```

All app fields are listed in [Blueprint](/architecture/provisioner/blueprint#apps).

## Lifecycle

For each enabled app, the app manager:

1. **Installs** the app when it is needed and its `binary` is absent, by running the `install` script, as root with `installAsRoot`. The install script is a fallback: the preferred approach is to bake the app binary into the workspace image.
2. **Starts** the process with the `start` command: automatically after all init scripts have finished when `autoStart` is `true`, otherwise when a user starts it from the Console or with `kbox apps start`.
3. **Supervises** the process and restarts it when it exits, according to `restartPolicy`: `always`, `on-failure` (only after a failed exit), or `never` (the default). Restarts back off from 1 second up to `maxRestartBackoff`, 5 minutes by default.

Users can also install, start, stop and read the logs of apps from the Console or with `kbox apps`; the [authorization policy](/architecture/authz/domain-workspace#workspaceconnect-workspacefiles-workspaceapp) decides who may.

The app binds to `127.0.0.1` (loopback only). The API Server reverse proxy forwards Console traffic to the app over the `k8shelld` gRPC channel — no port needs to be exposed outside the pod. `protocol` tells the proxy how to talk to it: `http`, `https`, `ws` or `wss`, or `tcp` or `udp` for apps that are not web applications.

:::tip
When an app is installed at workspace startup via the `install` script, it writes to the container's ephemeral storage. In environments where workspaces are short-lived or frequently reprovisioned, this means the install runs on every new workspace. Baking the binary into the image avoids this overhead and keeps startup time predictable.
:::
