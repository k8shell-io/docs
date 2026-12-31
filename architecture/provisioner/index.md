---
sidebar_label: Provisioner
title: Provisioner Service
see_also:
  - label: "Node usage (Administration)"
    href: /user-guide/administration/monitoring/usage
---

# Provisioner Service

The Provisioner manages the full lifecycle of a workspace in Kubernetes: it assembles the workspace's configuration from its blueprint, checks that the workspace is allowed and fits, creates its resources, and stops, starts and removes it. It also creates and keeps users' own Kubernetes clusters and the machines they run on, described in their own section: [Clusters](/architecture/clusters/).

The diagram below shows a high-level architecture with the Provisioner as the core component.

![Provisioner architecture](diagram:drawings/provisioner-architecture.diagram.yaml)

The following list outlines the main interactions of the Provisioner.

:::NumberedList
* **Requests.** The SSH Proxy and the API Server ask the Provisioner to find, provision, start, stop and delete workspaces, and to change the resources, network and schedule of a running workspace.
* **Blueprint assembly.** The [blueprint manager](blueprint-manager.md) resolves the [workspace blueprint](blueprint.md) and merges its [inheritance](blueprint-manager.md#inheritance-resolution) chain into one configuration. Blueprints come from files and, for blueprints of an organization, from PostgreSQL, which also holds the license state.
* **Users and git blueprints.** The Provisioner looks up the user in Identity and, for a workspace defined by a k8shell file in a git repository, fetches that file through the user's identity provider.
* **Authorization.** The Provisioner asks the Authorization service before provisioning and applies the blueprint patches it returns as obligations. See [Workspaces](../authz/domain-workspace.md) in the Authorization service.
* **Provisioning.** Before creating anything, the Provisioner checks the license's limit of workspaces per organization and the organization's quota, with a dry run against the Kubernetes API. It then either creates a [standalone pod](standalone-pod.md) in the organization's namespace, which it creates on demand, or [injects the workspace](workload-injection.md) into an existing workload. A workspace can also be created in a user's own cluster, standalone or injected; see [Workspaces in Clusters](/architecture/clusters/workspaces). Workspaces run on the nodes the organization's node selectors allow; GPU requests add the matching resources and node placement.
* **Job tracking.** The Provisioner follows the workspace's startup and publishes the progress to NATS, where callers [track the provisioning job](provisioning-flow.md#job-tracking) until the workspace is ready or fails.
:::

Stopping a workspace deletes its pod and keeps its volumes; starting it again creates a new pod. Deleting a workspace removes all its resources; for an injected workspace this is an [eject](workload-injection.md#eject), which reverses the changes to the workload. When a blueprint sets a schedule, the Provisioner warns the user before the workspace expires, then stops it, and finally deletes it.
