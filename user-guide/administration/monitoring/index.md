---
sidebar_position: 1
title: Monitoring
see_also:
  - label: "Authorization Service"
    href: /architecture/authz/
  - label: "Worktrace"
    href: /architecture/worktrace/
  - label: "Provisioner Service"
    href: /architecture/provisioner/
---

# Monitoring

Three Console pages show what is happening in the installation. They only display; nothing on them changes the installation.

<StandardInlineTable data={`
columns:
  - header: Page
    width: 150px
  - header: In the Console
    width: 170px
  - header: Shows
rows:
  - - "[Usage](/user-guide/administration/monitoring/usage)"
    - "**Performance** > **Usage**"
    - "The nodes' capacity and the workspaces running on them, live. Only when node usage is enabled."
  - - "[Decisions](/user-guide/administration/monitoring/decisions)"
    - "**Security** > **Decisions**"
    - "Every authorization decision: who was allowed or denied what."
  - - "[Threats](/user-guide/administration/monitoring/threats)"
    - "**Security** > **Threats**"
    - "Suspicious activity in workspaces. Only with Worktrace, which is optional."
`} />

Administrators see the whole installation. Organization administrators see their own organization; each page says what exactly. Everybody's sessions and recordings are under [Sessions](/user-guide/administration/workspaces/sessions).
