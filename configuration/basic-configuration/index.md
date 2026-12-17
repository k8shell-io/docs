---
sidebar_position: 1
title: Basic Configuration
see_also:
  - label: "Administration"
    href: /user-guide/administration/overview
  - label: "Organizations (Administration)"
    href: /user-guide/administration/organizations
  - label: "Blueprints (Administration)"
    href: /user-guide/administration/workspaces/blueprints
  - label: "Onboarding Rules (Administration)"
    href: /user-guide/administration/users/onboarding
---

# Basic Configuration

The first configuration steps after installing k8shell with the Helm chart. Each page shows the chart values for one task; all values are listed in the [service values](/configuration/helm-charts/service-values) and [platform values](/configuration/helm-charts/platform-values) references.

- **[Exposing SSH Proxy](./exposing-ssh-proxy)**: make SSH reachable from outside the cluster.
- **[Adding Users](./adding-users)**: define local users in the chart values.
- **[Identity Providers](./identity-providers)**: let users sign in with GitHub or Google.
- **[Organizations and Quotas](./organizations)**: separate tenants, their nodes and their resources.
- **[Adding Blueprints](./adding-blueprints)**: add workspace blueprints from ConfigMaps.
- **[Container Images](./container-images)**: choose workspace images and configure registries.
- **[Configuring Storage](./configuring-storage)**: give workspaces persistent and shared volumes.
- **[Configuring Podman](./configuring-podman)**: let users build and run containers in a workspace.
- **[TLS and cert-manager](./tls)**: encrypt service traffic and the Console with certificates.
- **[GPUs](./gpus)**: give workspaces whole GPUs or slices of them.
