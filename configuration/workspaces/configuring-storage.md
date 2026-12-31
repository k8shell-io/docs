---
sidebar_position: 5
title: Configuring Storage
---

# Configuring Storage

Workspace storage is defined in the blueprint's `storages` section. Persistent storage uses PersistentVolumeClaims of the storage classes in your cluster; k8shell doesn't install storage itself. The storage types, `local`, `shared`, `memory` and `emptyDir`, are described in [Storage](/architecture/workspace/storage), and all fields in the [blueprint reference](/architecture/provisioner/blueprint#storage).

Without `storageClassName` in `claimSpec`, a PVC uses the cluster's default StorageClass.

## Home directory on node-local storage

A `local` storage gives each workspace its own PVC, a good fit for home directories. [OpenEBS](https://openebs.io) with the ZFS driver provisions it on the node where the workspace runs, with snapshots and compression:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: openebs-zfs
provisioner: zfs.csi.openebs.io
parameters:
  poolname: zfs-pool
  fstype: zfs
  compression: "on"
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
```

`WaitForFirstConsumer` creates the volume on the node the workspace pod is scheduled to. In the blueprint:

```yaml
storages:
  home:
    enabled: true
    type: local
    path: !cel "'/home/' + user.username"
    claimSpec:
      storageClassName: openebs-zfs
      accessModes: [ReadWriteOnce]
      resources:
        requests:
          storage: 20Gi
```

`ReadWriteOnce` is enough: the PVC belongs to one workspace pod. Stopping the workspace keeps the PVC; deleting the workspace deletes it, and `reclaimPolicy: Retain` keeps the volume's data after that.

## Shared storage on NFS

A `shared` storage is one PVC mounted by many workspaces of an organization, so its storage class must support `ReadWriteMany`. The [NFS CSI driver](https://github.com/kubernetes-csi/csi-driver-nfs) provides such a class:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: nfs-workspaces
provisioner: nfs.csi.k8s.io
parameters:
  server: nfs.example.com
  share: /exports/workspaces
reclaimPolicy: Retain
volumeBindingMode: Immediate
mountOptions:
  - nfsvers=4.1
```

In the blueprint:

```yaml
storages:
  team:
    enabled: true
    type: shared
    id: datasets
    existingClaim: unused   # required for shared storage in this release, not used
    path: /opt/shared
    claimSpec:
      storageClassName: nfs-workspaces
      accessModes: [ReadWriteMany]
      resources:
        requests:
          storage: 50Gi
```

The Provisioner creates the PVC the first time a workspace needs it and reuses it afterwards; later changes to its size or class aren't applied. `id` decides which workspaces share the PVC. A CEL expression gives groups of workspaces their own, for example `id: !cel "metadata.repoOwner"` for git workspaces of the same repository owner. See [Shared storage](/architecture/workspace/storage#shared-storage).

## Check the PVCs

Workspaces of an organization run in the namespace `<target namespace>-<organization>` by default. With the two storages above and user `john`'s workspace `john-3qqewe`, in the `default` organization:

```
$ kubectl get pvc -n k8shell-workspaces-default
NAME                   STATUS   CAPACITY   ACCESS MODES   STORAGECLASS
pvc-john-3qqewe-home   Bound    20Gi       RWO            openebs-zfs
pvc-team-datasets      Bound    50Gi       RWX            nfs-workspaces
```

- `pvc-<workspace>-<storage>` is a local PVC.
- `pvc-<storage>-<id>` is a shared PVC, used by every workspace whose blueprint gives the same `id`.

Inside a workspace, `kbox info` shows the size and usage of each storage.

## File ownership

To give the root directory of a volume a specific owner, for example for a sidecar that runs as another user, set `fsOwnerUid` and `fsOwnerGid`, see [Volume ownership](/architecture/workspace/storage#volume-ownership).

On NFS, files keep the UID and GID of the user who wrote them. Make sure the NFS server doesn't squash them, or that its squashing matches your users' IDs.

## Ephemeral storage

`memory` (a RAM disk) and `emptyDir` storages need no storage class and are lost when the pod is deleted. Set `sizeLimit` to cap them, see [Memory storage](/architecture/workspace/storage#memory-storage) and [EmptyDir storage](/architecture/workspace/storage#emptydir-storage).
