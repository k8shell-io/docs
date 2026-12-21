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

The first configuration steps after installing k8shell with the Helm chart: reaching it, signing in, users, organizations and blueprints. What workspaces get is in [Workspaces](/configuration/workspaces/), users' own clusters in [Clusters](/configuration/clusters/). Each page shows the chart values for one task; all values are listed in the [service values](/configuration/helm-charts/service-values) and [platform values](/configuration/helm-charts/platform-values) references.

- **[Exposing SSH Proxy](/configuration/basic-configuration/exposing-ssh-proxy)**: make SSH reachable from outside the cluster.
- **[TLS and cert-manager](/configuration/basic-configuration/tls)**: encrypt service traffic and the Console with certificates.
- **[Identity Providers](/configuration/basic-configuration/identity-providers)**: let users sign in with GitHub or Google.
- **[Adding Users](/configuration/basic-configuration/adding-users)**: define local users in the chart values.
- **[Organizations and Quotas](/configuration/basic-configuration/organizations)**: separate tenants, their nodes and their resources.
- **[Adding Blueprints](/configuration/basic-configuration/adding-blueprints)**: add workspace blueprints from ConfigMaps.
