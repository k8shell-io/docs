---
sidebar_position: 2
title: Quick Start
---

# Quick Start

Install k8shell on a Kubernetes cluster in a few minutes with the quickstart script. It finds out what your Kubernetes user may do, proposes the installation that fits, checks the cluster, generates the keys and passwords, installs the newest 2.x version of the chart from ghcr.io, and prints how to connect over SSH and to the Console.

Check the [prerequisites](index.md#prerequisites) first: a default StorageClass and an ingress controller in particular.

## 1. Run the script

```bash
curl -sSfL https://get.k8shell.io | bash
```

Or download it first to inspect it:

```bash
curl -sSfL https://get.k8shell.io -o k8shell-quickstart.sh
chmod +x k8shell-quickstart.sh
./k8shell-quickstart.sh --dry-run    # show the plan and the values, install nothing
./k8shell-quickstart.sh
```

### Installation mode

The script checks your permissions and proposes one of three modes; `--mode` chooses another:

<StandardInlineTable data={`
columns:
  - header: Mode
    width: 160px
  - header: When
    width: 260px
  - header: What you get
rows:
  - - "\`full\`"
    - "You may create cluster-wide RBAC and namespaces, for example as a cluster administrator."
    - "Organizations, each with its own workspace namespace, node pools, and node usage (with metrics-server)."
  - - "\`no-cluster-rbac\`"
    - "You may create namespaces, but no cluster-wide RBAC."
    - "A single organization and no node information. The script creates the namespaces."
  - - "\`namespace-admin\`"
    - "You have Kubernetes' \`admin\` role in existing namespaces."
    - "A single organization in your namespaces, no node information, and no organization quota or live resize unless you may grant them."
`} />

See [Permissions and minimal installations](permissions.md) for what each mode turns off and why.

### The plan

Before changing anything, the script checks the cluster and shows a plan:

```
  Kubernetes user    : admin@cluster
  Permissions        : cluster RBAC yes, create namespaces yes, read nodes yes
  Mode               : full (proposed: you may create cluster-scoped RBAC and namespaces)
  Organizations      : on
  Node pools         : on
  Node usage         : on
  Organization quota : on
  Live resize        : on
  Helm action        : install
  Chart              : oci://ghcr.io/k8shell-io/charts/k8shell 2.1.0
  Images             : public registry
  Architectures      : nodes amd64; k8shell's images support them
  Storage            : standard (the default StorageClass)
  Release namespace  : k8shell-system
  Target namespace   : k8shell-workspaces
  Workspace namespace: k8shell-workspaces-default
  Namespaces         : k8shell-system (will be created) k8shell-workspaces (will be created)
  Web UI             : https://192.0.2.10.nip.io (IngressClass nginx)
  SSH NodePort       : enabled (port 30022)
  SSH proxy key      : ~/k8shell-quickstart/server-key.pem (will be generated)
  JWT signing key    : ~/k8shell-quickstart/jwt-key.pem (will be generated)
  Admin user         : admin (sudo enabled, shell: /bin/bash)
  Admin SSH key      : ~/.ssh/id_ed25519.pub
  Admin web password : ~/k8shell-quickstart/admin-password (will be generated)

Proceed with installation? [y/N]
```

In `full` mode each organization's workspaces run in their own namespace, `<target namespace>-<organization>`, starting with the `default` organization. The checks cover the images' architectures against the nodes', a default StorageClass, the Console's address answering through the ingress controller, and a free SSH NodePort. When one fails, the plan lists it as a warning and the script doesn't install.

The admin user's SSH key is the first of `~/.ssh/id_rsa.pub`, `~/.ssh/id_ed25519.pub` and `~/.ssh/id_ecdsa.pub`; without one, the script generates a key pair in `~/k8shell-quickstart`.

### What the script keeps

The script keeps the keys and passwords it generates in `~/k8shell-quickstart` (`K8SHELL_QUICKSTART_DIR`): the SSH Proxy's host key, the JWT signing key, the passwords of the database, NATS and the admin user, and the values of the chosen mode. Running the script again **upgrades** the same installation with them.

:::note Why keys are generated outside the cluster
The SSH host key and the JWT signing key must stay the same across upgrades: a new host key makes SSH clients report a host key mismatch, and a new signing key makes the services reject the tokens already issued. So the script generates them once, keeps them locally, and gives them to the chart as values.
:::

It then installs the chart with `helm upgrade --install --wait` and waits until everything runs, up to 10 minutes (`--timeout`): PostgreSQL and a three-server NATS cluster start too. If something doesn't start in time, it lists the pods that aren't ready.

### Options

<StandardInlineTable data={`
columns:
  - header: Option
    width: 240px
  - header: Description
rows:
  - - "\`-m\`, \`--mode MODE\`"
    - "\`full\`, \`no-cluster-rbac\` or \`namespace-admin\`. Default: proposed from your permissions."
  - - "\`-v\`, \`--version VERSION\`"
    - "Chart version. Default: the newest 2.x."
  - - "\`-c\`, \`--chart REF\`"
    - "Chart to install: an OCI reference or a local chart directory."
  - - "\`-f\`, \`--values FILE\`"
    - "Additional values file, applied last. Repeatable."
  - - "\`-y\`, \`--yes\`"
    - "Don't ask for confirmation."
  - - "\`--dry-run\`"
    - "Show the plan and the values, install nothing."
  - - "\`--registry HOST\`"
    - "A private registry mirror of the images, with credentials (\`--registry-username\`, \`--registry-password\`, or \`K8SHELL_REGISTRY_USERNAME\` and \`K8SHELL_REGISTRY_PASSWORD\`). Default: public images on ghcr.io."
  - - "\`-n\`, \`--namespace NS\`"
    - "Release namespace. Default: \`k8shell-system\`; in \`namespace-admin\` mode, your context's namespace."
  - - "\`-t\`, \`--target-namespace NS\`"
    - "The Provisioner's target namespace, the prefix of the organizations' namespaces (at most 22 characters). Default: \`k8shell-workspaces\`; in \`namespace-admin\` mode, the release namespace."
  - - "\`-w\`, \`--workspace-namespace NS\`"
    - "Namespace of the workspaces with a single organization. Default: \`<target namespace>-default\`; in \`namespace-admin\` mode, the target namespace."
  - - "\`--node-port PORT\`, \`--disable-node-port\`"
    - "Expose SSH on a NodePort (default \`30022\`), or not."
  - - "\`--ingress-class CLASS\`"
    - "IngressClass of the Console. Default: the cluster's default class, or the only one."
  - - "\`--host HOST\`, \`--web-scheme SCHEME\`"
    - "Host name and scheme of the Console. Default: \`https://<node-ip>.nip.io\`."
  - - "\`--disable-web\`"
    - "Don't set up the Console's host and class."
  - - "\`--timeout DURATION\`"
    - "How long to wait for k8shell to start. Default: \`10m\`."
`} />

## 2. Connect over SSH

At the end, the script prints the exact commands. SSH into the sample `ubuntu` workspace as `admin`:

```bash
ssh -p 30022 -i ~/.ssh/id_ed25519 admin~ubuntu@<node-ip>
```

Without the NodePort, forward the SSH Proxy's port first:

```bash
kubectl port-forward svc/ssh-internal 2222:22 -n k8shell-system
ssh -p 2222 -i ~/.ssh/id_ed25519 admin~ubuntu@127.0.0.1
```

:::tip Username format
k8shell uses `user~workspace` as the SSH username. `admin~ubuntu` means: authenticate as `admin` and connect to the `ubuntu` workspace. See [User String](/architecture/overview/user-string) for more details.
:::

## 3. Open the Console

Open the Console's address from the script's output, for example `https://192.0.2.10.nip.io`, accept its certificate if it is self-signed, and sign in as `admin` with the password in `~/k8shell-quickstart/admin-password`.

:::note
On a quickstart installation, the connection details the Console shows for SSH and VS Code use a placeholder domain until `apiServer.workspaces.sshDomain` and `frontendHost` are set ([k8shell#21](https://github.com/k8shell-io/k8shell/issues/21)). Use the commands the script printed instead.
:::

## Local and arm64 clusters

k8shell runs natively on arm64, including clusters on Apple Silicon Macs. A local cluster needs a default StorageClass and an ingress controller listening on the nodes, for example Traefik:

```bash
helm repo add traefik https://traefik.github.io/charts
helm install traefik traefik/traefik -n traefik --create-namespace \
  --set ingressClass.isDefaultClass=true --set deployment.kind=DaemonSet \
  --set ports.web.hostPort=80 --set ports.websecure.hostPort=443 \
  --set 'tolerations[0].key=node-role.kubernetes.io/control-plane' \
  --set 'tolerations[0].operator=Exists' --set 'tolerations[0].effect=NoSchedule'
```

On clusters running in local virtual machines, a LoadBalancer service gets no address, so use host ports as above.

## Next steps

- [Expose the SSH Proxy](/configuration/basic-configuration/exposing-ssh-proxy) with a LoadBalancer or an ingress.
- [Add users](/configuration/basic-configuration/adding-users) and connect an [identity provider](/architecture/identity/providers).
- [Add blueprints](/configuration/basic-configuration/adding-blueprints), and configure [storage](/configuration/basic-configuration/configuring-storage) and [Podman](/configuration/basic-configuration/configuring-podman).
- See the [values reference](/configuration/helm-charts) for every chart value.
