---
sidebar_position: 1
see_also:
  - label: "Workspace Settings"
    href: /user-guide/workspaces/workspace-home/settings
  - label: "GPUs"
    href: /user-guide/workspaces/working/gpus
  - label: "Blueprints (Administration)"
    href: /user-guide/administration/workspaces/blueprints
---

# Blueprint

A blueprint is the configuration template from which workspaces are provisioned. It describes everything the Provisioner needs to create a workspace: the container image, compute resources, network policy, persistent volumes, environment variables, and optional services. Blueprints are organized into [inheritance hierarchies](blueprint-manager.md#inheritance-resolution) and can be composed layer by layer, allowing common configuration to be defined once and reused across many concrete blueprints.

Not every setting applies to every kind of workspace: injected workspaces and workspaces in users' clusters go without some. See [Blueprint settings by model](/architecture/workspace/deployment-models#blueprint-settings-by-model).

## Platform blueprint fields

Platform blueprints are created by platform administrators. A platform blueprint can be *concrete* — directly selectable by users — or a *template* (`isTemplate: true`), which exists only to be inherited from and cannot be provisioned directly. A platform blueprint defines the following fields.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`name\`"
    - string
    - "Required. Unique name, 1–40 characters."
  - - "\`description\`"
    - string
    - "Optional description, max 500 characters."
  - - "\`isTemplate\`"
    - bool
    - "Marks as a base template; cannot be provisioned directly. Default: \`false\`."
  - - "\`roles\`"
    - list
    - "Organization blueprints only: the roles whose users may create workspaces from the blueprint; \`*\` for every user of the organization. Empty: only admins and org-admins. Not inherited, and not part of the revision. A global blueprint from the chart values may not set it: each organization gives it roles in the Console. See [Roles](/user-guide/administration/workspaces/blueprints#roles)."
  - - "\`template\`"
    - string
    - "Parent blueprint name to inherit from."
  - - "\`splash\`"
    - string
    - "Login banner shown at SSH connect. Supports Go template variables."
  - - "\`image\`"
    - string
    - "Required. Workspace container image."

  - - "\`imagePullPolicy\`"
    - string
    - "Image pull policy: \`Always\`, \`Never\`, or \`IfNotPresent\`. Default: \`IfNotPresent\`."
  - - "\`runtimeClassName\`"
    - string
    - "Kubernetes runtime class of the workspace pod, for example a Kata Containers class to run the workspace in its own lightweight VM. See [Kata Containers](/architecture/workspace/podman-sidecar#kata-containers). Ignored for injected workspaces."
  - - "\`hostname\`"
    - string
    - "Pod hostname. Supports CEL expressions."
  - - "\`subdomain\`"
    - string
    - "Pod subdomain. Supports CEL expressions."
  - - "\`k8shelld\`"
    - object
    - "k8shelld daemon configuration. See [k8shelld](#k8shelld)."
  - - "\`env\`"
    - map
    - "Environment variables injected into the workspace container."
  - - "\`network\`"
    - object
    - "Network policy configuration. See [Network](#network)."
  - - "\`resources\`"
    - object
    - "CPU and memory limits, overcommit, and GPUs. Default limits: \`500m\` / \`512Mi\`. See [Resources](#resources)."
  - - "\`podman\`"
    - object
    - "Podman sidecar configuration. See [Podman](#podman)."
  - - "\`storages\`"
    - map
    - "Named storage volumes. See [Storage](#storage)."
  - - "\`initScripts\`"
    - list
    - "Scripts run when the workspace starts. See [Init scripts](#init-scripts)."
  - - "\`showInitScriptStatus\`"
    - bool
    - "Show the progress of init scripts when the user connects. Default: \`false\`."
  - - "\`securityContext\`"
    - object
    - "Kubernetes SecurityContext for the workspace container."
  - - "\`extFiles\`"
    - map
    - "External files to mount into the workspace container."
  - - "\`credentials\`"
    - string
    - "How tools in the workspace use the user's stored git, registry and Kubernetes credentials: \`helpers\` gives them the credentials, \`proxy\` keeps the credentials out of the workspace. Not available in custom blueprints. Default: \`provisioner.credentials\` of the installation. See [Credential proxies](/architecture/identity/credential-helpers#credential-proxies)."
  - - "\`enableApps\`"
    - bool
    - "Enable in-workspace app management. Default: \`false\`."
  - - "\`apps\`"
    - map
    - "In-workspace app definitions. See [Apps](#apps)."
  - - "\`schedule\`"
    - object
    - "When the workspace may start and when it expires. See [Schedule](#schedule)."
`} />

