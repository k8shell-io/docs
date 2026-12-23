---
sidebar_position: 7
title: Adding Blueprints
---

# Adding Blueprints

A [blueprint](/architecture/overview/blueprint) describes a workspace: its image, resources, storage, init scripts and optional Podman sidecar. This page adds **global blueprints**, available to every organization, from ConfigMaps. Organization administrators can also create **organization blueprints** in the Console's blueprint editor, and developers can tailor a blueprint with a [`.k8shell` file](/architecture/overview/blueprint#the-k8shell-file) in their repository.

The chart installs the template `base` and, with `provisioner.includeBlueprintSamples` (the default), the sample blueprints `ubuntu`, `alpine` and `docker`.

## Write blueprint files

Put each set of blueprints in a YAML file with a `blueprints` list, for example `blueprints/python.yaml`:

```yaml
blueprints:
  - name: python
    description: Python 3.12 workspace.
    template: base
    image: docker.io/library/python:3.12
    resources:
      cpu: 2
      memory: 4Gi
    storages:
      home:
        enabled: true
        path: !cel "'/home/' + user.username"
        claimSpec:
          accessModes: [ReadWriteOnce]
          resources:
            requests:
              storage: 10Gi
    initScripts:
      - name: tools
        script: |
          pip install --user ipython
```

- `template: base` inherits the chart's base template; a blueprint with `isTemplate: true` can serve as a template for others. See [Inheritance](/architecture/overview/blueprint#inheritance).
- `!cel` values are evaluated when a workspace is provisioned. See [CEL evaluation](/architecture/provisioner/blueprint-manager#cel-evaluation).
- All fields are listed in the [blueprint reference](/architecture/provisioner/blueprint). For images, storage and Podman see [Container Images](/configuration/workspaces/container-images), [Configuring Storage](/configuration/workspaces/configuring-storage) and [Configuring Podman](/configuration/workspaces/configuring-podman).

## Load the blueprints

:::NumberedList
* **Create the ConfigMap.** Create it from the directory in the release namespace. The keys become file names and must end in `.yaml` or `.yml`.
* **Reference it.** Add the ConfigMap to `provisioner.blueprintFilesConfigMaps` and upgrade the release. The ConfigMap must exist first: the Provisioner doesn't start without it.
* **Give access.** Users can provision the blueprints that name one of their roles. `admin` and `org-admin` may use all of them. A global blueprint from the chart names no roles: each organization gives it its roles on the blueprint's **Roles** tab in the Console; see [Roles](/user-guide/administration/workspaces/blueprints#roles). See [Roles](/architecture/identity/user-management#roles).
:::

```bash
kubectl create configmap python-blueprints --from-file=blueprints/ \
  --namespace k8shell-system --dry-run=client -o yaml | kubectl apply -f -
```

```yaml
provisioner:
  blueprintFilesConfigMaps:
    - python-blueprints
```

File names must be unique across all blueprint ConfigMaps, and blueprint names across all files.

## Update blueprints

Run the same `kubectl create ... | kubectl apply -f -` command again. The Provisioner watches its blueprint files and reloads them when Kubernetes updates the mounted ConfigMap, which can take a minute; no restart or Helm upgrade is needed.

The Provisioner validates the whole set at once. If a file has an error, it keeps the previous set and logs the error:

```bash
kubectl logs deploy/provisioner -n k8shell-system
```

Workspaces keep running with the blueprint they were provisioned from; the Console shows which workspaces have an outdated blueprint. See [Revisions](/architecture/provisioner/blueprint-manager#revisions) and [Validation](/architecture/provisioner/blueprint-manager#validation).

## Replace the default blueprints

`provisioner.blueprintsConfigMap` names a ConfigMap that replaces the chart's `base` and sample blueprints. It must define a `base` template if any blueprint extends it. To keep `base` but drop the samples, set `provisioner.includeBlueprintSamples: false`.

All Provisioner values are listed in the [values reference](/configuration/helm-charts/service-values#provisioner).
