---
sidebar_position: 1
title: Installation
---

# Installation

k8shell is installed with one Helm chart, `oci://ghcr.io/k8shell-io/charts/k8shell`, which deploys the whole platform from public images on ghcr.io: the SSH Proxy, Identity, Authz, the Provisioner, the API Server, the Session service and the Console, together with PostgreSQL and NATS. SSH Shield and the GitHub and Google identity providers are optional parts of the same chart. See the [Architecture](/architecture/overview/) for what each service does.

There are three ways to install it:

- **[Quick Start](quickstart.md)**: a script that checks your cluster and your permissions, generates the keys and passwords, and installs k8shell in a few minutes. The recommended way to start.
- **[Helm](helm-install.md)**: install the chart yourself, with your own values, for example from a GitOps repository.
- **[Permissions and minimal installations](permissions.md)**: what to turn off to install k8shell without cluster-wide permissions, for example as a namespace administrator.

To move an existing installation to a new release, see [Upgrading](upgrading.md).

## Prerequisites

<StandardInlineTable data={`
columns:
  - header: Requirement
    width: 200px
  - header: Details
rows:
  - - "Kubernetes cluster"
    - "linux/amd64 or linux/arm64 nodes; every k8shell image is published for both. Changing the resources of a running workspace in place uses in-place pod resize (\`pods/resize\`); on clusters without it, turn it off with \`provisioner.liveResize: false\`."
  - - "Permissions"
    - "Cluster administrator for a full installation. Less is enough for a reduced one, down to Kubernetes' \`admin\` role in existing namespaces, see [Permissions](/installation/permissions)."
  - - "Default StorageClass"
    - "For the volumes of PostgreSQL and NATS, and of workspaces whose blueprints don't name a class. On a local cluster, for example [local-path](https://github.com/rancher/local-path-provisioner)."
  - - "Ingress controller"
    - "For the Console and the API, reachable at the Console's host name, for example through a LoadBalancer address or host ports 80 and 443."
  - - "Tools"
    - "\`kubectl\` and Helm 3 configured for the cluster. The quickstart script also needs \`curl\`, \`openssl\`, \`ssh-keygen\`, and \`htpasswd\`, python3 with \`bcrypt\`, or \`mkpasswd\` to hash the admin password."
  - - "Optional"
    - "[cert-manager](https://cert-manager.io), recommended, for TLS between the services and for the Console's certificate. [Tetragon](https://tetragon.io) for [Worktrace](/architecture/worktrace/)."
`} />

## License

Without a license, k8shell runs in a free tier limited in the number of organizations, users per organization and workspaces per organization. An administrator uploads a license in the Console to lift the limits; the Helm chart can also install one. See [Licensing](/licensing).

## What's next

Once k8shell is running:

- [Expose the SSH Proxy](/configuration/basic-configuration/exposing-ssh-proxy) with a LoadBalancer or an ingress.
- [Add users](/configuration/basic-configuration/adding-users) and connect an [identity provider](/architecture/identity/providers).
- [Add blueprints](/configuration/basic-configuration/adding-blueprints), and configure [storage](/configuration/basic-configuration/configuring-storage) and [Podman](/configuration/basic-configuration/configuring-podman).
- See the [values reference](/configuration/helm-charts) for every chart value.