## Custom blueprint fields

Custom blueprints are defined by developers in a `.k8shell` file at the root of their repository. A custom blueprint always references a platform blueprint as its parent via the `template` field and can override or extend a subset of its settings without requiring admin access. A custom blueprint defines the following fields.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`template\`"
    - string
    - "Required. Platform blueprint to inherit from."
  - - "\`name\`"
    - string
    - "Optional name override."
  - - "\`splash\`"
    - string
    - "Login banner override."
  - - "\`image\`"
    - string
    - "Container image override."
  - - "\`env\`"
    - map
    - "Environment variables (merged with parent)."
  - - "\`network\`"
    - object
    - "Network policy overrides. See [Network](#network)."
  - - "\`resources\`"
    - object
    - "Resource limit overrides. See [Resources](#resources)."
  - - "\`storages\`"
    - map
    - "Storage volume additions or overrides. See [Storage](#storage)."
  - - "\`initScripts\`"
    - list
    - "Init scripts (appended to parent list). See [Init scripts](#init-scripts)."
  - - "\`showInitScriptStatus\`"
    - bool
    - "Show the progress of init scripts when the user connects."
  - - "\`enableApps\`"
    - bool
    - "Enable app management."
  - - "\`apps\`"
    - map
    - "App definitions. See [Apps](#apps)."
`} />

:::info
The division between platform and custom blueprint fields is deliberate. Fields that control security-sensitive configuration, such as security contexts, the runtime class, the Podman sidecar, k8shelld settings, and the schedule, are only available to platform administrators. A repository's k8shell file can't, for example, lift an organization's schedule. Custom blueprints are intentionally limited to workload-level concerns, ensuring that developer-defined blueprints cannot circumvent platform security policy.
::: 

## k8shelld

Configuration for the `k8shelld` daemon container injected into the workspace pod.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`image\`"
    - string
    - "Required. k8shelld container image."
  - - "\`imagePullPolicy\`"
    - string
    - "Image pull policy: \`Always\`, \`Never\`, or \`IfNotPresent\`."
  - - "\`ignoreOrphans\`"
    - list
    - "Regular expressions matched against the command line of processes that k8shelld should not treat as orphans. See [Process management](/architecture/workspace/process-management)."
  - - "\`connection.allowAnyNS\`"
    - bool
    - "Allow connections from any namespace."
  - - "\`connection.allowAnySA\`"
    - bool
    - "Allow connections from any service account."
`} />

## Resources

Resources of a container: the workspace container (`resources`) or the Podman sidecar (`podman.resources`).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`cpu\`"
    - string
    - "Required. CPU limit (e.g. \`500m\`, \`2\`)."
  - - "\`memory\`"
    - string
    - "Required. Memory limit (e.g. \`512Mi\`, \`4Gi\`)."
  - - "\`overcommit.cpu\`, \`overcommit.memory\`"
    - number
    - "Ratio of the limit to the request, at least \`1\`: the request is the limit divided by the ratio, so more workspaces fit on a node. Without it, the requests are \`0.1\` CPU and \`128Mi\`."
  - - "\`gpu.count\`"
    - int
    - "Number of GPUs, 1 to 16. Workspace container only, and only when the Provisioner is configured for GPUs."
  - - "\`gpu.memory\`, \`gpu.cores\`"
    - int
    - "A slice of each GPU instead of the whole GPU: memory in MiB, cores in percent (1 to 100)."
`} />

## Network

Network policy of the workspace pod.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 120px
  - header: Description
