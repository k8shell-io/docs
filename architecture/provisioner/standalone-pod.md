---
sidebar_position: 3
see_also:
  - label: "Creating a Workspace"
    href: /user-guide/workspaces/create
---

# Standalone Pod

In the standalone model the Provisioner creates the workspace as its own pod, by installing the embedded `workspace` Helm chart with the resolved blueprint. The release is installed in the organization's namespace, see [Organization namespaces](#organization-namespaces); in a user's cluster, in its namespace `k8shell-workspaces`, see [Workspaces in Clusters](/architecture/clusters/workspaces#standalone). The chart creates the following Kubernetes resources:

<StandardInlineTable data={`
columns:
  - header: Resource
    width: 200px
  - header: Description
rows:
  - - Pod
    - "The workspace pod: an init container, the main workspace container running \`k8shelld\` as PID 1, and an optional [Podman sidecar](/architecture/provisioner/blueprint#podman)."
  - - Service
    - "A headless Service named after the workspace, for the \`k8shelld\` gRPC port (2822) the SSH Proxy and API Server connect to. It also gives the workspace a DNS name, see [DNS](#dns)."
  - - ConfigMaps
    - "\`<workspace>-k8shelld-config\` with the k8shelld configuration, the blueprint and the user's profile; and the blueprint's files and external files."
  - - Secret
    - "\`<workspace>-pat\`: a personal access token for the workspace, available as \`K8SHELL_PAT_TOKEN\` and mounted at \`/var/run/secrets/k8shell-pat\`."
  - - PersistentVolumeClaims
    - "One PVC per [storage volume](/architecture/provisioner/blueprint#storage) defined in the blueprint."
  - - NetworkPolicy
    - "The [network policy](/architecture/provisioner/blueprint#network) class selected by the blueprint. For the \`system\` class or limited internet access on a cluster with Cilium, also a \`CiliumNetworkPolicy\`."
  - - Certificate
    - "A TLS certificate for the \`k8shelld\` gRPC server, when cert-manager is enabled."
`} />

## Pod metadata

The Provisioner sets labels and annotations on the workspace pod. It uses them to find, filter and manage workspaces. The pod name is the workspace [canonical ID](../overview/user-string.md#canonical-id).

### Labels

<StandardInlineTable data={`
columns:
  - header: Label
    width: 270px
  - header: Description
rows:
  - - "\`k8shell.io/username\`"
    - "Username of the workspace owner."
  - - "\`k8shell.io/organization\`"
    - "Organization of the owner."
  - - "\`k8shell.io/canonical-id\`"
    - "[Canonical ID](/architecture/overview/user-string#canonical-id) of the workspace, \`<username>-<short-hash>\`. Also the Helm release name and the pod name."
  - - "\`k8shell.io/blueprint\`"
    - "Name of the blueprint the workspace was provisioned from."
  - - "\`k8shell.io/blueprint-revision\`"
    - "[Revision](/architecture/provisioner/blueprint-manager#revisions) of that blueprint."
  - - "\`k8shell.io/job-id\`"
    - "ID of the [provisioning job](/architecture/provisioner/provisioning-flow#job-tracking) that created the workspace."
  - - "\`k8shell.io/k8shelld-version\`"
    - "Version of \`k8shelld\` in the workspace."
  - - "\`k8shell.io/network-policy\`"
    - "Network policy class of the workspace."
  - - "\`k8shell.io/hostname\`, \`k8shell.io/subdomain\`"
    - "The workspace's DNS name, see [DNS](#dns)."
  - - "\`k8shell.io/web-proxy\`, \`k8shell.io/web-proxy-alias\`"
    - "Set when the workspace publishes a port through the web proxy, and its alias."
  - - "\`k8shell.io/stop-requested\`"
    - "Set just before the workspace is stopped, so its pod is not reported as failed."
`} />

### Annotations

<StandardInlineTable data={`
columns:
  - header: Annotation
    width: 270px
  - header: Description
rows:
  - - "\`k8shell.io/userstr\`"
    - "The canonical [user string](/architecture/overview/user-string) the workspace was provisioned from, base64-encoded."
  - - "\`k8shell.io/identity\`"
    - "The identity provider and organization of the owner, as \`<provider>/<organization>\`."
  - - "\`k8shell.io/manifest-hash\`"
    - "SHA-256 hash of the resolved blueprint."
  - - "\`k8shell.io/egress-rules\`"
    - "The egress rules applied to the workspace, as JSON."
  - - "\`k8shell.io/internet\`"
    - "The internet access applied to the workspace, as JSON."
  - - "\`k8shell.io/web-proxy-port\`, \`k8shell.io/web-proxy-roles\`"
    - "The port published through the web proxy and the roles allowed to reach it."
  - - "\`k8shell.io/web-proxy-alias-message\`"
    - "Why the workspace has no web proxy alias, when another workspace of the organization holds it."
  - - "\`k8shell.io/schedule-from\`, \`-to\`, \`-stop-grace\`, \`-terminate-grace\`"
    - "The workspace's [schedule](/architecture/provisioner/blueprint#schedule)."
  - - "\`k8shell.io/schedule-warned\`"
    - "Set once the owner has been warned that the workspace expires."
`} />

## Organization namespaces

Each organization's standalone workspaces run in their own namespace, `<targetNamespace>-<organization>`, for example `k8shell-workspaces-acme`. The Provisioner creates the namespace when the organization's first workspace is provisioned, and sets it up again when the organization's settings change and at every Provisioner start:

- labels naming the installation and the organization;
- a RoleBinding that gives the Provisioner its rights for workspaces in the namespace;
- the private registry's pull secret and CA bundle, see below;
- the organization's ResourceQuota, when it has a quota, and a LimitRange that gives default requests and limits to containers that set none, which a quota requires.

When the organization is deleted, its namespace is deleted once it holds no workspaces. When organizations are turned off in the Helm chart (`organizations.enabled: false`), all workspaces run in a single namespace that the chart sets up.

### Registry credentials

When the Provisioner's private registry is configured with a username and password, it creates an image pull secret (`kubernetes.io/dockerconfigjson`) in each organization namespace and sets it as `imagePullSecrets` on the workspace pod, so workspace images can be pulled from a private registry without any manual secret management. Without credentials, the pod relies on the node's pull access.

## DNS

Each workspace has a stable DNS name in the cluster, through its headless Service:

```
<canonical-id>.<namespace>.svc.cluster.local
```

For example, `alice-3b6e5f4.k8shell-workspaces-acme.svc.cluster.local`.

A workspace also gets a hostname and a subdomain. The blueprint can set them (`hostname`, `subdomain`); by default the hostname is the workspace name and the subdomain is the organization. The Provisioner creates a headless Service per subdomain, outside the Helm release, so the workspace is also reachable as `<hostname>.<subdomain>` within its namespace.

These names let users and tools reach a workspace, or another user's workspace if the network policy allows it, by a predictable address.

## Helm

The `workspace` chart is embedded in the Provisioner binary and versioned with it. It can't be used on its own: the Provisioner runs logic before and after each Helm operation (identity resolution, secret injection, labels and status reporting). The Provisioner installs and removes releases with the Helm SDK; no `helm` CLI is involved.

Because each workspace is a standard Helm release, operators can inspect it, or remove it when the normal k8shell flow is unavailable, with the Helm CLI:

```
$ helm list -n k8shell-workspaces-acme
NAME           NAMESPACE                 REVISION  STATUS    CHART
alice-3b6e5f4  k8shell-workspaces-acme   1         deployed  workspace-<version>
bob-bd7395d    k8shell-workspaces-acme   1         deployed  workspace-<version>
```

Each row is one workspace; the release name is its canonical ID.

- `helm get all <name> -n <namespace>`: the full rendered manifest and values.
- `helm uninstall <name> -n <namespace>`: remove a workspace and all its resources.

Stopping a workspace deletes only its pod and keeps the release; starting it again recreates the pod from the release. Provisioning the workspace again (re-provisioning) applies the current blueprint and discards changes made to the running workspace, such as a new size or schedule.
