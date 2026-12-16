---
sidebar_position: 1
title: Deployment Models
see_also:
  - label: "Workspace Home"
    href: /user-guide/workspaces/workspace-home/
  - label: "Node usage (Administration)"
    href: /user-guide/administration/monitoring/usage
---

# Deployment Models

A workspace can run in two different configurations, each offering different runtime capabilities to the user. This page describes what each model gives the user; how the Provisioner creates them is described in [Standalone Pod](/architecture/provisioner/standalone-pod) and [Workload Injection](/architecture/provisioner/workload-injection).

## Standalone pod

In the standalone model the workspace runs as a dedicated Kubernetes pod created entirely from the blueprint, in its organization's namespace. It has every capability the blueprint defines: persistent storage, network policies, the web proxy, the Podman sidecar, GPUs, and the complete security context. With a Kata Containers runtime class it even runs in its own lightweight virtual machine. The workspace is isolated from other workloads at the pod boundary, or at the VM boundary with Kata.

A standalone workspace can be stopped and started again, keeping its storage, and can have a run schedule.

## Injection into an existing workload

In the injection model the workspace container runs inside a pod owned by an existing workload — a Deployment, StatefulSet, or DaemonSet. The workspace shares the pod's network and PID namespaces with the workload's own containers, enabling direct interaction with running services.

### Shared namespaces

The workspace container shares both the **network namespace** and the **PID namespace** with all other containers in the pod.

The shared network namespace means the workspace sees the same network interfaces and loopback as the workload containers. The user can reach any port exposed by those containers directly over `localhost`, and SSH port forwarding and in-workspace apps operate against the pod's local network.

The shared PID namespace exposes the full process tree of all containers in the pod to the workspace. Every process running in the workload is visible and accessible from the workspace shell.

### Debugging

The combination of shared network and PID namespaces makes injection workspaces well suited for live debugging of running services — without modifying the application container image or restarting the workload. From the workspace the user can:

- attach a debugger such as `gdb` or `dlv` directly to a running process in another container;
- inspect `/proc/<pid>/` entries (open file descriptors, memory maps, environment, etc.);
- inspect a container's root filesystem via `/proc/<pid>/root/`;
- send signals to workload processes;
- connect to any port the workload exposes over `localhost`.

:::info
Attaching a debugger to a process in another container requires the `SYS_PTRACE` Linux capability in the workspace container. This is not granted by default and must be explicitly enabled in the blueprint's security context configuration.
:::

### Hot reload

Users can also change the service and try the change without rebuilding its image or restarting the pod: they build the service in the workspace and run the new build in place of the image's binary with `devrun reload`. The workload's image stays unchanged, and ejecting the workspace returns the workload to it. See [Hot reload with devrun](/architecture/provisioner/workload-injection#hot-reload-with-devrun).

### Workload scaling and multiple instances

Because the workspace container is part of the workload's pod template, it scales with the workload. When a Deployment is scaled to multiple replicas, each replica runs an independent workspace instance. The SSH Proxy routes each connection to a specific pod — users connected to different replicas are in completely separate environments.

This means there is no single canonical workspace associated with an injection target: the number of live workspace instances equals the number of running replicas at any given time.

### Limitations

Because the workspace lives in a pod it doesn't own, an injected workspace has no persistent home or other ReadWriteOnce storage, no Podman sidecar, no network policies or web proxy of its own, and no runtime class of its own. It can't be stopped, started or scheduled; it ends when it is ejected. See [Limitations](/architecture/provisioner/workload-injection#limitations) for the reasons.
