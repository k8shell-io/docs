---
sidebar_label: SSH Shield
title: SSH Shield
see_also:
  - label: "Signing In over SSH"
    href: /user-guide/workspaces/connecting/authentication
---

# SSH Shield

SSH Shield protects the k8shell SSH entry point from brute-force attacks and automated credential-stuffing bots. It receives the failed SSH logins reported by the SSH Proxy, counts them per client IP address, and blocks offending addresses at the network layer, before they reach the cluster.

The diagram below shows SSH Shield and its integration points.

![SSH Shield architecture](diagram:drawings/ssh-shield-architecture.diagram.yaml)

The following list outlines how a failed login leads to a blocked address.

:::NumberedList
* **Connection.** An SSH client connects to the entry point: a Linux host in front of the cluster, whose firewall drops traffic from blocked addresses before anything else sees it.
* **Forwarding.** The entry point forwards the connection, through the load balancer, to the SSH Proxy, which learns the real client address from the PROXY protocol and authenticates the user with Identity. See [IP Address Protection](/architecture/ssh-proxy/ip-protection).
* **Failure events.** When authentication fails, the SSH Proxy publishes an event to NATS with the client IP, the username, and the reason.
* **Evaluation.** SSH Shield counts the failures of each address within a time window, and bans an address that reaches the threshold, for longer each time it is banned again. Its state is kept in NATS, so all replicas share it and it survives restarts. See [Blocking](blocking.md).
* **Blocking.** SSH Shield asks its [firewall plugin](blocking.md#firewall-plugins) to block the address for the ban's duration. The `nfgate` plugin adds it to an `nftables` set on the entry point host.
:::

Other services can also report failures to SSH Shield directly over gRPC (`ReportFailedLogin`), with the same fields as the NATS event; the answer says whether the address is now blocked, and for how long.

SSH Shield is optional: the Helm chart deploys it with `sshShield.enabled`, and it needs NATS. The SSH Proxy must publish its failures (`sshProxy.publishSshFailures.enabled`). Plugins for the managed firewalls of cloud providers are on the roadmap; today `nfgate` is the only plugin.
