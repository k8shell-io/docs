---
sidebar_position: 5
see_also:
  - label: "Your First Workspace"
    href: /user-guide/first-workspace
  - label: "Workspace List"
    href: /user-guide/workspaces/
  - label: "Creating a Workspace"
    href: /user-guide/workspaces/create
  - label: "GPUs"
    href: /user-guide/workspaces/working/gpus
---

# Provisioning Flow

The Provisioner provisions, stops, starts and deletes workspaces, and enforces their schedules. Provisioning begins when the SSH Proxy or API Server submits a workspace request, driven by a [user string](../overview/user-string.md) that identifies the user and encodes the workspace specification. The diagram shows a standalone workspace provisioned from a git repository; the numbered steps are explained below.

```mermaid
sequenceDiagram
    autonumber
    participant C as SSH Proxy / API Server
    participant P as Provisioner
    participant I as Identity
    participant A as Authz
    participant K as Kubernetes API

    C->>P: Provision (user string)
    P->>I: User, k8shell file
    P->>K: Look up workspace
    P->>P: Resolve blueprint
    P->>A: workspace:provision
    P->>K: Check quota (dry run)
    P->>K: Install Helm release
    P-->>C: Job ID

    loop Until Running or failed
        K-->>P: Pod status and events
        P-->>C: Status, through NATS
    end
```

