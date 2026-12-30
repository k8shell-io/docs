---
sidebar_position: 6
title: Access
see_also:
  - label: "Terminal and Files"
    href: /user-guide/workspaces/workspace-home/terminal-and-files
  - label: "Applications"
    href: /user-guide/workspaces/workspace-home/applications
---

# Access

Workspace access covers how tools in the workspace authenticate to other services, and which network traffic the workspace may send and receive.

## Credential helpers

Tools in the workspace authenticate through credential helpers that `k8shelld` configures at startup, so users don't manage credentials and no long-lived secrets are stored in the workspace:

- **Kubernetes**: `kubectl`, `helm` and other clients get a short-lived token for a service account when they need one. The service account is not mounted into the pod; an administrator creates it and its RBAC, and the user adds a Kubernetes credential that names it.
- **Container registries**: Docker and Podman get registry credentials on demand.
- **Git**: git gets a token for the user's repositories. Users onboarded through GitHub get one automatically.

When the blueprint sets `credentials: proxy`, these tools send their requests through the API Server, which adds the credentials, so that programs in the workspace can use but not read them. See [Credential proxies](/architecture/identity/credential-helpers#credential-proxies).

How credentials are stored and resolved is described in [Credential Helpers](/architecture/identity/credential-helpers).

## SSH Keys

Workspaces support SSH agent forwarding, which lets users use the SSH keys on their own machine, for example for git over SSH, without copying private keys into the workspace.

## Network policy

Network policies control traffic between the workspace pod and other endpoints. They are defined in the blueprint under the `network` key (see [Blueprint](/architecture/provisioner/blueprint#network) for the fields) and rendered as Kubernetes NetworkPolicy resources that select the workspace's own pod by its `k8shell.io/organization` and `k8shell.io/canonical-id` labels. Standalone workspaces of different organizations also run in different namespaces. Administrators can change the class, internet access and egress rules of a running workspace; provisioning it again goes back to the blueprint's.

Injected workspaces get no network policy of their own: they use the network of the workload's pod.

### Network policy classes

The `networkPolicyClass` field selects a predefined policy. When omitted, the class is `workspace`. Every class except `system` allows:

- traffic from and to the SSH Proxy and the API Server;
- egress to the internet, unless the blueprint limits it (see [Internet access](#internet-access)), but not to private address ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`);
- egress to the cluster DNS, and to the Kubernetes service range `10.96.0.0/12`, so clients such as `kubectl` reach the Kubernetes API.

Beyond that, each class allows traffic to and from other workspaces of the same organization:

<StandardInlineTable data={`
columns:
  - header: Class
    width: 150px
  - header: Allows traffic with
rows:
  - - "\`workspace\`"
    - "Workspaces built from the same blueprint, and incoming traffic from the organization's \`system\` workspaces. The default."
  - - "\`user\`"
    - "The same user's other workspaces, and incoming traffic from the organization's \`system\` workspaces."
  - - "\`organization\`"
    - "All workspaces of the organization."
  - - "\`isolated\`"
    - "No other workspace."
  - - "\`system\`"
    - "Any namespace and any address, in both directions; internet access can still be limited. For trusted, platform-level workspaces. On a cluster with Cilium, a \`CiliumNetworkPolicy\` also allows traffic to and from outside the cluster."
`} />

Example:

```yaml
network:
  networkPolicyClass: user
```

### Internet access

The `internet` field decides what a workspace may reach on the internet. It applies to every class, including `system`, and leaves private addresses to the class and the egress rules:

<StandardInlineTable data={`
columns:
  - header: Value
    width: 150px
  - header: The workspace reaches
rows:
  - - "\`allow\`"
    - "Any public address. The default."
  - - "\`deny\`"
    - "No public address."
  - - "\`allowlist\`"
    - "Only the domains in \`allowEgressToDomains\`. Needs Cilium as the cluster's network plugin."
`} />

```yaml
network:
  networkPolicyClass: isolated
  internet: allowlist
  allowEgressToDomains:
    - pypi.org
    - "*.pythonhosted.org"
```

`*.example.com` covers every name below `example.com`, at any depth, but not `example.com` itself; list both when both are needed.

With `deny` and `allowlist`:

- **DNS** resolves only cluster names and, with an allowlist, the listed domains, so a lookup can't carry data out either.
- **`allowEgressToCIDRs`** may hold only private ranges. A blueprint with a public one is refused.
- **Open connections** to addresses that are no longer allowed are cut when the access of a running workspace changes.

Limits to know about:

- **Shared addresses:** an allowlist permits the IP addresses that a listed domain resolves to. Other sites served from the same address, as on a content delivery network, can be reached too.
- **Without Cilium:** `allowlist` is refused, and `deny` blocks traffic but not DNS lookups. The workspace's Network tab then shows a warning.
- **Injected workspaces and workspaces in a user's cluster:** k8shell applies no network policy there, so a blueprint with `deny` or `allowlist` is refused.
- **Repository blueprints:** a `.k8shell` file can't set `internet` or `allowEgressToDomains`; they come from the blueprint it is based on.

An authorization policy can set the internet access for chosen users, organizations or blueprints, whatever the blueprint says; see [Workspace](/architecture/authz/domain-workspace#limit-internet-access). It is applied when the workspace is created, and can't be changed on the running workspace afterwards.

### Egress to CIDRs

The `allowEgressToCIDRs` field lists CIDR ranges the workspace may also reach, typically private addresses that the classes leave out, such as on-premises services or databases:

```yaml
network:
  networkPolicyClass: user
  allowEgressToCIDRs:
    - 192.168.1.0/24    # on-prem database subnet
```

The ranges are added to the policy of the class.

### Egress to pods

The `allowEgressToPods` field lists label selectors for pods the workspace may also reach, in any namespace. Each entry is a map of labels that must all match:

```yaml
network:
  networkPolicyClass: user
  allowEgressToPods:
    - app: prometheus
      role: server
    - app: jaeger
```

The first rule allows egress to pods with both labels `app=prometheus` and `role=server`. The second rule allows egress to any pod with the label `app=jaeger`.

## Web proxy

A workspace can publish one TCP port through the web proxy of the API Server, at `<port>--<workspace>.<domain>`, for example a web application under development. Its owner can always reach it; the blueprint's `network.webProxy.allowedRoles` lists the roles that may reach it as well. An optional alias gives it a friendlier name, unique in the organization. See [Blueprint](/architecture/provisioner/blueprint#network) for the fields.