rows:
  - - "\`networkPolicyClass\`"
    - string
    - "Predefined policy class: \`workspace\`, \`user\`, \`organization\`, \`isolated\`, or \`system\`. Default: \`workspace\`. See [Access](/architecture/workspace/access#network-policy-classes)."
  - - "\`allowEgressToCIDRs\`"
    - list
    - "CIDR ranges to permit outbound traffic to."
  - - "\`allowEgressToPods\`"
    - list
    - "Pod label selectors to permit outbound traffic to."
  - - "\`internet\`"
    - string
    - "Internet access: \`allow\`, \`deny\`, or \`allowlist\`. Default: \`allow\`. See [Internet access](/architecture/workspace/access#internet-access)."
  - - "\`allowEgressToDomains\`"
    - list
    - "Domains the workspace may reach with \`internet: allowlist\`, such as \`example.com\` or \`*.example.com\`. An empty list drops the ones inherited from a template."
  - - "\`webProxy.port\`"
    - int
    - "A TCP port inside the workspace to publish through the web proxy, at \`<port>--<workspace>.<domain>\`."
  - - "\`webProxy.allowedRoles\`"
    - list
    - "Roles allowed to reach the published port, besides the owner. Empty means only the owner."
  - - "\`webProxy.alias\`"
    - string
    - "Optional friendly name for the route, unique in the organization. Supports CEL expressions. If another workspace holds it, the workspace starts without the alias."
`} />

What each network policy class allows, and how internet access, the egress rules and the web proxy work, is described in [Access](/architecture/workspace/access#network-policy).

## Storage

Named storage volumes mounted into the workspace container. Each entry in the `storages` map is keyed by a logical name.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`enabled\`"
    - bool
    - "Whether this storage is active."
  - - "\`id\`"
    - string
    - "Alphanumeric identifier of a \`shared\` storage, part of its PVC name. Supports CEL expressions."
  - - "\`type\`"
    - string
    - "Storage type: \`local\`, \`shared\`, \`emptyDir\`, or \`memory\`. Default: \`local\`."
  - - "\`path\`"
    - string
    - "Mount path inside the container. Must start with \`/\`. Supports CEL expressions."
  - - "\`readonly\`"
    - bool
    - "Mount as read-only. Default: \`false\`."
  - - "\`sizeLimit\`"
    - string
    - "Size limit for \`emptyDir\` and \`memory\` types (Kubernetes resource quantity)."
  - - "\`existingClaim\`"
    - string
    - "Must be set for an enabled \`shared\` storage in this release, but its value is not used: the shared PVC is named \`pvc-<storage>-<id>\`. See [Shared storage](/architecture/workspace/storage#shared-storage)."
  - - "\`fsOwnerUid\`"
    - int
    - "UID for fsGroup volume ownership fix-up."
  - - "\`fsOwnerGid\`"
    - int
    - "GID for fsGroup volume ownership fix-up."
  - - "\`claimSpec\`"
    - object
    - "Full Kubernetes [PersistentVolumeClaimSpec](https://kubernetes.io/docs/reference/kubernetes-api/config-and-storage-resources/persistent-volume-claim-v1/#PersistentVolumeClaimSpec) for provisioned volumes."
  - - "\`claimSpecAnnotations\`"
    - map
    - "Annotations added to the generated PVC."
`} />

## Podman

