---
sidebar_position: 3
title: Install with Helm
---

# Install with Helm

The [Quick Start](quickstart.md) script is the easiest way to install k8shell. To manage the installation yourself, for example from a GitOps repository, install the chart directly:

```bash
helm upgrade --install k8shell oci://ghcr.io/k8shell-io/charts/k8shell \
  --version 2.1.0 --namespace k8shell-system --create-namespace \
  --values k8shell-values.yaml --wait --timeout 10m
```

The chart installs the whole platform, PostgreSQL and NATS included. See the [prerequisites](index.md#prerequisites).

## Required values

A few values have no default, because they must be generated for each installation and stay the same across upgrades:

<StandardInlineTable data={`
columns:
  - header: Value
    width: 300px
  - header: Description
rows:
  - - "\`provisioner.targetNamespace\`"
    - "The namespace that holds the Provisioner's own objects, and the prefix of the organizations' workspace namespaces (\`<target namespace>-<organization>\`). An existing namespace of at most 22 characters."
  - - "\`sshProxy.serverKey\`"
    - "The SSH Proxy's host key, a PEM private key. A new one makes SSH clients report a changed host key. Without it, the chart generates a new key on every upgrade ([k8shell#44](https://github.com/k8shell-io/k8shell/issues/44))."
  - - "\`identity.jwtIssuer.privateKey\`, \`identity.jwtIssuer.signingMethod\`"
    - "The key Identity signs JWTs with, and its algorithm (\`es256\` or \`rs256\`). A new key invalidates the tokens already issued."
  - - "\`postgresql.username\`, \`postgresql.password\`"
    - "The database credentials of the k8shell services."
  - - "\`nats.password\`"
    - "The NATS password of the k8shell services."
  - - "\`identity.users\`"
    - "At least one local administrator, with an SSH key, a password, or both. See [Adding Users](/configuration/basic-configuration/adding-users)."
`} />

Each secret value can be given inline (`value: ...`) or as a reference to a Kubernetes Secret you manage (`secretName` and `secretKey`), so the values file holds no secrets. See [Secret fields](/configuration/helm-charts#secret-fields).

Generate the keys once and keep them:

```bash
openssl ecparam -name prime256v1 -genkey -noout -out server-key.pem
openssl ecparam -name prime256v1 -genkey -noout -out jwt-key.pem
```

## Example values

```yaml
provisioner:
  targetNamespace: k8shell-workspaces

sshProxy:
  serverKey:
    secretName: k8shell-keys
    secretKey: server-key.pem
  nodePort:
    enabled: true
    port: 30022

identity:
  jwtIssuer:
    privateKey:
      secretName: k8shell-keys
      secretKey: jwt-key.pem
    signingMethod:
      value: es256
  users:
    - username: admin
      uid: 1001
      gid: 1001
      organization: default
      roles: [admin, developer]
      sudo: true
      shell: /bin/bash
      publicKey: "ssh-ed25519 AAAA... admin@example.com"
      password: "$2y$10$..."   # bcrypt hash, for sign-in to the Console

apiServer:
  localProvider:
    enabled: true   # password sign-in to the Console for local users

postgresql:
  username:
    value: k8shell
  password:
    secretName: k8shell-db
    secretKey: password

nats:
  password:
    secretName: k8shell-nats
    secretKey: password

frontend:
  scheme: https
  host: k8shell.example.com

ingress:
  className: nginx
```

Hash a password for `identity.users[].password` with `htpasswd -nbBC 10 "" '<password>' | tr -d ':\n'`.

The chart checks its values when it renders and stops with an explanation when they don't fit together, for example a user whose organization isn't declared in `identity.organizations`. The `default` organization is declared by default.

## Choices to make

- **Permissions**: the chart creates cluster-wide RBAC only for the features that need it. To install with less, see [Permissions and minimal installations](permissions.md).
- **Database**: `postgresql.mode` decides who runs PostgreSQL: the chart (`simple`, one instance, the default), the CloudNativePG operator (`cnpg`), or you (`external`, with `postgresql.host`).
- **NATS**: `nats.install: false` uses an existing NATS server instead of installing one.
- **TLS**: with `certManager.enabled` and a ClusterIssuer, the services talk to each other over TLS, and the Console gets a certificate.
- **Optional services**: `sshShield.enabled`, `idpGithub.enabled`, `idpGoogle.enabled`.

All values are described in the [values reference](/configuration/helm-charts).
