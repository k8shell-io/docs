---
sidebar_position: 3
title: Threats
see_also:
  - label: Worktrace
    href: /architecture/worktrace/
  - label: Detection Rules
    href: /architecture/worktrace/detection-rules
  - label: Attack Paths
    href: /architecture/worktrace/attack-paths
  - label: Behavioral Detection
    href: /architecture/worktrace/behavioral-detection
---

# Threats

:::note
The Threats page needs Worktrace, which is optional. Release 26.11.3 doesn't include it: the k8shell chart doesn't install Worktrace. Without it, the page says *Threat detection isn't enabled on this deployment*.
:::

Worktrace watches what runs in the workspaces and reports suspicious activity, such as a container escape, a reverse shell or cryptomining. The Threats page lists what it found. How detection works is in [Worktrace](/architecture/worktrace).

Select **Threats** under **Security** in the sidebar. Administrators see every threat. Organization administrators see the threats of their organization.

{/* screenshot to come (needs Worktrace on staging); remove this comment to show it:
![The Threats page](../img/threats.light.webp "The Threats page with threats of several severities")
*/}

## The list

The newest threats come first.

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Detected**"
    - "When the threat was detected."
  - - "**Severity**"
    - "**Low**, **Medium**, **High** or **Critical**, from how sure Worktrace is."
  - - "**Title**"
    - "What was detected. *×n* counts repeated detections merged into one. **shadow** marks a rule in shadow mode: recorded, without an alert."
  - - "**Workspace**"
    - "The workspace. Select it to open the workspace."
  - - "**Rule**"
    - "The detection rule that matched. See [Detection Rules](/architecture/worktrace/detection-rules)."
  - - "**Pipeline**"
    - "How it was found: \`direct\` by a rule, \`correlation\` as a [multi-step attack](/architecture/worktrace/attack-paths), or \`behavioral\` as [unusual activity](/architecture/worktrace/behavioral-detection)."
`} />

The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering). For example, `severity in high,critical` shows the serious ones. Select a row for the description and the **Evidence** Worktrace recorded. **Copy JSON** copies the threat.

Threats are kept for 30 days by default. Which categories are watched on a workspace comes from the policies. Administrators, organization administrators and group administrators can override it on the workspace's **Security** tab; see [The Security tab](/user-guide/workspaces/workspace-home/settings#the-security-tab).

## Organization administrators

By default, organization administrators see the threats of their organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See threats"
    - "Every organization"
    - "Their own organization"
  - - "Override threat detection of a workspace"
    - "Every workspace"
    - "Their organization, except workspaces of administrators"
`} />

Group administrators override threat detection on the workspaces they manage, but have no **Threats** page.

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [threat:list](/architecture/authz/domain-workspace#threatlist-threatdetectionoverride).
