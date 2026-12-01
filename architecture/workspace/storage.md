---
sidebar_position: 9
title: Storage
see_also:
  - label: "File Transfer"
    href: /user-guide/workspaces/connecting/files
  - label: "Files and Storage"
    href: /user-guide/workspaces/working/storage
---

# Storage

Workspace storage mounts volumes at paths defined in the blueprint's `storages` section. Persistent volumes keep their data independently of the pod, so it survives stopping and starting the workspace, and doesn't count against the container's ephemeral storage. All storage fields are listed in [Blueprint](/architecture/provisioner/blueprint#storage).

## Storage types

### Local storage

A local storage is provisioned per workspace. Each workspace gets its own PVC, `pvc-<workspace>-<storage>`, created with the workspace's Helm release in its namespace. Stopping the workspace keeps it; deleting the workspace deletes the PVC, and whether the data is kept then depends on the reclaim policy of the storage class.

A typical use is the user's home directory:

```yaml
storages:
  home:
    enabled: true
    type: local
    path: !cel "'/home/' + user.username"
    readonly: false
    claimSpec:
      storageClassName: openebs-zfs   # example: a node-local storage class
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 10Gi
```

The `path` field here uses a CEL expression to compute `/home/<username>` at provisioning time. The example uses `openebs-zfs`, a node-local ZFS provisioner that binds each workspace's PVC to a ZFS dataset on the node where the pod runs.

In an [injected workspace](deployment-models.md#limitations), local storages that use `ReadWriteOnce` or are mounted under `/home/` are not created.

### Shared storage

A shared storage is provisioned once and reused by all workspaces that reference it. Its PVC is named `pvc-<storage>-<id>` (or `pvc-<storage>` without an `id`) and lives in the organization's namespace, so it is shared by workspaces of the same organization only. If the PVC already exists, it is reused as it is; when its size or storage class differs from the blueprint's `claimSpec`, the difference is logged and not applied. With a CEL expression in `id`, one blueprint can give each team its own shared volume. This makes shared storage suitable for team-wide datasets, or anything that should be accessible across multiple workspaces simultaneously.

```yaml
storages:
  shared:
    enabled: true
    id: !cel "metadata.repoOwner"
    type: shared
    path: /opt/shared
    readonly: false
    claimSpec:
      storageClassName: nfs-client   # example: a ReadWriteMany storage class
      accessModes:
        - ReadWriteMany
      resources:
        requests:
          storage: 50Gi
```

`claimSpecAnnotations` adds annotations to the PVC, for storage classes that read their settings from there.

Because the same PVC is mounted by multiple pods concurrently, the storage class must support `ReadWriteMany`. 

### Memory storage

Memory storage provides a tmpfs-backed ramdisk mounted at a specified path. Data in memory storage is stored in RAM and is lost when the pod restarts. This type of storage is ideal for high-speed temporary data, caches, or intermediate build artifacts that don't need to persist across pod lifecycles.

```yaml
storages:
  ramdisk:
    enabled: true
    type: memory
    sizeLimit: 5Gi
    path: "/opt/ramdisk"
```

The `sizeLimit` field controls the maximum size of the tmpfs filesystem. If not specified, the tmpfs will use up to 50% of the node's memory. Setting an explicit limit prevents a single workspace from consuming excessive memory.

Memory storage does not require a PVC or storage class, making it lightweight to provision. However, because it consumes node memory, it should be sized carefully relative to the node's available RAM and the workspace's memory limits.

### EmptyDir storage

EmptyDir storage provides an ephemeral volume that exists for the lifetime of the pod. Unlike memory storage which is backed by RAM, emptyDir is typically backed by the node's local disk (or can optionally be backed by tmpfs). Data is lost when the pod is deleted but persists across container restarts within the same pod.

```yaml
storages:
  scratch:
    enabled: true
    type: emptyDir
    sizeLimit: 10Gi
    path: /opt/scratch
```

The `sizeLimit` field sets a quota on the emptyDir volume. If the volume exceeds this limit, the pod may be evicted. When omitted, the volume can grow to fill the available space on the node's backing storage.

### Volume ownership

`fsOwnerUid` and `fsOwnerGid` set the owner of a volume's root directory. The init container applies them before the workspace starts, for volumes that the user or a sidecar must be able to write to, such as the [Podman graph storage](./podman-sidecar.md#graph-storage).

## Node-local storage

When the storage class provisions volumes on the node where the pod is scheduled — rather than on a remote storage backend — the volume data is physically co-located with the running container. This is typically achieved with a `local` or `hostPath`-backed storage class, or a CSI driver like OpenEBS that can provision ZFS datasets on the node itself.

Node-local storage is useful for high-I/O workloads or when you need a hard cap on local data. See [Podman Sidecar — Graph storage](./podman-sidecar.md#graph-storage) for an example of backing the Podman graph root with a node-local PVC.

## Inspecting storage usage

`kbox info` prints the workspace's resources and usage, including the size and used capacity of each mounted storage, and the usage of its GPUs. This is the quickest way to check how much of an allocated storage a user has consumed.
