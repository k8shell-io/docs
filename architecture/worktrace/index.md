---
title: Worktrace
see_also:
  - label: "Threats (Administration)"
    href: /user-guide/administration/monitoring/threats
---

# Worktrace

Worktrace is a real-time threat detection system that identifies malicious activity in interactive Kubernetes workspaces. It consumes eBPF-captured kernel events from [Cilium Tetragon](https://tetragon.io/) and processes them through three detection pipelines operating in parallel: **rule-based matching of known attack signatures**, **multi-step attack path correlation**, and **behavioral anomaly detection**.

Worktrace is an optional service. It runs a **detector** on every node, next to Tetragon, and a **controller** that manages the rules and collects the threats, and it plugs into the rest of k8shell: the [authorization policies](/architecture/authz/domain-workspace#threat) decide which categories of attack are watched on each workspace, the Console shows the detected threats, and Worktrace can stop a workspace in response.

![Worktrace architecture](diagram:drawings/worktrace-architecture.diagram.yaml)

The following list outlines the flow from a user's action to a stored threat.

:::NumberedList
* **Capture.** A user's activity in the workspace, such as running a command or opening a file, triggers system calls. Tetragon's eBPF programs capture them in the kernel, enrich them with process and Kubernetes context, and stream them to the detector on the same node. Tetragon only reports events of workspaces.
* **Rules.** The controller reads the [detection rules](detection-rules.md) from a ConfigMap, generates Tetragon's TracingPolicy from them so the kernel captures exactly what the rules need, and serves the rules to the detectors. A new rule set takes effect without a restart.
* **Detection.** The detector runs each event through its [pipelines](#pipeline-architecture) and publishes every threat it finds to NATS. It applies each workspace's detection decision, the categories to watch, which k8shell keeps in NATS and updates as soon as it changes.
* **Collection.** The controller consumes the threats from NATS, merges repeated threats of one process or attack into one incident, and gives each a severity from its confidence. Threats of rules in shadow mode are recorded without alerting.
* **Storage.** Threats are stored in PostgreSQL, kept for 30 days by default, and written to the controller's log.
* **Query.** The API Server queries the stored threats for the Console and the API, for the administrators the [`threat:list` policy](/architecture/authz/domain-workspace#threatlist-threatdetectionoverride) allows.
* **Response.** Optionally, a threat that matches a configured rule, by severity and workspace, stops its workspace through the Provisioner.
:::

:::info Why Worktrace is needed

Kubernetes is an excellent foundation for interactive workspaces — but it was designed to run predictable workloads where operators know in advance what processes, files, and network connections to expect. Standard container security tools (image scanning, behavioral baselines) depend on this predictability.

Interactive workspaces break that assumption. Users run arbitrary commands, install packages, and modify their environment on the fly. There is no golden image baseline to compare against, workloads change continuously, and operations that would be anomalous in a production pod — installing system software, running network tools — are routine developer activity.

Worktrace is built specifically for this environment, combining rule-based detection of known attack signatures with behavioral anomaly detection that adapts to the unpredictable nature of interactive sessions.

:::

## Pipeline architecture

Worktrace processes kernel events through four layers: event ingestion, event routing, detection pipelines, and output processing.

The ingestion layer connects to Tetragon over gRPC, enriches each event with workspace context (resolving pod metadata to a specific user workspace, including processes of containers started inside the workspace), and passes it to the direct and behavioral pipelines. Routing is non-blocking — if a pipeline's input channel is full, the event is dropped rather than stalling ingestion.

Three pipelines detect threats:

* **Direct pipeline** — matches events against [detection rules](./detection-rules.md) and emits immediate threats for high-confidence matches.
* **Correlation pipeline** — assembles the suspect events the direct pipeline emits into [multi-step attack paths](./attack-paths.md), emitting a threat only when the full sequence is observed within a time window.
* **Behavioral pipeline** — builds a frequency baseline across workspace activity and flags statistically rare events. See [Behavioral Detection](./behavioral-detection.md).

The detector publishes every threat to NATS as soon as it is found. Deduplication, severity, storage and response happen once, in the controller, which sees the threats of all nodes.

