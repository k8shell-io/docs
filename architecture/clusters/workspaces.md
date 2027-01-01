---
sidebar_position: 2
title: Workspaces in Clusters
see_also:
  - label: Workspaces in a Cluster (User Guide)
    href: /user-guide/clusters/workspaces
  - label: Configuring Clusters
    href: /configuration/clusters/workspaces
  - label: Clusters
    href: /architecture/clusters/
---

# Workspaces in Clusters

A workspace can run in a user's own [cluster](/architecture/clusters/) instead of in the k8shell cluster: [injected](/architecture/provisioner/workload-injection) into one of the cluster's workloads, or [standalone](/architecture/provisioner/standalone-pod) as a pod of its own. The Provisioner creates and manages it as any other workspace, through the cluster's API server instead of the k8shell cluster's. It belongs to the cluster's owner, and the SSH Proxy and the API Server reach it through a port-forward. How to turn it on is in [Workspaces in clusters](/configuration/clusters/workspaces).

![Workspaces in clusters](diagram:drawings/cluster-workspaces.diagram.yaml)

:::NumberedList
* **Create.** The API Server checks `cluster:workspace` on the cluster and that the workspace's owner is the cluster's owner, then `workspace:create` with the cluster in its context. The Provisioner checks `workspace:provision` the same way and creates the workspace with the cluster's admin client: it patches the workload, or installs the workspace chart as a Helm release.
* **Access.** To connect, the SSH Proxy or the API Server asks the Provisioner for access to the workspace's pod. The Provisioner answers with a short-lived token of a service account in the pod's namespace that may only port-forward.
* **Port-forward.** With that token, the caller opens a port-forward to `k8shelld`'s port 2822 through the cluster's API server, over WebSocket, or SPDY when the API server doesn't offer it.
* **Workspace.** The control plane reaches the pod on its worker through the cluster's konnectivity tunnel. From there on, SSH, terminals, files and apps work as for a workspace in the k8shell cluster.
:::

A port-forward costs more than a direct connection: in a test, opening a connection took about 0.35 s longer, downloads ran at about 70 MiB/s against 80 MiB/s, and uploads and file copies at about 40 MiB/s against 75 MiB/s.

## Injected

Injection works as described in [Workload Injection](/architecture/provisioner/workload-injection), in the cluster's namespaces instead of `provisioner.injectNamespaces`: all of them except `kube-*` and `projectsveltos`, the add-on installer's. The default policy needs the owner's role `cluster-inject` for it, and `cluster-standalone` for a standalone workspace; `local-inject` and `local-standalone` count only in the k8shell cluster. See the [default policy](/architecture/authz/domain-workspace#default-policy).

Only the volumes that live inside the pod, `emptyDir` and `memory`, are kept: local and shared storage are left out, as are GPUs, each with a warning. See [Blueprint settings by model](/architecture/workspace/deployment-models#blueprint-settings-by-model).

Hot reload with devrun needs the service container's command in the workload's spec. The Provisioner doesn't read an image's command from a registry for a cluster, because the cluster's images may name any address; without a command, the workspace is injected without devrun and the progress shows a warning.

An injected workspace in a cluster is named after its pod followed by the cluster's ID, `<pod>-<cluster id>`, so its name can't be that of a workspace in the k8shell cluster or another cluster. The SSH user string names it with `pod=`; see [User String](/architecture/overview/user-string).

## Standalone

A standalone workspace is a Helm release of the workspace chart in the cluster's namespace `k8shell-workspaces`, with its release Secrets there too. The Provisioner adapts the blueprint first and reports a warning for each setting it leaves out:

<StandardInlineTable data={`
columns:
  - header: Setting
    width: 220px
  - header: In a cluster
rows:
  - - "Runtime class, Podman sidecar, GPUs"
    - "Left out: the cluster's nodes have no such runtime or devices."
  - - "Shared storage, existing claims"
    - "Left out: they live in the k8shell cluster."
  - - "Local volumes"
    - "Created in the cluster's default storage class."
  - - "Network policies, web proxy"
    - "Left out: the cluster's network is the owner's. Network changes are refused."
`} />

It can be stopped, which deletes its pod and keeps the release and its volumes, started, resized and scheduled. It counts against the license's limit of workspaces, but not against its organization's quota, which is a limit of a namespace in the k8shell cluster.

## What the Provisioner puts into the cluster

- **The workspace's certificate.** cert-manager issues it in the k8shell cluster, in the organization's namespace, owned by the cluster's `TenantControlPlane`, so it goes with the cluster. The Provisioner copies its Secret into the workspace's namespace in the cluster; the workload's pods or the release mount the copy.
- **The image pull secret,** so that the workers pull the workspace's images from the installation's registry.
- **The workspace user's UID and GID 50000.** The cluster's nodes are Sysbox containers, which map only IDs 0 to 65535.
- **A token for the [Gateway](/architecture/gateway/workspaces#workspaces-in-users-clusters),** mounted into the workspace's container, which proves which pod it is.

`k8shelld` in the cluster reaches the API Server and the Gateway at `workspaces.apiServerURL`, the installation's address as the workers see it, not at their in-cluster names. The user's stored credentials stay outside the cluster. See [Workspaces in clusters](/configuration/clusters/workspaces).

## Finding workspaces

The Provisioner keeps a watch per cluster: one on the pods of workspaces in it, injected or standalone, and one on the release Secrets in `k8shell-workspaces`, for stopped workspaces. A cluster is watched only while it has workspaces, that is certificate Secrets in the k8shell cluster that name it, or while it was used in the last 15 minutes, so that an installation with many clusters doesn't watch them all.

The owner administers the cluster and can create any pod in it. So the Provisioner takes a pod or a release for a workspace only when it is the owner's, in the owner's organization, names this cluster, and has the name its user string gives; anything else, for example a pod copying a workspace's labels, is ignored.

Each watched cluster's API server is probed every sync. A cluster that isn't ready, or that failed two probes in a row, is marked unavailable: its workspaces stay in the lists with the status `Unknown` and a message that names the cluster and why, instead of disappearing.

## Upkeep

Every 10 minutes, the Provisioner replica that reconciles the clusters, the holder of their Lease, goes over the certificates of workspaces in clusters:

- **Renewed certificates.** When cert-manager has renewed a certificate, its copy in the cluster is updated, and `k8shelld` serves the new one.
- **Leftovers.** When a workspace's pod and release have been gone for 30 minutes, for example because the owner deleted the workload or the namespace, the Provisioner deletes its certificate and Secrets on both sides and revokes the workspace's API token. Volumes stay, as for an ejected workspace.
- **Deleted clusters.** The certificates go with the `TenantControlPlane`; the Provisioner revokes the tokens of their workspaces.

## Metadata

Besides the [metadata of an injected workspace](/architecture/provisioner/workload-injection#metadata) and the canonical ID, the Provisioner marks these objects of a workspace in a cluster:

<StandardInlineTable data={`
columns:
  - header: Label or annotation
    width: 280px
  - header: On
  - header: Description
rows:
  - - "\`k8shell.io/workspace-cluster\`"
    - "The certificate and its Secret in the k8shell cluster"
    - "The cluster's ID."
  - - "\`k8shell.io/username\`"
    - "The same, and the objects of an injected workspace in the cluster"
    - "The owner, so that a leftover's API token can be revoked."
  - - "\`k8shell.io/copy-namespace\` (annotation)"
    - "The certificate's Secret"
    - "The namespace in the cluster that holds its copy."
`} />
