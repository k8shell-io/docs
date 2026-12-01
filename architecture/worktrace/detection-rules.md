---
sidebar_position: 2
see_also:
  - label: "Threats (Administration)"
    href: /user-guide/administration/monitoring/threats
---

# Detection Rules

Detection rules are the primary mechanism for identifying known attack signatures. They are defined declaratively in YAML files, kept in a ConfigMap that the Worktrace controller watches. The controller validates each new rule set, keeps serving the previous one if it is invalid, and serves a valid one to the detectors once Tetragon has the matching TracingPolicy, so a rule change needs no restart.

## Rule files

Each rule file belongs to one **category**, which groups the rules by the kind of attack they detect. The categories are what the per-workspace detection decision (the `threat:detect` obligation) selects:

<StandardInlineTable data={`
columns:
  - header: Category
    width: 290px
  - header: Detects
rows:
  - - "\`container-escape\`"
    - "Breaking out of the workspace container to the node."
  - - "\`privilege-escalation-and-kernel\`"
    - "Gaining root or kernel access, such as loading kernel modules."
  - - "\`credential-access\`"
    - "Reading secrets, tokens and password files."
  - - "\`reverse-shells-and-execution\`"
    - "Reverse shells and suspicious code execution."
  - - "\`persistence\`"
    - "Surviving restarts, such as cron jobs or changed startup files."
  - - "\`defense-evasion\`"
    - "Hiding activity, such as clearing logs or tampering with tracing."
  - - "\`discovery\`"
    - "Exploring the cluster and the node."
  - - "\`lateral-movement-and-network\`"
    - "Reaching other workloads or suspicious network activity."
  - - "\`cryptomining\`"
    - "Cryptocurrency miners."
`} />

```yaml
category: container-escape
rules:
  - id: "nsenter-full-escape"
    name: "Container escape via nsenter"
    report: true
    confidence: 0.95
    process: ["nsenter"]
    args_groups:
      - ["--target 1", "-t 1"]
      - ["--mount", "-m"]
attack_paths:
  - id: "dind_escape_device_mount"
    name: "DinD escape via device mount"
    time_window: "10m"
    rules: ["dind-mknod-dev", "dind-mount-host-block-device"]
```

A rule or field the engine doesn't know rejects the whole rule set, so a condition can never be silently ignored and widen a rule.

## Rule fields

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`id\`"
    - "Unique identifier, used in attack paths, rollouts and threat records."
  - - "\`name\`, \`description\`"
    - "What the rule detects, shown with its threats."
  - - "\`confidence\`"
    - "How strongly a match indicates malicious intent, from 0 to 1. The controller derives a threat's severity from it: \`critical\` from 0.85, \`high\` from 0.7, \`medium\` from 0.5, else \`low\`."
  - - "\`report\`"
    - "When \`true\`, a match is a threat on its own. When \`false\`, it only feeds [attack paths](/architecture/worktrace/attack-paths), for events that matter only in combination with others."
  - - "\`global\`"
    - "When \`true\`, the rule is also evaluated for events without a workspace. See [Global rules](#global-rules)."
`} />

A rule matches on one of three kinds of event: a process starting, a file being opened, or a system call.

### Process patterns

Process rules match on `process_exec` events:

- **`process`**: the executed binary. A bare name matches the binary's name exactly (`python3` also matches `python3.12`); a value with `/` is a path prefix; a value with `*` or `?` is a glob over the whole path.
- **`parent`**: the parent binary, with the same syntax. When a process replaces itself without forking, Tetragon reports the replaced image as the parent, so shellcode that execs `/bin/sh` from Python shows `sh` with parent `python3`.
- **`args`** (with `args_match: all` or `any`): substrings the arguments must contain. **`args_groups`**: one substring from each group. **`args_only`**: nothing but the listed arguments, no arguments included.
- **`cwd`**: the working directory.

### File patterns

File rules match the paths of files opened, observed through the `fd_install` kernel hook, which captures both reads and writes. Paths support glob wildcards and match at path component boundaries.

```yaml
rules:
  - id: "sa-token-read"
    report: false
    confidence: 0.70
    file: ["/var/lib/kubelet/pods/*/volumes/kubernetes.io~secret/*/token"]
```

### Syscall patterns

Syscall rules match system calls by name, with optional checks of their arguments by index: an argument must equal one of the `values`, or, with `match: contains_any`, contain one of them. `field` selects a decoded part of an argument, such as the type of a file (`filetype`) or the port and address family of a socket address. Tetragon `selectors`, such as `matchBinaries`, filter events in the kernel already. Syscall rules catch an attack's behavior even when the tool used for it is renamed.

```yaml
rules:
  - id: "mknod-block-device"
    report: true
    confidence: 0.80
    syscall:
      name: ["sys_mknodat"]
      args:
        - index: 2
          field: filetype
          values: ["block"]
```

This rule fires when a process creates a block device node, a key indicator of a privileged container being prepared to mount a node's disk.

### Exclusions

`exclude_process`, `exclude_parent`, `exclude_args` and `exclude_path` keep a rule from matching known legitimate activity, for example a package manager writing to a system directory.

## Rollout

A rule set can be rolled out in phases with a `rollout.yaml` file next to its rules. Every rule stays loaded, so attack paths can still complete, but each rule, attack path or category gets a mode:

- **`alert`**: matches are reported as threats.
- **`shadow`**: matches are recorded as shadow threats, without alerting, to measure false positives before alerting on them.
- **`disabled`**: the rule is not evaluated.

```yaml
rollout:
  default: shadow
  alert:
    categories: [container-escape]
    rules: [read-etc-shadow]
  disabled:
    rules: [pa-runtime-curl-unix-socket]
```

A rule takes the mode of its ID if listed, else of its category, else the default. Without a rollout file, everything alerts. The per-workspace detection decision only selects categories; whether they alert or run in shadow mode stays with the rollout.

## Rule-driven event capture

A distinctive property of Worktrace is that the detection rules determine not only what is detected but also what the kernel observes. The controller generates the Tetragon TracingPolicy — the eBPF configuration specifying which kernel functions to instrument — from the rule set, with one selector per rule, and applies it whenever the rules change. Binary selectors from the rules are carried into the policy, so filtering happens in eBPF before events reach user space, and Tetragon is asked only for the events of workspaces.

This eliminates two failure modes that arise when instrumentation and detection are managed separately:

- If a rule references a system call not covered by the TracingPolicy, the rule silently produces no matches.
- If a rule is removed but its hook remains in the TracingPolicy, resources are wasted on events that no rule will evaluate.

Because detectors only get a rule set once its policy is in place, the instrumentation is always aligned with the active detection logic.

## Global rules

Tetragon enriches events with Kubernetes metadata by resolving cgroup membership. Processes of containers started inside a workspace, for example by the Podman sidecar, are attributed to the workspace through their parent processes. Events that still can't be attributed to any workspace carry no pod context.

Rules marked `global: true` are evaluated against all events, including those without a workspace. When a global rule matches an unattributed event, the resulting suspect event is broadcast to the correlation state of all active workspaces. This allows an orphan event — such as a `mount` call from an inner container — to complete an attack path in whichever workspace already has the other required rules matched.

To reflect the reduced attribution certainty, correlated threats involving global rule matches receive a reduced confidence score relative to fully attributed paths.
