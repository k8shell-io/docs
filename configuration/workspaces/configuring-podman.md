---
sidebar_position: 6
title: Configuring Podman
---

# Configuring Podman

The [Podman sidecar](/architecture/workspace/podman-sidecar) runs the Podman engine next to the workspace container, so users can build images and run containers with Docker or Podman tools. It is set up per blueprint, under `podman`, and works in standalone workspaces only.

## Add Podman to a blueprint

:::NumberedList
* **Workspace image.** Use an image with a Docker client or `podman-remote`: the sidecar runs the engine, the workspace container only the client. See [Container Images](/configuration/workspaces/container-images).
* **Profile.** Enable the sidecar and choose a profile: `rootless`, `privileged` or `kata`. See [Choose a profile](#choose-a-profile).
* **Graph storage.** Give Podman a volume named `graphdb` for its images and containers; otherwise they fill the sidecar's ephemeral storage.
* **Access.** Give the blueprint the roles that may use it, on its **Roles** tab in the Console. See [Roles](/user-guide/administration/workspaces/blueprints#roles).
:::

```yaml
blueprints:
  - name: containers
    description: Workspace with Podman.
    template: base
    image: registry.example.com/workspaces/dev:1.0   # with the Docker CLI
    podman:
      enabled: true
      profile: rootless
      resources:
        cpu: 2
        memory: 4Gi
      createDockerSockSymlink: true
      storages:
        graphdb:
          enabled: true
          claimSpec:
            storageClassName: openebs-zfs   # example: a node-local storage class
            accessModes: [ReadWriteOnce]
            resources:
              requests:
                storage: 20Gi
```

The `base` template sets the sidecar image, `quay.io/podman/stable:v5.8.1`; set `podman.image` to use another. The profile fills in the path and owner of `graphdb`. All Podman fields are listed in the [blueprint reference](/architecture/provisioner/blueprint#podman).

## Choose a profile

- **`rootless`**: Podman runs as the workspace user, without privileges. Start here. Containers share the pod's network and the sidecar's processes, see [Rootless namespaces](/architecture/workspace/podman-sidecar#rootless-namespaces).
- **`privileged`**: Podman runs as root in a privileged container, with full isolation between containers. The sidecar can reach the node, so use it only when needed.
- **`kata`**: privileged Podman inside a Kata Containers VM, which keeps the privileges inside the VM. Needs Kata in the cluster and the blueprint's `runtimeClassName`, see [Kata Containers](/architecture/workspace/podman-sidecar#kata-containers).

What each profile sets is described in [Profiles](/architecture/workspace/podman-sidecar#profiles).

```yaml
podman:
  enabled: true
  profile: privileged
  storages:
    graphdb:
      enabled: true
      claimSpec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 20Gi
```

:::warning
A privileged sidecar without Kata can be used to gain root access to the node. The default authorization policy makes the workspace container non-privileged for users who aren't administrators, but not the Podman sidecar: give blueprints with a `privileged` sidecar only the roles of trusted users. A repository's `.k8shell` file can't enable or change the sidecar.
:::

## Use Docker tools

With `createDockerSockSymlink: true`, `/var/run/docker.sock` in the workspace points to the Podman socket, and Docker tools work without configuration:

```bash
docker build -t my-app .
docker run --rm my-app echo hello
docker compose up -d
```

Without the symlink, point the client to the socket, as the sample blueprint `docker` does:

```yaml
env:
  DOCKER_HOST: "unix:///var/run/podman/podman.sock"
```

## Registries

- **Credentials.** Users add registry credentials in the Console. The workspace's `~/.docker/config.json` uses the k8shell credential store, so `docker pull` and `docker push` find them without `docker login`. See [Credential helpers](/architecture/identity/credential-helpers#workspace-setup).
- **Private CA.** The CA certificate in `provisioner.privateRegistry.cert` is mounted into the sidecar. See [Registry with a private CA](/configuration/workspaces/container-images#registry-with-a-private-ca).
