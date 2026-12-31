---
sidebar_position: 5
see_also:
  - label: "User Guide Overview"
    href: /user-guide/overview
  - label: "Your First Workspace"
    href: /user-guide/first-workspace
  - label: "Workspace List"
    href: /user-guide/workspaces/
---

# Workspace

A workspace is an isolated Linux environment provisioned for a specific user according to a [blueprint](./blueprint.md). Users access it over SSH, through the browser-based Console, or via the API Server. Inside the workspace, users can write and run code, build containers, interact with Git repositories, and use their preferred development tools — exactly as they would on a local machine.

## Deployment modes

A workspace can be deployed in two ways:

**Standalone pod** — the platform creates a dedicated Kubernetes pod for the workspace, in its organization's namespace. This is the default mode, and it gives the workspace everything the blueprint defines: storage, network policies, the Podman sidecar, GPUs, and optionally its own lightweight virtual machine with Kata Containers.

**Injected into an existing workload** — k8shell adds the workspace to the pods of an already-running Deployment, StatefulSet, or DaemonSet, next to the workload's own containers. This is useful to debug a running service, or to build a new version of it in the workspace and run it in place, without building an image.

For more details, see [Deployment Models](../workspace/deployment-models.md).

## Pod structure

A workspace pod has one main container and an optional container runtime sidecar.

![Workspace pod structure](diagram:drawings/workspace-pod.diagram.yaml)

**Main container** — the environment where user processes run. It starts `k8shelld` as PID 1, which prepares the environment, connects the workspace to the rest of the platform, and manages the user's processes and apps. Before it starts, an init container copies `k8shelld` and its tools into the workspace, so any image can be used.

**Podman sidecar** — an optional sidecar for building images and running containers inside the workspace. Users reach it through a shared socket.

For more details, see [Workspace](../workspace/index.md) and [Podman Sidecar](../workspace/podman-sidecar.md).

## Connectivity

`k8shelld` is the in-workspace counterpart of the SSH Proxy and the API Server: shell sessions, commands, port forwarding, file transfer, the Console's terminal and in-workspace apps all go through its gRPC API. Inside the workspace, the `kbox` CLI uses its local API for workspace information and control, and the requests of git, container and Kubernetes tools get the user's credentials outside the workspace, in the [Gateway](../gateway/), so the workspace never holds them.

For more details, see [Workspace](../workspace/index.md) and [Access](../workspace/access.md).

## Lifecycle

A workspace is provisioned, runs, can be stopped and started again with its storage kept, and is finally deleted. A blueprint can limit when workspaces may run with a schedule, and administrators can change the resources of a running workspace.

For more details, see [Provisioning Flow](../provisioner/provisioning-flow.md).

## Apps

A blueprint can define lightweight in-workspace apps, such as VS Code Server or a language server, which `k8shelld` installs, starts and supervises. The API Server makes them reachable from the Console, without any manual tunnel.

For more details, see [Apps](../workspace/apps.md).

## Storage

A workspace's container filesystem is **ephemeral**: it is lost when the pod is deleted, and suits temporary files and build caches. **Persistent** storage is backed by Kubernetes volumes mounted at paths defined in the blueprint: per workspace, such as the user's home, or shared across the workspaces of an organization.

For more details, see [Storage](../workspace/storage.md).
