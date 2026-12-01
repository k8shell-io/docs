---
sidebar_position: 8
title: Podman Sidecar
see_also:
  - label: "Containers"
    href: /user-guide/workspaces/working/containers
---

# Podman Sidecar

The Podman sidecar is an optional second container in the workspace pod that runs the Podman engine next to the main workspace container. It lets users pull and build images and run containers, including Compose setups, without any change to the workspace image. The main container reaches the engine through a shared Podman socket; with `createDockerSockSymlink`, tools that expect Docker find it at `/var/run/docker.sock`.

Podman runs in the sidecar under `catatonit` as PID 1, which reaps the zombie processes containers leave behind. The sidecar is only available in [standalone](deployment-models.md#standalone-pod) workspaces, and GPUs can't be assigned to it.

The sidecar is configured in the blueprint under the `podman` key; all fields are listed in [Blueprint](/architecture/provisioner/blueprint#podman). The simplest way is to choose a **profile**:

```yaml
podman:
  enabled: true
  image: quay.io/podman/stable:v5.8.1
  profile: rootless
  resources:
    cpu: 2
    memory: 2Gi
  createDockerSockSymlink: true
```

## Profiles

A profile fills in the security context, the Podman configuration files and the location of Podman's storage for one way of running Podman. Values the blueprint sets itself win, except the security context settings the profile needs.

<StandardInlineTable data={`
columns:
  - header: Profile
    width: 120px
  - header: How Podman runs
  - header: Isolation of containers
    width: 260px
rows:
  - - "\`rootless\`"
    - "As the workspace user, without privileges. Storage in \`/home/podman\`."
    - "Containers share the sidecar's namespaces: the pod's network and the sidecar's processes. Safe for the node."
  - - "\`privileged\`"
    - "As root, in a privileged container. Storage in \`/var/lib/containers/storage\`."
    - "Full namespace isolation per container, but the sidecar has full access to the node. See the warning below."
  - - "\`kata\`"
    - "As root, privileged, inside a Kata Containers VM. Storage in a disk image."
    - "Full namespace isolation per container, and the privileges end at the VM. Supports nested containers and clusters such as kind."
`} />

Without a profile, the blueprint sets the security context and configuration files itself, as the examples below show.

:::warning
The `privileged` profile, and any privileged sidecar without Kata, can be used to escape the container and gain root access to the node. Use it only when full isolation is required, and restrict it to specific users or roles with the [authorization policy](/architecture/authz/domain-workspace#workspace). Prefer `kata` where the cluster supports it.
:::

### Rootless namespaces

With the `rootless` profile, or the equivalent security context, containers started by Podman don't get their own full set of namespaces:

- **Network** — containers share the network namespace of the main workspace container. They can reach and be reached by processes in the main container directly on localhost, without any port publishing.
- **PID** — containers share the PID namespace of the Podman sidecar. They are not isolated from each other or from the Podman process.
- **Resource limits** — all containers are subject to the CPU and memory limits of the sidecar. There is no per-container resource accounting beyond what Podman can enforce within those bounds.

## Kata Containers

With the blueprint's `runtimeClassName` set to a [Kata Containers](https://katacontainers.io/) runtime class, the whole workspace pod runs as one lightweight VM, and `privileged` applies only inside the guest. The `kata` profile needs it, and prepares Podman for the VM:

- **Socket** in memory (`socketMedium: Memory`).
- **Page cache** of the VM dropped regularly (`cacheTrimSeconds`, every 300 seconds by default, `0` turns it off), so memory goes back to the node.
- **Storage** in an ext4 disk image on the `graphdb` volume (`storageImage`): an image file on a filesystem volume (`mode: file`, the default, sized to 90% of the volume) or a raw block volume (`mode: block`). An init container creates it; its image must provide `mkfs.ext4` and `blkid`.

```yaml
runtimeClassName: kata-qemu
podman:
  enabled: true
  profile: kata
  storages:
    graphdb:
      enabled: true
      claimSpec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 20Gi
```

Operating notes:

- The cluster must have Kata Containers installed and the runtime class defined; its name differs per cluster.
- GPUs can't be used with Kata.
- The VM is sized at start, from the limits of the containers plus a small overhead, and isn't resized afterwards: containers and nested clusters must fit into the workspace's resources.
- Guest memory is backed by the node's `/dev/shm`, so the VMs on a node must fit into it. Keep the memory [overcommit](/architecture/provisioner/blueprint#resources) ratio low.

## Graph storage

Podman keeps images and container data in its graph root, by default on the sidecar's ephemeral filesystem. That is unbounded and counts against the sidecar's ephemeral storage, so for any serious use back it with a volume named `graphdb` in `podman.storages`. With a profile, its path and owner are filled in; without one, set them yourself, with `fsOwnerUid` and `fsOwnerGid` matching the user Podman runs as. The init container then sets the owner of the volume before the sidecar starts.

**Rootless example** (without a profile):

```yaml
storages:
  graphdb:
    enabled: true
    path: "/home/podman/.local/share/containers"
    fsOwnerUid: 1000
    fsOwnerGid: 1000
    claimSpec:
      storageClassName: openebs-zfs   # example: a node-local storage class
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 5Gi
```

**Privileged example** (without a profile):

```yaml
storages:
  graphdb:
    enabled: true
    path: "/var/lib/containers/storage"
    fsOwnerUid: 0
    fsOwnerGid: 0
    claimSpec:
      storageClassName: openebs-zfs   # example: a node-local storage class
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 5Gi
```

A node-local storage class is recommended here: image layer writes are I/O-intensive and benefit from local disk, and `ReadWriteOnce` is enough because the volume is used by a single pod. See [Storage](./storage.md).

## Other settings

- `startupScript` runs as root in the sidecar before Podman starts.
- `initContainers` run before the sidecar starts, with the sidecar's storages they list, for example to prepare an image cache.
- `parentStorages` (default `true`) also mounts the main container's storage volumes into the sidecar, at the same paths.
- Overcommit of the workspace's [resources](/architecture/provisioner/blueprint#resources) applies to the sidecar too.