Configuration of the optional [Podman sidecar](/architecture/workspace/podman-sidecar), which lets users run containers inside their workspace.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`enabled\`"
    - bool
    - "Enable the Podman sidecar. Default: \`false\`."
  - - "\`profile\`"
    - string
    - "\`privileged\`, \`rootless\`, or \`kata\`. Fills in the security context, configuration files and storage for that way of running Podman. See [Profiles](/architecture/workspace/podman-sidecar#profiles)."
  - - "\`image\`"
    - string
    - "Podman container image. Required when enabled."
  - - "\`resources\`"
    - object
    - "CPU and memory limits for the Podman container. Default: \`500m\` / \`512Mi\`."
  - - "\`startupScript\`"
    - string
    - "Script run in the Podman container before Podman starts."
  - - "\`initContainers\`"
    - list
    - "Containers run before the Podman sidecar starts, each with \`name\`, \`image\`, \`command\`, and the \`storages\` it mounts."
  - - "\`socketMedium\`"
    - string
    - "\`Memory\` to keep the Podman socket on a memory-backed volume."
  - - "\`cacheTrimSeconds\`"
    - int
    - "How often the page cache of the Kata VM is dropped, in seconds (at least 30). Kata only."
  - - "\`storageImage\`"
    - object
    - "Keeps Podman's storage in a disk image (\`mode\`: \`file\` or \`block\`, \`size\`, \`storage\`, \`diskPath\`, \`mountPath\`, \`initImage\`), see [Kata Containers](/architecture/workspace/podman-sidecar#kata-containers)."
  - - "\`createDockerSockSymlink\`"
    - bool
    - "Create a \`/var/run/docker.sock\` symlink pointing to the Podman socket. Default: \`false\`."
  - - "\`parentStorages\`"
    - bool
    - "Mount workspace storages into the Podman container. Default: \`true\`."
  - - "\`extFiles\`"
    - map
    - "Extra files to mount into the Podman container."
  - - "\`storages\`"
    - map
    - "Podman-specific storage volumes. Podman keeps its images and containers in the storage named \`graphdb\`."
  - - "\`securityContext\`"
    - object
    - "Kubernetes SecurityContext for the Podman container."
`} />

How the sidecar works, what each profile does, and how to run it with Kata Containers is described in [Podman Sidecar](/architecture/workspace/podman-sidecar).

## Init scripts

A list of named shell scripts that run when the workspace starts: by default only on its first start, with `always` on every start. See [Init and bootstrap](/architecture/workspace/init-bootstrap).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`name\`"
    - string
    - "Required. Unique script name."
  - - "\`script\`"
    - string
    - "Required. Shell script content."
  - - "\`always\`"
    - bool
    - "Run on every start, not only the first. Default: \`false\`."
`} />

## Apps

In-workspace apps are lightweight services managed by `k8shelld`. Each entry in the `apps` map is keyed by a logical name.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`name\`"
    - string
    - "Display name. Required when enabled."
  - - "\`enabled\`"
    - bool
    - "Whether this app is active. Default: \`false\`."
  - - "\`binary\`"
    - string
    - "Path to the app binary. Required when enabled."
  - - "\`versionCmd\`"
    - list
    - "Command to check the installed version."
  - - "\`versionRegex\`"
    - string
    - "Regex to extract the version string from \`versionCmd\` output."
  - - "\`install\`"
    - string
    - "Shell command to install the app if not present."
  - - "\`start\`"
    - list
    - "Command to start the app. Required when enabled."
  - - "\`listen\`"
    - int
    - "Port the app listens on."
  - - "\`restartPolicy\`"
    - string
    - "Restart policy: \`always\`, \`on-failure\`, or \`never\`."
  - - "\`maxRestartBackoff\`"
    - duration
    - "Maximum backoff duration between restart attempts."
  - - "\`installAsRoot\`"
    - bool
    - "Run the install command as root. Default: \`false\`."
  - - "\`autoStart\`"
    - bool
    - "Start the app automatically when the workspace starts. Default: \`false\`."
  - - "\`protocol\`"
    - string
    - "App protocol: \`http\`, \`https\`, \`ws\`, \`wss\`, \`tcp\`, or \`udp\`."
`} />

## Schedule

When a workspace may start and when it expires. Only platform blueprints can set it.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Type
    width: 85px
  - header: Description
rows:
  - - "\`timezone\`"
    - string
    - "IANA time zone (e.g. \`Europe/Prague\`) for times without an offset. Default: the deployment's."
  - - "\`from\`"
    - string
    - "The earliest time the workspace may be provisioned."
  - - "\`to\`"
    - string
    - "The time the workspace expires. Unset: it never expires."
  - - "\`stopGrace\`"
    - duration
    - "How long after \`to\` the workspace is stopped, e.g. \`2h\`. Unset: right away."
  - - "\`terminateGrace\`"
    - duration
    - "How long a stopped workspace is kept before it is deleted, e.g. \`7d\`. Unset: never deleted."
`} />

Before a workspace expires, its user is warned. Administrators can change the schedule of a running workspace.
