---
sidebar_position: 4
---

# IP Address Protection

The SSH Proxy runs as multiple instances within the Kubernetes cluster. Each instance listens on a TCP port exposed externally as `tcp/22` through a LoadBalancer service. When SSH Proxy receives a new connection, it spawns a child process to handle the connection.

Because of how Kubernetes handles internal networking, the SSH Proxy cannot determine the actual client IP directly from the TCP socket. Instead, it relies on the PROXY protocol, which carries the client’s IP address. This protocol must be injected into the TCP connection by the external load balancer at the entrypoint.

## Publishing failed auth attempts

Because TCP/22 is a common public entry point, it is frequently targeted by automated bots and attackers attempting to gain unauthorized access using various usernames and authentication methods. To mitigate this risk, the external TCP/22 endpoint should be protected with security mechanisms capable of blocking incoming connections once suspicious activity or defined thresholds are detected.

To address this, the architecture is extended with two capabilities: the SSH Shield service and the ability to publish authentication failures. The SSH Proxy publishes details of failed authentication attempts via the NATS messaging middleware, including the client IP address, attempted username, and reason for failure. The SSH Shield subscribes to these events and applies rule-based policies to block malicious connections at the network layer using `nftables`, through its [nfgate](/architecture/ssh-shield/nfgate) plugin on the entry point host. For more details on how SSH Shield blocks the IP addresses, see [SSH Shield service](/architecture/ssh-shield).

Only failures from public IP addresses are published by default. Failures from private addresses, such as an internal network or the cluster itself, are never reported, so they can't get an internal address blocked.

The following diagram illustrates the details of this communication flow.

```mermaid
sequenceDiagram
    autonumber
    participant A as Client
    participant LB as Entry point (LB)
    participant P as SSH Proxy
    participant N as NATS
    participant S as SSH Shield

  note over A,S: Failed Authentication Flow

  A->>LB: SSH connection attempt
  LB->>P: Forward connection
  note right of LB: PROXY protocol: client IP

  P->>P: Parse PROXY protocol to extract client IP
  P->>A: SSH handshake
  A->>P: Authentication attempt

  P-->>A: Authentication fails
  P->>N: Publish failed auth event
  note right of P: Event: client IP, username, reason
  N->>S: Deliver failed auth event
  S->>LB: Block IP (nftables via nfgate)

  note over A,S: Subsequent Connection Attempt (Blocked IP)

  A->>LB: New SSH connection attempt
  LB->>LB: Check firewall rules
  LB-->>A: Connection rejected (IP blocked)
```

## Enabling it

Both parts are off by default. To turn on IP address protection:

1. Set `sshProxy.proxyProtocol: true` in the Helm chart values, and configure the load balancer in front of the SSH Proxy to send the PROXY protocol header.
2. Set `sshProxy.publishSshFailures.enabled: true`. Publishing needs NATS (`nats.enabled: true`).
3. Set `sshShield.enabled: true` and configure its blocking rules, see [SSH Shield](/architecture/ssh-shield).

Point the load balancer's health checks at the SSH Proxy's HTTP health endpoint rather than at port 22, so that health probes don't show up as failed SSH connections. See [Health checks](/architecture/ssh-proxy#health-checks).
