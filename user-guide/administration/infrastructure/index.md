---
sidebar_position: 1
title: Infrastructure
see_also:
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
  - label: Configuring Clusters
    href: /configuration/basic-configuration/clusters
  - label: Configuring Machines
    href: /configuration/basic-configuration/machines
---

# Infrastructure

The **Infrastructure** section of the Console is about users' Kubernetes [clusters](/user-guide/clusters/) and what they run on. Its entries are there when your installation has clusters turned on.

<StandardInlineTable data={`
columns:
  - header: Page
    width: 150px
  - header: In the Console
    width: 200px
  - header: For
rows:
  - - "[Clusters](/user-guide/administration/infrastructure/clusters)"
    - "**Infrastructure** > **Clusters**"
    - "Everybody's clusters. Create clusters for users and delete them."
  - - "[Plans](/user-guide/administration/infrastructure/plans)"
    - "**Infrastructure** > **Plans**"
    - "The plans clusters are created from, and the roles whose users may use each."
  - - "[Machines](/user-guide/administration/infrastructure/machines)"
    - "**Infrastructure** > **Machines**"
    - "The hosts an organization brings for its clusters. Register them and enrol their host agents."
`} />

An organization registers its machines. Its users create clusters from the plans their roles allow, and the clusters' nodes run on the organization's machines.

Administrators see every organization. Organization administrators see their own organization; each page says what exactly, and [What each role sees](/user-guide/administration/overview#what-each-role-sees) sums it up. How busy the machines are is on [Machine usage](/user-guide/administration/monitoring/machine-usage) under **Performance**.
