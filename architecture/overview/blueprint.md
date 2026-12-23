---
sidebar_position: 3
see_also:
  - label: "User Guide Overview"
    href: /user-guide/overview
  - label: "Your First Workspace"
    href: /user-guide/first-workspace
  - label: "Creating a Workspace"
    href: /user-guide/workspaces/create
  - label: "Files and Storage"
    href: /user-guide/workspaces/working/storage
---

# Blueprint

A blueprint is the configuration template from which workspaces are provisioned. It describes everything the [Provisioner](../provisioner/index.md) needs to create a workspace: the container image, compute resources, network policy, storage, environment variables, init scripts, apps, and an optional Podman sidecar.

When a user creates a workspace — over SSH, the Console, or the API — the Provisioner resolves the blueprint, renders it into the values of the workspace's Helm release, and creates the workspace pod in Kubernetes. The blueprint is the single authoritative description of what a workspace looks like.

![Blueprint inheritance and provisioning](diagram:drawings/blueprint.diagram.yaml)

## Where blueprints come from

**Global blueprints** are installed with the k8shell Helm chart and are available to every organization.

**Organization blueprints** are created by administrators in the Console's blueprint editor and are available to one organization only.

**Custom blueprints** are defined by developers in their repositories, in a file called `.k8shell`. A custom blueprint names a blueprint to build on and overrides some of its settings, so teams can tailor their workspace without admin access to the platform.

A blueprint marked `isTemplate: true` is a **template**: it isn't offered to users directly and exists only to be built on. Templates factor out common configuration, so other blueprints stay focused on their specific differences.

An organization blueprint names the **roles** whose users may create workspaces from it. A global blueprint names none: each organization gives it its own roles. Administrators and organization administrators may use every blueprint they see. See [Roles](/user-guide/administration/workspaces/blueprints#roles).

## Inheritance

A blueprint builds on another one by naming it in its `template` field, so blueprints form chains: common configuration is defined once, and each blueprint adds only its differences. To provision a workspace, the Provisioner merges the chain, and the repository's custom blueprint on top, into one configuration. Each merged blueprint has a revision, so the Console can show when a workspace's blueprint has changed since it was created.

## The `.k8shell` file

A `.k8shell` file sits at the root of a repository and contains a single `blueprint` section. It is authored by developers and committed to version control alongside the code. When k8shell provisions a workspace from that repository, it reads this file and merges the custom blueprint on top of the blueprint it names.

A minimal `.k8shell` looks like this:

```yaml
blueprint:
  template: base
  resources:
    cpu: "4"
    memory: 4Gi
```

Besides `template`, a custom blueprint can set a subset of the fields, such as the image, environment variables, resources, storage, init scripts and apps. Security-sensitive settings stay with the platform blueprints.

For the fields, the merge rules and how blueprints are stored and validated, see [Blueprint](../provisioner/blueprint.md) and [Blueprint Manager](../provisioner/blueprint-manager.md) in the Provisioner service.
