---
sidebar_position: 2
title: Creating a Workspace
see_also:
  - label: Blueprint
    href: /architecture/overview/blueprint
  - label: Provisioning Flow
    href: /architecture/provisioner/provisioning-flow
  - label: Workload Injection
    href: /architecture/provisioner/workload-injection
  - label: Standalone Pod
    href: /architecture/provisioner/standalone-pod
  - label: Workspaces in a Cluster
    href: /user-guide/clusters/workspaces
---

# Creating a Workspace

Select **Create** above the workspace list, or the command **Create workspace** in [search](/user-guide/console-tour#search). The page has two tabs, **From blueprint** and **From repository**. **Create** submits the form; **Cancel** leaves without creating anything.

Your roles decide where and how you may create workspaces: in this installation or in [your clusters](#in-one-of-your-clusters), standalone or [injected into a workload](#into-an-existing-workload). Your administrator gives you the roles; see the [default policy](/architecture/authz/domain-workspace#default-policy).

## From blueprint

**Blueprint** lists the blueprints you may use, each with its description; the first one is chosen already. Type part of a name to narrow the list. See [Blueprint](/architecture/overview/blueprint) for the concept.

Each blueprint names the roles whose users may use it, so the list shows the blueprints that name one of your roles, or all users; see [Roles](/architecture/identity/user-management#roles). Templates, blueprints that exist only for other blueprints to build on, are never listed.

Instead of the list, the tab can show:

- *No blueprints available for this user.*: none of your roles gives you a blueprint. Ask your administrator.
- *You are not allowed to create a workspace for this user.*: your roles don't let you create this kind of workspace from blueprints, here or in the chosen cluster.

[Your First Workspace](/user-guide/first-workspace#from-blueprint) shows the list.

## From repository

A workspace from a repository is shaped by the repository's `.k8shell` file: a custom blueprint that names a blueprint to build on and changes some of its settings. See [The .k8shell file](/architecture/overview/blueprint#the-k8shell-file).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 280px
  - header: What to enter
rows:
  - - "**Repository Owner**"
    - "The user or organization that owns the repository. Empty means your own username. The list suggests your account and your organizations."
  - - "**Repository Name**"
    - "Required. The list suggests the owner's repositories, with their descriptions."
  - - "**Reference (branch name, tag, or commit hash)**"
    - "Optional. Without it, the repository's default branch is used."
`} />

The tab is available only if you signed in with an identity provider that supports repositories, such as GitHub. Otherwise it's disabled, and its tooltip says *This user's identity provider does not support creating workspaces from a repository.* By default you also need a role your administrator gives for workspaces from repositories; without it, the fields are disabled. See the [default policy](/architecture/authz/domain-workspace#default-policy).

![The From repository tab](./img/create-repository.light.webp "The From repository tab, disabled for an account without a Git identity provider")

**Git repositories** in the user menu lists the repositories you can reach. Its **Create a workspace from this repository** button opens this tab with the owner and name filled in.

## In one of your clusters

When you have a [cluster](/user-guide/clusters/) that workspaces may run in, the page starts with a **Cluster** field. **local**, chosen at first, is this installation. Choose one of your clusters to create the workspace there instead: standalone, or injected into one of its workloads below. The field's hint says what a standalone workspace goes without in a cluster. See [Workspaces in a Cluster](/user-guide/clusters/workspaces).

## Into an existing workload

If your roles allow it, the page also shows **Inject into an existing workload**. Turn it on to add the workspace to a running Deployment, StatefulSet or DaemonSet instead of creating a pod of its own:

- **Namespace:** the namespace of the workload.
- **Workload:** the workload. A workload with an injected workspace already says *Already has an injected workspace*.

With one of your clusters chosen in **Cluster**, the namespaces and workloads are those of that cluster, and the switch is there if your roles allow injecting in your clusters.

A workload with several replicas gets one workspace per replica; the page warns about it. See [Deployment Models](/architecture/workspace/deployment-models#injection-into-an-existing-workload) and [Workload Injection](/architecture/provisioner/workload-injection).

## After Create

The Console returns to the workspace list with *Workspace creation request submitted.* The new workspace appears within a few seconds and goes through **Starting** and **Pulling image** to **Running**; see [Statuses](/user-guide/workspaces/#statuses). To follow it in detail, open the workspace and select **Show logs**; see [Logs](/user-guide/workspaces/workspace-home/logs).

The workspace's name is your username and a code derived from its blueprint or repository, so each blueprint or repository gives you one workspace; see [Canonical ID](/architecture/overview/user-string#canonical-id). Creating it again:

- **while it's running:** fails with *Workspace hbenes-1ebebb2 already exists and is running*, with your workspace's name. Open it from the list instead.
- **while it's stopped:** provisions it again, with the blueprint as it is now. Changes made on its [Resources, Network and Schedule tabs](/user-guide/workspaces/workspace-home/settings) are lost.

## When Create fails

The Console shows why in a message. The common reasons:

<StandardInlineTable data={`
columns:
  - header: Reason
    width: 220px
  - header: What to do
rows:
  - - "The workspace already exists and is running"
    - "Open the existing workspace."
  - - "The workspace doesn't fit your organization's quota"
    - "The message says by how much. Stop or terminate another workspace, or ask your administrator for a larger quota."
  - - "The installation has reached its limit of workspaces per organization"
    - "Terminate a workspace you no longer need, or ask your administrator."
  - - "The cluster isn't ready, or can't be reached"
    - "Wait until the cluster is **Ready** again; see [Statuses](/user-guide/clusters/#statuses)."
  - - "The blueprint's schedule doesn't allow the workspace now"
    - "Try again when the schedule allows it; see [Schedules](/architecture/provisioner/provisioning-flow#schedules)."
  - - "*Failed to submit workspace creation request.*"
    - "Something else went wrong. Try again, and tell your administrator if it keeps happening."
`} />

A workspace that is created but can't start shows **Warning**, **Failing** or **Error** in the list; the tooltip over its status and its [logs](/user-guide/workspaces/workspace-home/logs) say why.
