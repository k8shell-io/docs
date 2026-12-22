---
sidebar_position: 3
title: Workspaces in a Cluster
see_also:
  - label: Creating a Workspace
    href: /user-guide/workspaces/create
  - label: Workspaces in Clusters (architecture)
    href: /architecture/clusters/workspaces
  - label: Deployment Models
    href: /architecture/workspace/deployment-models
---

# Workspaces in a Cluster

A workspace can run in one of your clusters instead of in k8shell itself. There are two ways:

- **Standalone**: a pod of its own in the cluster, created from a blueprint or a repository, like any other workspace.
- **Injected** into one of the cluster's workloads, a Deployment, StatefulSet or DaemonSet, next to the service you work on: you see its processes and reach its ports on `localhost`. See [Injection into an existing workload](/architecture/workspace/deployment-models#injection-into-an-existing-workload).

You work in it as in any other workspace: the terminal, SSH, VS Code, files and apps all work. It belongs to you, the cluster's owner, and appears in your workspace list with the cluster's name in the **Cluster** column.

Workspaces in clusters are an option of your installation: without it, the Create page has no **Cluster** field and clusters have no **Workspaces** tab. When it's on, you can create them in your clusters that are **Ready** or **Degraded**, if your roles allow it: by default `cluster-standalone` for standalone workspaces and `cluster-inject` for injected ones. The role `clusters` isn't needed for them.

## Creating one

From the cluster's page:

:::NumberedList
* **Open the Workspaces tab.** Select your cluster under **Clusters**, then the **Workspaces** tab. It lists the workspaces in the cluster.
* **Select Create.** The [Create page](/user-guide/workspaces/create) opens with the cluster chosen in its **Cluster** field.
* **Choose what to run.** Pick a blueprint, or a repository on the **From repository** tab.
* **Optionally, a workload.** Turn on **Inject into an existing workload** and pick the namespace and the workload in the cluster. Without it, the workspace is standalone.
:::

The **Cluster** field is also on the Create page itself, when you have a cluster to offer: **local** is this installation, the others are your clusters. The field's hint says what a standalone workspace in a cluster goes without.

![The Workspaces tab of a cluster](./img/cluster-workspaces.light.webp "A cluster's Workspaces tab")

### Which workloads

All the cluster's namespaces are offered, except its system namespaces (`kube-*`) and the add-on installer's. A workload holds one injected workspace at a time; the list says which ones already have one. A workload with several replicas gets a workspace in each pod.

## Names

<StandardInlineTable data={`
columns:
  - header: Workspace
    width: 160px
  - header: Its name
rows:
  - - "Standalone"
    - "Your username and a code, as for any workspace: \`hbenes-1ebebb2\`."
  - - "Injected"
    - "The pod's name followed by the cluster's ID: \`shop-7d8b576f55-c92xj-tc-3f9a1c2b7e\`. So it can't clash with a workspace in k8shell, or in another cluster, whose pod has the same name."
`} />

The Console's connection details give you the SSH user to connect with. See [Connecting](/user-guide/workspaces/connecting/).

## What's different in a cluster

A standalone workspace in a cluster is created from the blueprint without the settings a cluster can't give it, and the provisioning log shows a warning for each:

- no Podman sidecar, GPUs or runtime class;
- no shared storage or existing volume claims of the blueprint; its own volumes use the cluster's default storage class;
- no network policies and no web proxy: the cluster's network is yours.

An injected workspace has the [limits of every injected workspace](/architecture/provisioner/workload-injection#limitations). In a cluster it also goes without GPUs and keeps only the volumes that live inside its pod (`emptyDir` and `memory`). Running a new build of the service with [devrun](/architecture/provisioner/workload-injection#hot-reload-with-devrun) needs the container's command in the workload's spec: in a cluster, k8shell doesn't look it up in the image.

Which blueprint settings each kind of workspace gets is in [Blueprint settings by model](/architecture/workspace/deployment-models#blueprint-settings-by-model).

<StandardInlineTable data={`
columns:
  - header: Topic
    width: 160px
  - header: In a cluster
rows:
  - - "**Stop and start**"
    - "A standalone workspace can be stopped and started; its volumes stay in the cluster. An injected one ends when you eject it."
  - - "**Settings**"
    - "Resources and schedule can be changed while a standalone workspace runs. Network settings can't."
  - - "**Quota**"
    - "Workspaces in clusters don't count against your organization's quota, only against your installation's workspace limit. The cluster's own size is what limits them."
  - - "**Speed**"
    - "Connections go through the cluster's API server: opening one takes a little longer, and uploads and file copies are slower than to a workspace in k8shell."
`} />

## Status

The workspace shows its state from the cluster, as in [Statuses](/user-guide/workspaces/#statuses). When the cluster isn't ready or can't be reached, its workspaces stay in the list with the status **Unknown**, and the tooltip says why, for example *Cluster lab can't be reached*. They come back by themselves when the cluster does.

## Removing one

- **Terminate** a standalone workspace to delete it with its volumes, or **Eject** an injected one; the workload rolls out clean pods.
- If you delete the workload yourself, or the cluster, k8shell removes what the workspace left behind in k8shell, such as its certificate and its access token, within half an hour.
- Deleting the cluster deletes its workspaces with it.
