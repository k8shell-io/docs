---
sidebar_position: 1
title: Helm Chart
---

# Helm Chart

k8shell is installed with one Helm chart, `oci://ghcr.io/k8shell-io/charts/k8shell`. Chart version 2.1.0 is k8shell 26.11.3. To install it, see [Install with Helm](/installation/helm-install).

The chart installs the whole platform: the k8shell services, PostgreSQL, NATS and, if enabled, the identity providers. It doesn't install cert-manager, the CloudNativePG operator, an ingress controller, or the Secrets that values refer to by name.

## Values

To see all values with their defaults:

```bash
helm show values oci://ghcr.io/k8shell-io/charts/k8shell --version 2.1.0
```

The service images are on `ghcr.io/k8shell-io`. Each image's default tag is that service's version in the release, as listed by `helm show values`.

Helm checks the values against the chart's JSON schema. The chart also checks when it renders that the values fit together, and stops with an explanation when they don't.

The reference is split into three pages:

- [Platform Values](platform-values.md): registry, TLS, organizations, ingress, license, PostgreSQL and NATS.
- [Service Values](service-values.md): the k8shell services, from the SSH Proxy to SSH Shield.
- [Identity Provider Values](identity-provider-values.md): the GitHub and Google identity providers.

## Secret fields

Fields whose default is `{}`, such as `postgresql.password`, hold a secret. Each one takes either an inline value or a reference to a Kubernetes Secret you manage.

With an inline value, the chart stores it in a Secret of its own:

```yaml
postgresql:
  password:
    value: my-password
```

With a reference, the values file holds no secret. The Secret must exist in the release namespace:

```yaml
postgresql:
  password:
    secretName: k8shell-db
    secretKey: password
```

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`value\`"
    - "The secret itself. The chart creates a Secret that holds it."
  - - "\`secretName\`"
    - "Name of an existing Secret in the release namespace."
  - - "\`secretKey\`"
    - "The key in that Secret."
`} />

A few credentials are plain strings instead: `imageRegistry.username` and `imageRegistry.password` (use `imageRegistry.existingSecret` for a Secret), and the `password` and `publicKey` of `identity.users`.
