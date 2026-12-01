---
sidebar_position: 3
title: About
see_also:
  - label: "API Server"
    href: /architecture/api-server/
  - label: "Releases"
    href: /releases
---

# About

The About page shows which k8shell release runs and the versions of its services. Every user can open it: select **About** in the user menu, or search for **About k8shell**. Administrators use it to check an installation after an upgrade and to report the versions when they ask for support.

![The About page](../img/about.light.webp "The About page with the release, the versions of the services and the resources")

<StandardInlineTable data={`
columns:
  - header: Section
    width: 170px
  - header: Shows
rows:
  - - "**Release**"
    - "The k8shell release, for example \`26.11.3\`. What it contains is in [Releases](/releases)."
  - - "**Services versions**"
    - "A tile for each service with its version: the k8shell services, such as \`apiServer\`, \`identity\` and \`k8shelld\`, and the infrastructure, \`postgresql\` and \`nats\`. Hover over the info icon next to a name for what the service does. *N/A* means the version isn't known."
  - - "**Resources**"
    - "Links to **Architecture**, **Features**, **Guides**, **Blog** and **Docs** on k8shell.io and in these docs."
`} />

The versions come from the chart: the release is the chart's app version, and each service shows the image tag in the chart values. An image you pinned to another tag shows that tag. The page doesn't ask the running services. The infrastructure entries come from a separate list in the chart: the NATS image tag, and the PostgreSQL image tag, or `cnpg` when CloudNativePG runs its default image. An external database isn't listed.

The same information is in the API at `GET /api/v1/versions`, which needs no sign-in.
