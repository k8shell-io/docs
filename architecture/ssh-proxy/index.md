---
sidebar_position: 1
see_also:
  - label: "Connecting over SSH"
    href: /user-guide/workspaces/connecting/
---

# SSH Proxy Service

SSH Proxy provides an SSH protocol interface for SSH-compliant clients, authenticates and authorizes users using identity providers, provisions workspaces for users in a Kubernetes cluster, and transforms SSH protocol communication with workspace processes.

The below diagram shows a high-level architecture with SSH proxy as the core component.

![SSH Proxy architecture](diagram:drawings/ssh-architecture.diagram.yaml)

The following sequence outlines the high-level operations handled by the SSH Proxy during an SSH session.

:::NumberedList
* **SSH Connection.** The user connects to K8shell using a standard SSH client (ssh CLI or an IDE with ssh plugin such as VS Code or IntelliJ). The SSH Proxy accepts the incoming SSH session request. 
* **User Authentication.** The SSH Proxy authenticates the user by calling the [Identity Service](/architecture/identity) over gRPC. The Identity Service integrates with identity providers (GitHub, Google) to verify the user; local users can also authenticate with a password. See [User Discovery and Onboarding](communication-flows#user-discovery-and-onboarding) for more details. 
* **Failed Authentication Event Publishing.** The SSH Proxy publishes information about failed authentication attempts to the NATS middleware for further analysis and automated IP blocking. See [IP Address Protection](ip-protection) for more details.   
* **Authorization.** The SSH Proxy evaluates authorization policies for SSH channels and requests, controlling what actions the user is permitted to perform. See [SSH and Sessions](../authz/domain-ssh.md).
* **Session Management.** The SSH Proxy creates a session record and periodically reports metrics (ingress/egress volumes). When recording is enabled, it streams the session — shell, exec, SFTP, port forwarding, or VS Code terminals — to the Session service, which stores it in asciinema or pcapng format. See [Session Recording](/architecture/session/recording) for more details.
* **Workspace Provisioning.** The SSH Proxy requests the Provisioner to find, start, or create a workspace in Kubernetes. The Provisioner uses Kubernetes APIs for pods, volumes, and networking. See [Workspace Provisioning](communication-flows#workspace-provisioning) for more details. 
* **Interaction.** The SSH Proxy forwards the request to the workspace’s `k8shelld` gRPC API to handle interactive channels such as shell, PTY, port forwarding, and Unix sockets. See [SSH Channels Communication](communication-flows#ssh-channels-communication) for more details. 
:::

## Health checks

The SSH Proxy serves an HTTP health endpoint, `/healthz` (port 8022 in the Helm chart). It returns `200` while the proxy accepts SSH connections and `503` while it shuts down. The endpoint is served by the proxy's main process, so a health check never opens an SSH connection. The chart uses it for the readiness and liveness probes of the SSH Proxy, and can expose it on a NodePort for external load balancers (`sshProxy.nodePort.healthPort`).
