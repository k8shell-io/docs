---
sidebar_position: 1
---

# IP Blocking

SSH Shield detects malicious IPs from the failed authentication event stream and evaluates them against the detection mechanisms described in this page. Once the decision to block an IP is made, SSH Shield delegates rule installation to a **firewall plugin**. The plugin abstraction decouples detection logic from the underlying firewall technology: today the nftables-based `nfgate` plugin, later also the firewalls of cloud providers.

Failures come from the SSH Proxy's events in NATS, or directly from other services over gRPC (`ReportFailedLogin`). In the Helm chart, the detection settings on this page are set under `sshShield.blocker`, and the state store under `sshShield.stateStore`.

## Detection: sliding window

SSH Shield consumes failed authentication events from NATS. Each event is published by the SSH Proxy when an authentication attempt fails and has the following structure:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 120px
  - header: Type
    width: 100px
  - header: Description
rows:
  - - "\`client_ip\`"
    - "string"
    - "IP address of the connecting client. Used as the key for all hit-counting and blocking decisions."
  - - "\`client_port\`"
    - "int"
    - "Source port of the connecting client."
  - - "\`username\`"
    - "string"
    - "Username supplied during the failed authentication attempt."
  - - "\`timestamp\`"
    - "string"
    - "RFC 3339 timestamp of the failure, as recorded by the SSH Proxy."
  - - "\`failure_info\`"
    - "[]string"
    - "List of failure reason strings from the SSH handshake (e.g. \`User is not onboarded and has no onboarding capability\`)."
  - - "\`proxy_id\`"
    - "string"
    - "Identifier of the SSH Proxy instance that published the event."
`} />

SSH Shield maintains a hit counter per IP address. The counter state is held either in-process or in a shared NATS JetStream KV bucket depending on the configured [state store](#state-store). On each failure event it:

1. Discards timestamps older than the configured `window` duration.
2. Appends the current timestamp.
3. If the number of timestamps within the window reaches `threshold`, the IP is banned and the timestamp list is cleared.

The window slides continuously — isolated failures that do not cluster within the window do not accumulate indefinitely.

## Strike-based ban schedule

Every time an IP is banned its strike count increments. The ban duration is taken from the `banSchedule` list at index `strike - 1`, clamping to the last entry once all slots are exhausted. This produces escalating bans for persistent offenders:

```yaml
banSchedule: [1m, 5m, 15m, 1h, 6h, 24h, 72h]   # the Helm chart's default: 1 minute for the first ban, 72 hours from the seventh
```

When `decreasingThreshold` is enabled, each ban also reduces the threshold for that IP by one (minimum one), so repeat offenders are banned faster with each cycle.

The ban duration is passed to the firewall plugin as `duration_seconds`. For the nfgate plugin this maps to an `nftables` set entry timeout; the kernel removes the entry automatically when it expires.

## Whitelist

Failure events from IPs matching any CIDR in the configured whitelist are silently discarded before the hit counter is consulted. Whitelisted IPs are never banned regardless of failure volume.

```yaml
blocker:
  whitelist:
    - 10.0.0.0/8
    - 192.168.0.0/16
```

## State store

SSH Shield can store per-IP rate-limit state either in-process or in NATS JetStream KV.

<StandardInlineTable data={`
columns:
  - header: Type
    width: 140px
  - header: Description
rows:
  - - "\`memory\`"
    - "In-process state. Fast and zero-dependency, but not shared across instances and lost on restart. Each SSH Shield instance tracks its own hit counts independently."
  - - "\`nats-kv\`"
    - "State stored in a NATS JetStream KV bucket. Shared across all SSH Shield instances, giving accurate hit counting when running multiple replicas, and kept across restarts. The Helm chart's default, with the bucket \`ssh-shield-state\`."
`} />

When using `nats-kv`, the `bucket` field specifies the JetStream KV bucket name. The bucket is created automatically if it does not exist.

## Memory management

SSH Shield holds per-IP state for the duration of the sliding window. Two settings bound state growth:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`gcInterval\`"
    - "How often the garbage collection routine runs."
  - - "\`idleCleanup\`"
    - "Removes state for IPs not seen within this duration."
  - - "\`maxIPState\`"
    - "Hard cap on the number of IP states held in memory. When exceeded, the oldest entries by last-seen time are evicted."
`} />

## Firewall plugins

In the Helm chart, the plugins are configured under `sshShield.plugins`, keyed by plugin type; for nfgate, its address, TLS, timeout and authentication key.

### nfgate plugin

The `nfgate` plugin is used in on-premises setups. In this model, SSH traffic is routed through a Linux host before reaching SSH proxy. `nfgate` runs as a daemon on that Linux host and exposes a gRPC API and SSH Shield calls this API to install blocking rules. See [nfgate](./nfgate.md) for full details on the daemon, its API, and its configuration.

### Cloud provider plugin

:::info Roadmap
Cloud provider firewall plugins are on the roadmap. SSH Shield currently supports on-premises deployments via the nfgate plugin only.
:::

For cloud deployments, SSH Shield will use a cloud provider plugin that translates block decisions into managed firewall API calls (AWS Security Groups, GCP Firewall Rules, Azure NSGs), removing the need for a dedicated entry point host.
