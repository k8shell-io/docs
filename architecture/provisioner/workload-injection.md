---
sidebar_position: 4
see_also:
  - label: "Creating a Workspace"
    href: /user-guide/workspaces/create
---

# Workload Injection

In the injection model the Provisioner patches a running workload, a Deployment, StatefulSet, or DaemonSet, instead of creating a new pod. The workspace container is added to the workload's pod template next to the workload's own containers, sharing their network and process namespaces. Users work on a service right next to it, and with [hot reload](#hot-reload-with-devrun) they can run a new build of the service without rebuilding its image.

Workloads can be injected in the namespaces listed in `provisioner.injectNamespaces` of the Helm chart, or in any namespace with `["*"]`. Workloads in a user's own cluster are covered in [Workspaces in Clusters](/architecture/clusters/workspaces#injected). Injecting needs the `developer` role in the default [authorization policy](/architecture/authz/domain-workspace#workspace). A workload hosts at most one injected workspace at a time; the Console shows who holds it.

The `workspace` Helm chart renders the workspace's resources, but it is not installed as a Helm release: the Provisioner renders it locally and merges the resources into the workload.

:::warning
`k8shelld` listens on TCP port **2822**. If the workload has network policies that restrict ingress, they must explicitly allow ingress on port 2822, otherwise the workspace will be unreachable.
:::

## Inject

The Provisioner appends an init container and a workspace container to the workload's pod template, with the volumes they need, and sets `shareProcessNamespace: true`. ConfigMaps and PVCs of the blueprint are created in the workload's namespace. All injected container and volume names are prefixed with the workspace [canonical ID](../overview/user-string.md#canonical-id), to avoid conflicts with the workload's own.

The injection state is recorded in the `k8shell.io/injection` annotation on the workload. The workload controller rolls out new pods with the workspace container, after which the workspace is reachable through the SSH Proxy and the API Server.

## Hot reload with devrun

By default (`provisioner.injectDevrun.enabled`), the Provisioner also wraps the workload's service container in **devrun**, a small supervisor shipped in the `k8shelld` image, so users can run a new build of the service from the workspace:

- An init container copies devrun into a shared directory mounted at `/devrun` in the service container and in the workspace.
- The service container's command becomes `devrun run -- <original command>`. The original command comes from the container spec or, when the spec has none, from the image's `ENTRYPOINT` and `CMD` in the registry, read with the pod's image pull secrets or the private registry's credentials. The working directory, user, environment and logs stay the same.
- The service container's liveness probe is removed while the workspace is injected, because a debugger breakpoint or a reload would fail it; readiness probes stay.

The wrapped container is the one named in the workload's `k8shell.io/devrun-container` annotation, else the container named like the workload, else the first one. If the command can't be determined, for example when the registry is unreachable, the workspace is injected without devrun and the provisioning progress shows a warning.

In the workspace:

- `/devrun/devrun reload <binary>` runs a new build with the original arguments: devrun stops the running process (SIGTERM, then SIGKILL after 10 seconds), starts the new one, and reports `running` once it has run for 2 seconds, or how it exited.
- `/devrun/devrun reload --original` goes back to the image's binary.
- `/devrun/devrun status` shows what runs.

If a build crashes, devrun restarts it with a backoff while the container keeps running, and a container restart runs the last reloaded build again. A service started through a shell (`sh -c …`) is wrapped but can't be reloaded: the container must start the service binary itself.

## Eject

Ejecting reverses the injection. The Provisioner reads the `k8shell.io/injection` annotation, removes the injected containers, init containers and volumes from the pod template, restores the original `shareProcessNamespace` value and the service container's command and liveness probe, and deletes the ConfigMaps and PVCs it created. The workload controller rolls out clean pods. Shared PVCs are kept and must be cleaned up separately.

The Provisioner also watches the inject namespaces: when a workload loses its injection annotation, or is deleted, it removes the workspace's remaining resources.

## Limitations

Some blueprint settings are not applied in injection mode, because the workspace runs inside a pod the Provisioner doesn't own:

**No persistent home or ReadWriteOnce storage.** `local` storages that use `ReadWriteOnce` or are mounted under `/home/` are not created. A workload can have several replicas, and each would try to own the same volume at once, risking data corruption.

**No Podman sidecar.** The Podman sidecar and its storages are not added. Injected workspaces are meant for working on running services, not for building containers, and the sidecar's storage can't be managed across replicas of a workload the Provisioner doesn't control.

**No network policies.** The blueprint's whole `network` block is ignored: the workspace joins the pod's network namespace, which the workload's own policies govern, and has no web proxy route.

**No runtime class.** `runtimeClassName` is ignored; the workload keeps its own.

## Metadata

The Provisioner sets metadata on the workload pods and on the workload object while the workspace is injected.

### Pod metadata

Injected pods keep their names, generated by the workload controller, and get these labels and annotations.

#### Annotations

<StandardInlineTable data={`
columns:
  - header: Annotation
    width: 200px
  - header: Description
rows:
  - - "\`k8shell.io/userstr\`"
    - "Base64-encoded user string identifying the workspace owner."
`} />

#### Labels

<StandardInlineTable data={`
columns:
  - header: Label
    width: 240px
  - header: Description
rows:
  - - "\`k8shell.io/blueprint\`"
    - "Name of the blueprint used to provision the workspace."
  - - "\`k8shell.io/canonical-id\`"
    - "Canonical ID of the workspace in the form \`<username>-<short-hash>\`."
  - - "\`k8shell.io/injected\`"
    - "Set to \`true\` on all pods that have an active workspace injection."
  - - "\`k8shell.io/job-id\`"
    - "ID of the provisioning job that created the workspace."
  - - "\`k8shell.io/organization\`"
    - "Organization the workspace owner belongs to."
  - - "\`k8shell.io/username\`"
    - "Username of the workspace owner."
  - - "\`k8shell.io/workload-kind\`"
    - "Kind of the injected workload in lowercase: \`deployment\`, \`statefulset\`, or \`daemonset\`."
  - - "\`k8shell.io/workload-name\`"
    - "Name of the injected workload."
`} />

### Workload metadata

<StandardInlineTable data={`
columns:
  - header: Annotation
    width: 240px
  - header: Description
rows:
  - - "\`k8shell.io/injection\`"
    - "JSON object with the injection state, read back on eject: \`canonicalId\`, the injected \`containers\`, \`initContainers\` and \`volumes\` (all prefixed with the canonical ID), the original \`sharePID\` value, and \`devrun\`: the wrapped container with its original command, arguments and liveness probe."
  - - "\`k8shell.io/devrun-container\`"
    - "Set by you: the container devrun wraps, when the pod has several."
`} />
