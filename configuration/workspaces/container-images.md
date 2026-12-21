---
sidebar_position: 4
title: Container Images
---

# Container Images

A blueprint's `image` can be any OCI image. The workspace runs in that image, so the tools users find are the ones installed in it. k8shell's own tools (`k8shelld`, `kbox`, the SFTP server) are copied into the workspace when it starts, see [Init phase](/architecture/workspace/init-bootstrap#init-phase).

## Image requirements

When the workspace starts, `k8shelld` creates the user in the image. For that and for a usable workspace, the image needs:

- **`useradd`** (shadow-utils, as in Debian, Ubuntu or RHEL images) or **`adduser`** (BusyBox, as in Alpine images).
- **`/bin/sh`**. Users get `/bin/bash` as their login shell when the image has it, `/bin/sh` otherwise.
- **`sudo`**, for users with sudo.
- **`git`**, for the git credential helper; it is configured only when `git` is installed.
- **A Docker or Podman client**, for workspaces with the [Podman sidecar](/configuration/workspaces/configuring-podman).

The workspace user's UID must not belong to another user of the image.

## Build a custom image

Start from a distribution image and add the tools your users need:

```dockerfile
FROM docker.io/library/ubuntu:24.04

RUN apt-get update && apt-get install -y --no-install-recommends \
      bash sudo git curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
```

The `ubuntu` image has a built-in user with UID 1000, so give k8shell users other UIDs, or remove that user in the image. Push the image to a registry the cluster can pull from and set it in the blueprint:

```yaml
blueprints:
  - name: dev
    template: base
    image: registry.example.com/workspaces/dev:1.0
```

## Default registry

Images without a registry host are pulled from `provisioner.defaultRegistry.host`:

```yaml
provisioner:
  defaultRegistry:
    host: registry.example.com
```

```yaml
blueprints:
  - name: dev
    template: base
    image: workspaces/dev:1.0   # pulled as registry.example.com/workspaces/dev:1.0
```

An image whose first path segment contains a `.` or a `:`, such as `docker.io/library/ubuntu:24.04`, is used as it is. The default registry applies to the workspace image, the `k8shelld` image and the Podman init containers, not to the Podman sidecar's image. Without a default registry, images without a host come from Docker Hub.

## Private registry

When workspace images need credentials, configure one private registry:

```yaml
provisioner:
  privateRegistry:
    enabled: true
    host:
      value: registry.example.com
    username:
      value: k8shell-pull
    password:
      secretName: k8shell-registry
      secretKey: password
```

The Provisioner creates the pull secret `regcred` in each organization's workspace namespace, and workspace pods use it for all their images. Each field takes a value or a reference to a Secret you manage, see [Secret fields](/configuration/helm-charts#secret-fields). All Provisioner values are listed in the [values reference](/configuration/helm-charts/service-values#provisioner).

`provisioner.privateRegistry` is for the images of workspace pods. For images users pull and push themselves with Docker or Podman, users add registry credentials in the Console. See [Credential helpers](/architecture/identity/credential-helpers).

## Registry with a private CA

When the registry's certificate is issued by a private CA, trust the CA in two places:

- **Nodes.** The container runtime of every node that runs workspaces pulls the images, so the CA must be in the nodes' trust store. How to add it depends on the operating system and the runtime.
- **Podman sidecar.** Add the CA certificate to the private registry:

```yaml
provisioner:
  privateRegistry:
    enabled: true
    host:
      value: registry.example.com
    cert:
      value: |
        -----BEGIN CERTIFICATE-----
        ...
        -----END CERTIFICATE-----
```

The Provisioner stores it in the ConfigMap `registryca` of each workspace namespace and mounts it into the Podman sidecar as `/etc/ssl/certs/registry-ca.pem`.
