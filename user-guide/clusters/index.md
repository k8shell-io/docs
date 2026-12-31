---
sidebar_position: 1
title: Clusters
see_also:
  - label: kbox cluster
    href: /cli/kbox-cli/clusters
  - label: Clusters (architecture)
    href: /architecture/clusters/
---

# Clusters

A cluster is a Kubernetes cluster of your own, for your workloads, tests and experiments. You are its administrator (`cluster-admin`): you can install anything, change anything and break anything, without touching anyone else's work. It's reachable from your workspaces only, not from the internet.

Clusters are an optional feature. When your installation has them, **Clusters** appears in the sidebar, below **Workspaces**.

## Who can have one

<StandardInlineTable data={`
columns:
  - header: You
    width: 220px
  - header: What you can do
rows:
  - - "Hold the role \`clusters\`"
    - "Create clusters for yourself, up to the limit of your installation (one cluster per user by default), and use them. Your organization administrator can also create one for you."
  - - "Don't hold the role"
    - "See and delete clusters that are yours, for example one an administrator created for you, or yours after the role was taken away. Using them, with their kubeconfig or their apps in the browser, needs the role."
`} />

Workspaces in your clusters need roles of their own; see [Workspaces in a Cluster](/user-guide/clusters/workspaces). Your administrator decides who gets the roles, which plans exist, and which of them you may use. See [Clusters](/user-guide/administration/infrastructure/clusters) in the administration part.

## Plans

A cluster is created from a **plan**, which fixes its size for the cluster's whole life:

- the number of nodes (workers);
- the CPU cores, memory and disk of each node;
- the Kubernetes version;
- the **add-ons** installed into the new cluster, for example a storage class, an ingress controller and `kubectl top`.

You see the plans of your organization that one of your roles may use. The Console shows each plan's size, for example "2 × 2 vCPU, 4 GiB memory, 10 GiB disk". `kbox cluster plans` lists them in a workspace.

## Creating a cluster

:::NumberedList
* **Open Clusters.** Select **Clusters** in the sidebar, then **Create**.
* **Name it.** Lowercase letters, digits and dashes, at most 40 characters. The name is yours; the cluster also gets an ID such as `tc-3f9a1c2b7e`.
* **Pick a plan** and select **Create**.
:::

The cluster is **Provisioning** for a few minutes while its control plane starts and its nodes join. It becomes **Ready** when its nodes, pod network, kube-proxy and DNS run. Its add-ons may still be installing then; the **Add-ons** tab shows their state.

From a workspace, one command does the same and also points `kubectl` at the new cluster:

```bash
kbox cluster create lab --plan small --use
```

See [kbox cluster](/cli/kbox-cli/clusters).

## The cluster's page

Select a cluster in the list to open its page. It has these tabs.

![A cluster's page](./img/cluster-home.light.webp "A cluster's Home tab")

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 140px
  - header: What it shows
rows:
  - - "**Home**"
    - "The [usage tiles](#usage), then the cluster's name, owner, plan, Kubernetes version and machine. **Connection details** has the API server's address and, on your own cluster, the \`kbox cluster use\` command that switches \`kubectl\` to it in your workspace."
  - - "**Workspaces**"
    - "The workspaces in the cluster, and **Create** for a new one there, when your installation runs workspaces in clusters. See [Workspaces in a Cluster](/user-guide/clusters/workspaces)."
  - - "**Nodes**"
    - "Each node with its state, whether Kubernetes reports it ready, its internal IP, pod CIDR, kubelet version and when it joined. A node that has problems lists them."
  - - "**Access**"
    - "How to reach your apps: each address the cluster's Ingresses serve, its paths and the Ingress behind it, with a link to open it in the browser and the command to reach it from your workspaces. See [Using a Cluster](/user-guide/clusters/using#apps-in-the-cluster)."
  - - "**Add-ons**"
    - "The add-ons of the plan, each with its components, chart versions and state."
`} />

### Usage

The tiles at the top of the **Home** tab show the last 12 hours of the cluster's nodes, added up. Each tile shows the latest value; hover over the chart for earlier values, and over the info icon for what the tile measures.

<StandardInlineTable data={`
columns:
  - header: Tile
    width: 140px
  - header: What it shows
rows:
  - - "**CPU**"
    - "Cores in use on all nodes, as a share of the cores the plan gives them."
  - - "**Memory**"
    - "Memory in use on all nodes, as a share of the memory the plan gives them."
  - - "**Disk**"
    - "Disk in use on the nodes' volumes, as a share of the disk the plan gives them."
  - - "**Network**"
    - "Traffic received and sent by the nodes, in bytes per second. Traffic between two nodes counts as both."
`} />

The machine the nodes run on keeps one point a minute for a day. A new cluster shows *Collecting data…* for its first minutes. When the machine's host agent doesn't answer, or is too old to keep this history, the tiles say *No usage history*.

## Statuses

<StandardInlineTable data={`
columns:
  - header: Status
    width: 140px
  - header: Meaning
rows:
  - - "**Provisioning**"
    - "The cluster is being created. The message says what it's waiting for."
  - - "**Ready**"
    - "The nodes are ready, and so are the cluster's pod network, kube-proxy and DNS."
  - - "**Degraded**"
    - "The cluster was ready, and something isn't any more: a node, or one of the system pods. k8shell repairs nodes by itself, see [When a node fails](/user-guide/clusters/using#when-a-node-fails); the message says what's wrong."
  - - "**Deleting**"
    - "The cluster is being removed."
  - - "**Failed**"
    - "The cluster can't be created or repaired. Delete it and create a new one."
`} />

A cluster can turn **Degraded** because of something you did in it, for example when you remove the pod network or DNS. Put it back, or delete the cluster and start over.

## Deleting a cluster

Select the cluster's **Delete** button, or select clusters in the list and **Delete clusters**. The cluster is deleted with everything in it: its nodes, workloads and data. This can't be undone. If its machine doesn't answer, the cluster stays **Deleting** for up to 10 minutes in case the machine comes back; then it's deleted without its nodes, which are removed once the machine is back.

From a workspace: `kbox cluster delete lab`. It also removes the cluster's `kubectl` context.

## Limits

- A cluster's size and Kubernetes version come from its plan and can't be changed. To get a bigger cluster, create a new one from another plan.
- A node's CPU cores and memory are its own, but its disk speed is limited, so that one cluster can't slow down the others.
- The cluster isn't reachable from the internet, and neither are its apps. You reach them from your workspaces, and from your browser through k8shell; see [Using a Cluster](/user-guide/clusters/using).
- Keep anything you can't lose in a git repository or in your workspace, not only in the cluster. See [When a node fails](/user-guide/clusters/using#when-a-node-fails).