:::NumberedList
* **Request.** The caller sends the user string. The Provisioner parses and validates it.
* **User and k8shell file.** The Provisioner looks up the user in Identity. For a git repository, it also gets the repository's k8shell file through the user's identity provider.
* **Workspace lookup.** The Provisioner derives the workspace's canonical ID and looks for an existing workspace. If it is already running, the request ends with `ALREADY_EXISTS`.
* **Blueprint.** The [blueprint manager](blueprint-manager.md) resolves the blueprint and composes the k8shell file with its platform template.
* **Authorization.** The [Authorization service](/architecture/authz/domain-workspace#workspaceprovision) decides whether the workspace may be provisioned and returns blueprint patches, which the Provisioner applies.
* **Checks.** The workspace must be within its [schedule](blueprint.md#schedule), the organization must have usable node selectors, a new workspace must fit the license's limit of workspaces per organization, and it must fit the organization's quota, checked with a dry run so the error says by how much it doesn't.
* **Deployment.** Under a lock for the workspace, the Provisioner places it on the organization's nodes, adds GPU resources when requested, claims the web proxy alias and creates the workspace's token. It then installs the `workspace` Helm chart as a [standalone pod](standalone-pod.md) in the organization's namespace, or, when the user string names a workload (`workload=kind/name`), [injects](workload-injection.md) the workspace into it.
* **Job.** The Provisioner returns the ID of the provisioning [job](#job-tracking).
* **Monitoring.** The Provisioner watches the pod and its events and derives the workspace's [stage](#stages).
* **Status.** Each change is published to the job in NATS and reported to the caller, until the workspace is `Running` or fails.
:::

## Stop and Start

Stopping a workspace deletes its pod and keeps everything else: the Helm release, volumes, configuration and token. Starting it again recreates the pod from the release, with the same monitoring as provisioning. Stopping and starting apply to standalone workspaces.

A workspace that was stopped because its schedule ended can only be started with **force** (see the `workspace:start:force` [policy](/architecture/authz/domain-workspace#workspacestartforce)). It then gets a new expiry, by default one hour later (`provisioner.schedule.forceStartDuration`).

Administrators can also change a running workspace: its CPU and memory, its network policy, internet access and egress rules, and its schedule. With `provisioner.liveResize` (default) the Provisioner resizes the running pod; otherwise the new resources take effect the next time the workspace is provisioned. Provisioning the workspace again applies its current blueprint and discards these changes.

## Schedules

When a workspace's blueprint sets a [schedule](blueprint.md#schedule), the workspace can't be provisioned or started before `from` or after `to`, unless the start is forced.

The Provisioner also checks all workspaces regularly (every 30 seconds by default) and enforces their schedules:

- when `to` is reached, the owner is notified that the workspace expires;
- after the stop grace period (`stopGrace`), the workspace is stopped;
- after the terminate grace period (`terminateGrace`), the stopped workspace is deleted.

The chart value [`provisioner.schedule.enforcement`](/configuration/helm-charts/service-values#provisionerschedule) decides what this regular check does:

<StandardInlineTable data={`
columns:
  - header: Mode
    width: 160px
  - header: What happens
rows:
  - - "\`enforce\` (default)"
    - "Users are warned, and workspaces are stopped and deleted as their schedule says."
  - - "\`dry-run\`"
    - "The Provisioner only logs what it would do. Use it to try schedules before enforcing them."
  - - "\`off\`"
    - "Nothing is checked regularly. Schedules still decide whether a workspace can be started."
`} />

Administrators can override the schedule of a running workspace, or revert it to the blueprint's. Injected workspaces are never stopped or deleted by a schedule, because their pod belongs to someone else's workload.

## Delete Request

A delete request identifies the workspace by its canonical ID and removes it based on how it was deployed. All of a user's workspaces can also be deleted at once.

- **Standalone pod**: the Provisioner uninstalls the workspace's Helm release, which removes the pod and all its resources (Service, ConfigMaps, Secret, PVCs, NetworkPolicy, Certificate).
- **Injected workspace**: the Provisioner ejects the workspace from the workload by removing the injected containers and volumes from the pod template and deleting the associated ConfigMaps and PVCs. The workload controller rolls out clean pods.

:::note
The organization's namespace, with its pull secret and subdomain Service, stays when a workspace is deleted. The Provisioner deletes the namespace when the organization is deleted and the namespace holds no more workspaces.
:::

## Job Tracking

When deployment begins, the Provisioner generates a unique **job ID** (UUID) for the operation. The job ID is:

- added as the `k8shell.io/job-id` label on the workspace pod (both standalone and injected);
- used as the key under which provisioning progress is stored in the NATS KV store.

As startup monitoring proceeds, each stage transition and Kubernetes event is written to the NATS KV store entry for the job. This allows the API Server to stream live status updates to clients and to serve historical status via the workspace status API without requiring a direct watch on the Kubernetes API.

Job data is retained for **48 hours** by default (`provisioner.provisionBucketTTL`), after which it is expired from the KV store. Within that window, the full provisioning history for a workspace — including all events and stage transitions — can be inspected through the API Server workspace status API.

## Startup Monitoring

The Provisioner monitors workspace startup in real time by observing pod state and Kubernetes events via the watch API. Progress is reported as a structured status to the caller on every change.

### Stages

The Provisioner tracks the following internal lifecycle stages and maps each to a status reported to API clients.

<StandardInlineTable data={`
columns:
  - header: Stage
    width: 150px
  - header: Status
    width: 150px
  - header: Description
rows:
  - - "\`Scheduling\`"
    - "\`Starting\`, or \`Warning\`"
    - "Pod is waiting for a node. When no node can take it, the status is \`Warning\` with the scheduler's reason."
  - - "\`Pulling\`"
    - "\`Pulling\`"
    - "Container images are being downloaded. Detected from \`Pulling\` events; not reported immediately to avoid noise from cached images."
  - - "\`Initializing\`"
    - "\`Starting\`"
    - "Init containers are running or waiting to start. The init container installs \`k8shelld\` and \`kbox\` and prepares the workspace."
  - - "\`Starting\`"
    - "\`Starting\`"
    - "Main containers are starting or waiting for readiness probes to succeed."
  - - "\`Running\`"
    - "\`Running\`"
    - "All containers are ready. The workspace is accessible and \`k8shelld\` is accepting connections."
  - - "\`Stopping\`"
    - "\`Stopping\`"
    - "The pod is being deleted because the workspace is being stopped."
  - - "\`Terminating\`"
    - "\`Terminating\`"
    - "The pod is being deleted for another reason, such as deleting the workspace."
  - - "\`NodeLost\`"
    - "\`NodeLost\`"
    - "The pod's node is unreachable: the pod is past its deletion deadline but its containers still run. The workspace stops when the node returns."
  - - "\`Stopped\`"
    - "\`Stopped\`"
    - "Pod completed successfully (exit code 0). Terminal state."
  - - "\`Failed\`"
    - "\`Failing\`"
    - "Pod failed due to a critical error (image pull failure, init container failure, crash loop). Terminal state."
  - - "\`Unknown\`"
    - "\`Unknown\`"
    - "Pod state cannot be determined. Typically occurs when the pod does not exist."
`} />

The internal stages are derived from the pod phase, container statuses, and Kubernetes events.
On each pod or event update the Provisioner runs the following analysis to derive the current stage:

1. **Deletion check**: if `DeletionTimestamp` is set, stage is `Stopping` for a requested stop, `NodeLost` when the pod is stuck on an unreachable node, and `Terminating` otherwise.
2. **Phase check**: if pod phase is `Succeeded` or `Failed`, stage is `Stopped` or `Failed`.
3. **Scheduling**: if `NodeName` is empty, the pod has not been scheduled yet. Stage is `Scheduling`; when the scheduler reports that no node fits, the status is `Warning` with its message.
4. **Image pulling**: if any `Pulling` events exist without corresponding `Pulled` events, stage is `Pulling`. Detection is delayed by 8 seconds to suppress transient events for locally cached images.
5. **Critical events**: if any critical event is detected (image pull failure, OOM kill, crash loop above threshold), stage is `Failed` immediately, before the pod phase has updated.
6. **Init containers**: if any init container is waiting, running, or has failed, stage is `Initializing`. Init container failures result in `Failed` stage.
7. **Main containers**: if any main container is waiting with a hard failure reason (image pull backoff, OOM kill, container config error), stage is `Failed`. Otherwise, if containers are not yet ready, stage is `Starting`.
8. **Running**: if all containers are ready, stage is `Running`.

### Event classification

The Provisioner classifies Kubernetes events for the pod and its PVCs by severity:

<StandardInlineTable data={`
columns:
  - header: Severity
    width: 120px
  - header: Event Reason
    width: 220px
  - header: Meaning
rows:
  - - "\`Critical\`"
    - "\`ImagePullBackOff\`"
    - "Image pull failed repeatedly. Provisioning aborts."
  - - "\`Critical\`"
    - "\`ErrImagePull\`"
    - "Image pull failed. Provisioning aborts."
  - - "\`Critical\`"
    - "\`InvalidImageName\`"
    - "Image name is malformed. Provisioning aborts."
  - - "\`Critical\`"
    - "\`OOMKilled\`"
    - "Container exceeded memory limit. Provisioning aborts."
  - - "\`Critical\`"
    - "\`BackOff\` (threshold exceeded)"
    - "Container crashed repeatedly (>2 restarts per container). Provisioning aborts."
  - - "\`Critical\`"
    - "\`FailedBinding\` (PVC)"
    - "No suitable PersistentVolume exists for the PVC. Provisioning aborts."
  - - "\`Warning\`"
    - "\`ProvisioningFailed\` (PVC)"
    - "CSI provisioning failed transiently. The Provisioner retries automatically."
  - - "\`Warning\`"
    - "\`FailedScheduling\`"
    - "Scheduler cannot place the pod. Retries automatically."
  - - "\`Warning\`"
    - "\`BackOff\` (below threshold)"
    - "Container restarted but has not exceeded the crash loop threshold (2 restarts)."
  - - "\`Warning\`"
    - "\`Unhealthy\`"
    - "Readiness or liveness probe failed."
  - - "\`Warning\`"
    - "\`NodeNotReady\`"
    - "The pod's node is not ready."
  - - "\`Warning\`"
    - "\`FailedMount\`, \`FailedAttachVolume\`, \`FailedMapVolume\`"
    - "A volume could not be attached or mounted yet. Kubernetes retries."
  - - "\`Info\`"
    - "All others"
    - "Informational events (e.g., \`Scheduled\`, \`Pulled\`, \`Created\`)."
`} />

Critical events cause provisioning to abort and report a `Failing` status. Warning events are forwarded to the client but do not stop provisioning.

### Crash loop detection

The Provisioner tracks the restart count of each container. If any single container exceeds the crash loop threshold (default: 2 restarts), a `BackOff` event is reclassified as critical and provisioning aborts. This prevents workspaces from entering an endless crash loop when the main container or init container fails repeatedly due to misconfiguration.

### Timeout

Provisioning can be configured with a timeout (default: no timeout). If the workspace does not reach `Running` within the timeout, provisioning is aborted and an error is returned to the caller. The timeout applies to the entire provisioning process, not to individual stages.
