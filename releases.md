---
sidebar_position: 4.5
title: Releases
---

import ReleasesIndex from '@site/src/components/ReleasesIndex';

# Releases

All k8shell releases are published to [GitHub Container Registry (ghcr.io)](https://github.com/orgs/k8shell-io/packages):
the Helm chart `oci://ghcr.io/k8shell-io/charts/k8shell` and the images it installs. The chart has its own version;
each release page lists the chart version, the images and what changed. Every change is also listed in the
[changelog](https://github.com/k8shell-io/k8shell/blob/main/CHANGELOG.md).

<ReleasesIndex />

## Platforms

Every image is published for `linux/amd64` and `linux/arm64`, so k8shell runs on arm64 clusters too.

## Image signing

All container images are signed using [Sigstore cosign](https://docs.sigstore.dev/cosign/overview/) via GitHub Actions
OIDC, and carry an SBOM attestation in SPDX format. You can verify any image before deployment:

```bash
cosign verify ghcr.io/k8shell-io/<image>:<tag> \
  --certificate-identity-regexp "https://github.com/k8shell-io/" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```

For example:

```bash
cosign verify ghcr.io/k8shell-io/ssh-proxy:v0.19.0 \
  --certificate-identity-regexp "https://github.com/k8shell-io/" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```

To verify the SBOM attestation as well:

```bash
cosign verify-attestation ghcr.io/k8shell-io/ssh-proxy:v0.19.0 --type spdxjson \
  --certificate-identity-regexp "https://github.com/k8shell-io/" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```
