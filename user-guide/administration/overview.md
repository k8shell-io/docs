---
sidebar_position: 1
sidebar_label: Overview
title: Administration
see_also:
  - label: Authorization Service
    href: /architecture/authz/
  - label: Policy Domains
    href: /architecture/authz/policy-domains
  - label: Administration Policies
    href: /architecture/authz/domain-admin
---

# Administration

This part of the User Guide is for the people who run k8shell for others: administrators of the whole installation and administrators of an organization. It covers the administration pages of the Console. Installing and configuring k8shell with Helm is in [Installation](/installation/) and [Configuration](/configuration/basic-configuration/); how the services work is in [Architecture](/architecture/overview/).

![An administrator's Console](./img/admin-home.light.webp "An administrator's Console, with the Administration, Infrastructure, Security and Performance sections")

## Who administers

- **Administrators** (role `admin`) manage the whole installation, in every organization.
- **Organization administrators** (role `org-admin`) manage their own organization: its users, workspaces, roles, onboarding rules and settings.
- **Group administrators** (a `<group>-admin` role) manage the users who hold the matching `<group>-user` role in their organization.

What each of them may do comes from the [authorization policies](/architecture/authz/policy-domains), so your installation can grant more or less; see [Roles](/architecture/identity/user-management#roles). The defaults are below, in [What each role sees](#what-each-role-sees).

![The three levels of administrators: administrators for the whole installation, organization administrators for one organization, group administrators for the users of one group](diagram:drawings/admin-types.diagram.yaml)

Each level sits inside the one above it: an administrator can do everything an organization administrator can, in every organization.

:::info
Only `admin` and `org-admin` are built in. The group level comes from the default authorization policies, which give any role named `<group>-admin` power over the users with the role `<group>-user` in the same organization. The policies can be fully customized: you can change what each level may do, or add levels of your own, for example a department admin between the organization and its groups. Your policies replace the defaults through the chart value [authz.policiesConfigMap](/configuration/helm-charts/service-values#authz); see [Policy Domains](/architecture/authz/policy-domains).
:::

## Where things are in the Console

Administrators and organization administrators get up to four more sections in the sidebar, below their own **Home**, **Workspaces** and **Sessions**. An entry appears only when you're allowed to use it.

<StandardInlineTable data={`
columns:
  - header: Section
    width: 150px
  - header: Entry
    width: 160px
  - header: What it's for
rows:
  - - "**Administration**"
    - "[Organizations](/user-guide/administration/organizations)"
    - "Organizations with their roles, environment variables, onboarding rules, node pools and quota."
  - - ""
    - "[Users](/user-guide/administration/users/)"
    - "Users, their roles and accounts."
  - - ""
    - "[Workspaces](/user-guide/administration/workspaces/)"
    - "Everybody's workspaces, not only your own."
  - - ""
    - "[Blueprints](/user-guide/administration/workspaces/blueprints)"
    - "The blueprints workspaces are created from."
  - - ""
    - "[Announcements](/user-guide/administration/platform/announcements)"
    - "Messages shown to users in the Console and by email."
  - - "**[Infrastructure](/user-guide/administration/infrastructure/)**"
    - "[Clusters](/user-guide/administration/infrastructure/clusters)"
    - "Everybody's clusters, when clusters are turned on."
  - - ""
    - "[Plans](/user-guide/administration/infrastructure/plans)"
    - "The plans clusters are created from, and who may use them."
  - - ""
    - "[Machines](/user-guide/administration/infrastructure/machines)"
    - "The machines organizations bring for their clusters."
  - - "**Security**"
    - "[Sessions](/user-guide/administration/workspaces/sessions)"
    - "Everybody's sessions and recordings."
  - - ""
    - "[Decisions](/user-guide/administration/monitoring/decisions)"
    - "The audit trail of authorization decisions."
  - - ""
    - "[Threats](/user-guide/administration/monitoring/threats)"
    - "Threats detected in workspaces, when the installation runs Worktrace."
  - - "**Performance**"
    - "[Node usage](/user-guide/administration/monitoring/usage)"
    - "The nodes' capacity and usage, when node usage is enabled."
  - - ""
    - "[Machine usage](/user-guide/administration/monitoring/machine-usage)"
    - "Each organization's machines with their capacity and the clusters on them, when clusters are turned on."
  - - "User menu"
    - "[License](/user-guide/administration/platform/license)"
    - "The installation's license."
  - - ""
    - "[About](/user-guide/administration/platform/about)"
    - "The release and the versions of its services, for every user."
`} />

## What each role sees

By default, the Console shows these entries:

<StandardInlineTable data={`
columns:
  - header: Entry
    width: 170px
  - header: Administrators
  - header: Organization administrators
rows:
  - - "**Organizations**"
    - "All organizations; create and delete them, set node pools and quotas."
    - "Their own organization; change its description, roles, environment variables and onboarding rules."
  - - "**Blueprints**"
    - "All blueprints."
    - "The blueprints of their organization and the global ones."
  - - "**Announcements**"
    - "All announcements."
    - "Announcements for their organization; in 26.11.3 the Console doesn't show them the entry yet ([k8shell#51](https://github.com/k8shell-io/k8shell/issues/51))."
  - - "**Users**"
    - "All users."
    - "The users of their organization."
  - - "**Workspaces**, **Sessions**"
    - "Everybody's."
    - "Those of their organization."
  - - "**Clusters**"
    - "Everybody's; create clusters for any user."
    - "Those of their organization's users, except administrators'; create clusters for them."
  - - "**Plans**"
    - "All plans; add them for any organization, and set each organization's roles of the global plans."
    - "Their organization's plans and the global ones; add, change and delete their own, and set their organization's roles of the global plans."
  - - "**Machines**"
    - "All machines; register them for any organization."
    - "The machines of their organization; register, change and delete them."
  - - "**Decisions**"
    - "All records."
    - "The records of their organization."
  - - "**Threats**"
    - "All threats."
    - "The threats of their organization."
  - - "**Node usage**"
    - "All nodes."
    - "The nodes their organization's workspaces may run on."
  - - "**Machine usage**"
    - "All machines."
    - "The machines of their organization."
  - - "**License**"
    - "View, upload and remove the license."
    - "View the license."
`} />

Organization administrators can't raise their organization's quota or change its node pools, so they can't take a bigger share of the cluster. Group administrators see **Users**, **Workspaces**, **Sessions** and **Node usage** for the users of their group, and no **Decisions**. The full list of actions and who may do them is in the [administration domain](/architecture/authz/domain-admin).

## Giving someone a role

There are three ways to make someone an administrator or organization administrator:

- **In the Console:** add the role on the user's **Roles** tab; see [Roles](/user-guide/administration/users#roles). Only administrators can give the global roles `admin` and `org-admin`.
- **At sign-up:** an [onboarding rule](/user-guide/administration/users/onboarding) gives new users the roles it lists.
- **In the chart values:** list the role in `identity.users` or in an onboarding rule of `identity.onboardRules`; see [Service Values](/configuration/helm-charts/service-values#identity).

The first administrator usually comes from the chart values, because nobody can grant roles in the Console before an administrator exists.
