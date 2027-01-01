---
sidebar_label: Workspaces
title: Workspaces and the Gateway
sidebar_position: 2
see_also:
  - label: "Workspace Access"
    href: /architecture/workspace/access
---

# Workspaces and the Gateway

Whether a workspace uses the [Gateway](index.md) is decided by its `credentials` setting:

<StandardInlineTable data={`
columns:
  - header: Setting
    width: 120px
  - header: Tools in the workspace
  - header: What the workspace holds
rows:
  - - "\`proxy\`"
    - "Their requests go through the Gateway, which adds the credential."
    - "Its access token, which can't read a credential."
  - - "\`helpers\`"
    - "Get the credential from a [credential helper](/architecture/identity/credential-helpers) and connect to the service themselves."
    - "Its access token, which can read the user's credentials."
`} />

The setting comes from, in order:

- **A policy**: the obligation [`patch:/credentials`](/architecture/authz/domain-workspace#keep-credentials-out-of-workspaces), whatever the blueprint says;
- **The platform blueprint**: its field [`credentials`](/architecture/provisioner/blueprint#platform-blueprint-fields); a `.k8shell` file can't set it;
- **The installation**: the chart value [`provisioner.credentials`](/configuration/helm-charts/service-values#provisioner);
- **The default**: `proxy`, or `helpers` for workspaces that can't use the Gateway: those in a user's [cluster](/architecture/clusters/workspaces), and all of them when the Gateway isn't installed.

A workspace that can't use the Gateway but gets `proxy` from one of the first three runs without the stored credentials, and the provisioning log says so.

A workspace keeps the setting it was created with, also when it is stopped and started.

## With Cilium

On a cluster with Cilium, the chart value [`gateway.redirect.enabled`](/configuration/helm-charts/service-values#gatewayredirect) makes Cilium redirect the workspaces' connections. Programs use the services' normal addresses, and nothing has to be set up for them. It happens on the node, outside the workspace, so no program in the workspace can change it, not even as root.

![Redirect with Cilium](diagram:drawings/gateway-redirect.diagram.yaml)

:::NumberedList
* **Policy.** The Provisioner gives each workspace a Cilium network policy with the hosts the user has credentials for and the user's clusters. It follows changes within about 20 seconds.
* **Connection.** A program connects to the service. Cilium knows from the DNS answers which addresses belong to the hosts in the policy. A program that uses a fixed address without asking DNS gets no credential.
* **Redirect.** Connections to these hosts go to Envoy, the proxy in Cilium. All others go out directly, as the [network policy](/architecture/workspace/access#network-policy) allows.
* **Tunnel.** Envoy passes the connection to the Gateway, still encrypted, with the pod's address, the address the program connected to and a secret only the two share. The Gateway accepts tunnels only from Cilium's node addresses with this secret, so a workspace can't pretend to be another one.
* **Service.** The Gateway ends the TLS connection, finds the workspace by the pod's address and sends the request on with the credential, as described in [Credential Gateway](index.md).
:::

What this means for the programs in the workspace:

- **TLS**: the Gateway answers with a certificate of its own certificate authority. Workspaces trust it, and so do the containers and image builds of the [Podman sidecar](/architecture/workspace/podman-sidecar).
- **Requests no credential covers**: go on unchanged to the address the program connected to, if the workspace's [network policy](/architecture/workspace/access#network-policy) allows the host; otherwise they are refused.
- **Kubernetes clients**: `~/.kube/config` has a context for each Kubernetes credential of the user. The token in it, `k8shell-credential:<namespace>`, is only the name of the credential to use.

[Injected](/architecture/provisioner/workload-injection) workspaces share the pod of a workload and are not redirected; they use the Gateway as described next.

## Without Cilium

Without the redirect, `k8shelld` points the tools it knows at the Gateway. They authenticate with the workspace's [personal access token](/architecture/identity/tokens):

- **git**: a rule in git's system-wide configuration for each git credential, `url.<gateway>/git/github.com/.insteadOf https://github.com/`. Repositories keep their `https://` addresses.
- **Docker / Podman**: the [Podman sidecar](/architecture/workspace/podman-sidecar) uses `k8shelld` on `127.0.0.1:2823` as its HTTPS proxy. For registries with a credential, `k8shelld` ends the TLS connection and forwards the requests to the Gateway; Podman trusts its certificate authority, which is made for this one workspace. Other hosts are passed through untouched.
- **Kubernetes clients**: `~/.kube/config` has a context for each Kubernetes credential of the user, with the address `https://127.0.0.1:2823`, where `k8shelld` forwards the requests.

Other programs get no credential: `curl`, `skopeo`, a git library that doesn't read git's configuration, or HTTP credentials.

<StandardInlineTable data={`
columns:
  - header: Works for
  - header: With Cilium
    width: 170px
  - header: Without Cilium
    width: 170px
rows:
  - - "git over HTTPS"
    - "Yes"
    - "Yes"
  - - "Docker / Podman in the sidecar"
    - "Yes"
    - "Yes"
  - - "\`kubectl\`, \`helm\` and others with the kubeconfig"
    - "Yes"
    - "Yes"
  - - "Any other program, for git and registries"
    - "Yes"
    - "No"
  - - "HTTP credentials"
    - "Yes"
    - "No"
`} />

## Users' clusters

`kbox cluster use` adds a context for the user's [cluster](/architecture/clusters/). Its requests go through the Gateway, which adds the cluster's admin credential.

- **With Cilium**: the context has the cluster's own address, which Cilium redirects as above. The token in it, `k8shell-cluster:<id>`, is only a name. A new cluster is redirected within about 20 seconds.
- **Without Cilium**: the context leads to `k8shelld`, `https://127.0.0.1:2823/k8shell/clusters/<id>`, which forwards the requests. Its token is accepted only there and only until the workspace restarts. The address works in the workspace itself, not in containers started in it.

## Limits

- **Use is not prevented.** A program in the workspace can do with a credential what the user could; give the credential only the rights the work needs.
- **Kubernetes roles.** A service account that may read Secrets or create tokens, as with the built-in role `edit`, lets the workspace read those; use a narrower role.
- **Users' clusters.** The workspace has admin rights there, so it can create a lasting credential for the cluster.
- **Internet access.** The Gateway makes the connections, so the workspace reaches the credentials' hosts, for what the credentials cover, even when its internet access is `deny`.
- **Echoed credentials.** An API that repeats the request's headers in its answer shows the credential to the workspace.
- **kbox.** `kbox passwd`, `kbox credentials` and `kbox cluster kubeconfig` are refused, as they would give the workspace a credential.
- **Git.** Only HTTPS addresses are covered, not SSH ones, and Git LFS gets no credential.

With Cilium also:

- **Own kubeconfigs.** A kubeconfig for a user's cluster with the cluster's own certificate authority doesn't work, as the Gateway answers. Use `kbox cluster use`; a user with a token made in the cluster can be added to its context.
- **Own certificate lists.** A program that doesn't use the system's certificates must be told about the Gateway's authority, `/run/k8shell-ca/bundle.pem` in containers. Node.js, Python's `requests` and OpenSSL are set up. In image builds based on Fedora or RHEL, set `CURL_CA_BUNDLE` to that file.
- **Domain allowlists.** When an allowed domain shares its address with a credential's host that isn't on the list, connections to the allowed domain can be refused; add both to the list.
- **Cilium restarts.** While the Cilium agent of a node restarts, new connections to redirected hosts fail there for a few seconds.

Without Cilium also:

- **Tokens in tools.** Tools that need a token of their own, such as `gh`, get none. With Cilium, an HTTP credential and [a placeholder](/user-guide/workspaces/working/git-and-credentials#programs-that-insist-on-a-token) work.
- **Builds.** A build step that contacts a registry with a credential itself, for example with `curl`, doesn't trust `k8shelld`'s certificate.
