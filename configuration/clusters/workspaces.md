---
sidebar_position: 3
title: Workspaces in Clusters
see_also:
  - label: Workspaces in Clusters (architecture)
    href: /architecture/clusters/workspaces
  - label: Workspaces in a Cluster (User Guide)
    href: /user-guide/clusters/workspaces
---

# Workspaces in Clusters

Owners can run workspaces in their clusters, standalone or injected into a workload; see [Workspaces in a Cluster](/user-guide/clusters/workspaces). It's off by default, and the Console then offers no clusters for workspaces. Turn it on in `provisioner.clusters.workspaces`:

```yaml
provisioner:
  clusters:
    workspaces:
      enabled: true
      apiServerURL: https://k8shell.example.com   # the Console's address, as the workers reach it
      apiServerAddress: 10.10.0.30                # only for an installation at a private address
      apiServerCA: |                              # only for a certificate from a private CA
        -----BEGIN CERTIFICATE-----
        ...
        -----END CERTIFICATE-----
```

<StandardInlineTable data={`
columns:
  - header: Value
    width: 180px
  - header: Set it to
rows:
  - - "\`apiServerURL\`"
    - "Where \`k8shelld\` in a cluster reaches the API Server, for the user's git credentials, profile and sessions: usually the Console's public HTTPS URL. The API Server's in-cluster name doesn't resolve in a user's cluster. Empty: workspaces in clusters run without the API Server."
  - - "\`apiServerCA\`"
    - "The PEM CA bundle of the installation's certificate, when it comes from a private CA. The workspaces trust it besides the system's CAs."
  - - "\`apiServerAddress\`"
    - "The IPv4 address of \`apiServerURL\`'s host as the workers reach it, when the installation is at a private address. The workers' firewall rejects private addresses otherwise: with it, the host agents let the workers connect to it on the URL's port, and the workspaces resolve the host to it."
  - - "\`accessCallers\`"
    - "The service accounts that may connect to workspaces in clusters. Leave it empty for the SSH Proxy and the API Server."
`} />

The workspaces' images are pulled by the clusters' workers, with a copy of the workspaces' image pull secret: the machines must reach the registry. Who may create workspaces in a cluster is decided by [`cluster:workspace`](/architecture/authz/domain-workspace#clusterworkspace): by default its owner with the role `cluster-standalone` or `cluster-inject`, and organization administrators and administrators on the owner's behalf. The owner needs the role for the workspace's mode in any case. How it works is in [Workspaces in Clusters](/architecture/clusters/workspaces).
