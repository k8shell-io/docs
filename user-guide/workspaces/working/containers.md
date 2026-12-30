---
sidebar_position: 2
title: Containers
see_also:
  - label: Podman Sidecar
    href: /architecture/workspace/podman-sidecar
---

# Containers

A workspace can build images and run containers when its blueprint turns on the Podman sidecar: a second container in the workspace's pod that runs the Podman engine. Your workspace talks to it through a socket. Nothing needs to be installed in your workspace's image except a client, such as the `docker` CLI. See [Podman Sidecar](/architecture/workspace/podman-sidecar) for how it works.

The sidecar exists only in standalone workspaces, not in workspaces injected into a workload.

## Is Podman there?

```bash
# the Podman section appears when the workspace has the sidecar
kbox info

# the socket of the sidecar
ls -l /var/run/podman/podman.sock /var/run/docker.sock
```

The **Docker** gauge in the [status bar](/user-guide/workspaces/workspace-home#the-status-bar) and the **Docker** tile of the [usage charts](/user-guide/workspaces/workspace-home#usage-charts) also show up for workspaces with Podman.

## Using docker

Podman speaks the Docker API. When the blueprint asks for it, `/var/run/docker.sock` points to the Podman socket, and the `docker` CLI and Docker Compose work as usual:

```bash
# build and run an image; the engine is Podman in the sidecar
docker build -t my-app .
docker run --rm my-app echo hello
docker compose up -d
```

Without `/var/run/docker.sock`, point the client at the Podman socket:

```bash
# for the docker CLI and tools that use the Docker API
export DOCKER_HOST=unix:///var/run/podman/podman.sock

# for podman-remote, if the image has it
podman --remote --url unix:///var/run/podman/podman.sock ps
```

## How containers run

The blueprint's Podman **profile** decides how much isolation containers get. Check the **Podman** chip on the [Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab) for `profile`, or ask your administrator.

<StandardInlineTable data={`
columns:
  - header: Profile
    width: 120px
  - header: What it means for you
rows:
  - - "\`rootless\`"
    - "Containers share the workspace's network: a server in a container is on \`localhost\` in your workspace, and \`-p\` isn't needed. Containers see each other's processes. Some images that need root privileges don't work."
  - - "\`privileged\`"
    - "Containers get their own network and processes, like with Docker on your computer. Publish ports with \`-p\`, for example \`-p 8080:80\`, then reach them on \`localhost:8080\`."
  - - "\`kata\`"
    - "Like \`privileged\`, and the whole workspace runs in a lightweight VM. Containers in containers and Kubernetes clusters such as \`kind\` work."
`} />

A workspace in a Kata VM has a VM icon in the [list](/user-guide/workspaces/#the-list). The details of each profile are in [Profiles](/architecture/workspace/podman-sidecar#profiles) and [Kata Containers](/architecture/workspace/podman-sidecar#kata-containers).

All containers together share the sidecar's CPU and memory, set in the blueprint. Containers can't use the workspace's GPUs.

## Bind mounts

The engine runs in the sidecar, so a path in `-v` or a Compose `volumes:` entry is resolved there. The sidecar sees the workspace's volumes, such as your home directory, at the same paths, but not the rest of your workspace's filesystem:

```bash
# works: the project is on a volume the sidecar mounts too
docker run --rm -v "$HOME/project:/src" my-app ls /src

# doesn't show your files: /tmp is the workspace container's own
docker run --rm -v /tmp/data:/data my-app ls /data
```

Which paths are volumes is in [Files and Storage](/user-guide/workspaces/working/storage#which-paths-persist).

## Images and storage

Podman keeps images, containers and volumes in its own storage. `kbox info` shows its size under **Podman**, and `docker system df` breaks it down.

If the blueprint gives Podman a volume of its own, images and stopped containers survive stopping the workspace. Otherwise they're lost on every stop, and large images fill the node's disk. Running containers always end when the workspace stops. See [Graph storage](/architecture/workspace/podman-sidecar#graph-storage).

```bash
# free space: remove stopped containers, unused images and build cache
docker system prune
```

## Private registries

To pull from and push to a private registry, add a registry credential in the Console; `docker` then gets the password from k8shell when it needs it. See [Container registries](/user-guide/workspaces/working/git-and-credentials#container-registries).

This also works in [workspaces without your credentials](/user-guide/workspaces/working/git-and-credentials#workspaces-without-your-credentials).

`docker login` in the workspace reports success, but k8shell doesn't keep what you entered. Use a registry credential instead.

## Reaching containers from your browser

A server in a container, once it's on a port of the workspace, opens in the Console like any other port. See [Applications](/user-guide/workspaces/workspace-home/applications#connect-to-app).

For the administrator's side, see [Configuring Podman](/configuration/workspaces/configuring-podman).
