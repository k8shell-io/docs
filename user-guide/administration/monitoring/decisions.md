---
sidebar_position: 2
title: Decisions
see_also:
  - label: Authorization Service
    href: /architecture/authz/
  - label: Policy Domains
    href: /architecture/authz/policy-domains
---

# Decisions

Every request in k8shell is checked against the authorization policies: a sign-in, an SSH connection, an action in the Console or the API, the provisioning of a workspace. The Decisions page is the audit trail of these checks. It shows who asked for what, on which resource, and whether the policy allowed it. See [Authorization Service](/architecture/authz) for how decisions are made.

Select **Decisions** under **Security** in the sidebar. Administrators see every decision. Organization administrators see the decisions about the users of their organization.

![The Decisions page](../img/decisions.light.webp "The Decisions page filtered to the user hbenes, with allowed and denied decisions")

## What is recorded

<StandardInlineTable data={`
columns:
  - header: Recorded
    width: 220px
  - header: Not recorded
rows:
  - - "Every decision of a policy: allowed, denied, or failed with an error."
    - "The checks the Console makes to decide which pages and buttons to show you."
`} />

Identical decisions within 30 seconds are stored once, with a count. Decisions are kept for 30 days by default; the chart value `authz.audit.retention` changes it. See [authz.audit](/configuration/helm-charts/service-values#authzaudit).

## The list

The newest decisions come first.

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Occurred**"
    - "When the decision was made. A chip such as *×12* counts identical decisions that were stored once; hover over it for when the last one was made (**Last occurred**)."
  - - "**Username**, **Org**"
    - "The user who made the request, and their organization."
  - - "**Scope**"
    - "What the user asked to do, such as \`workspace:create\`, \`user:auth:web\` for a sign-in to the Console or \`user:auth:ssh\` for an SSH sign-in."
  - - "**Resource**"
    - "The type and name of what the request was about, such as \`workspace / hbenes-1ebebb2\`."
  - - "**Owner**"
    - "The owner of the resource, or *—*."
  - - "**Allowed**"
    - "**Allowed**, **Denied**, or **Eval error** when the policy itself failed. Hover over **Eval error** for the error."
  - - "**Duration**"
    - "How long the policy took to decide."
`} />

Select the heading of **Occurred**, **Username**, **Org** or **Scope** to sort by it. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Contains
rows:
  - - "\`occurredAt\`, \`lastOccurredAt\`"
    - "When the decision, and the last identical one, was made. For example \`occurredAt>now-1h\`."
  - - "\`username\`, \`org\`, \`roles\`"
    - "The user, their organization and their roles."
  - - "\`scope\`, \`action\`, \`package\`"
    - "What was asked, and the policy domain that decided it, such as \`workspace\` or \`ssh\`."
  - - "\`resourceType\`, \`resourceId\`, \`resourceOwner\`"
    - "The resource and its owner."
  - - "\`allowed\`, \`error\`"
    - "\`true\` or \`false\`, and the error of a failed policy."
  - - "\`patPreview\`"
    - "The start of the access token the request came with."
  - - "\`durationUs\`, \`dupCount\`, \`reqId\`"
    - "The duration in microseconds, the number of identical decisions, and the decision's ID."
`} />

For example, `allowed=false` shows only denied decisions and `scope=user:auth:ssh` only SSH sign-ins.

Two other pages open the list already filtered:

- **Decisions** under **Lists** on a user's **Profile** tab shows that user's decisions; see [A user's page](/user-guide/administration/users#a-users-page).
- **View decisions**, the icon next to a token on a user's **Access tokens** tab, shows the decisions of requests made with that token; see [Access Tokens](/user-guide/account/access-tokens).

## A decision's details

Select a row to open the whole record, as JSON. Select it again to close it. **Copy JSON** copies the record.

![A decision's details](../img/decision-detail.light.webp "A decision of hbenes opened, with the subject, resource, context and result")

The record holds what the policy was given and what it answered:

- `subject`: the user, their roles and organization.
- `resource`: the type, the name and attributes such as the owner.
- `context`: details of the request, such as how the user signed in.
- `result`: `allowed`, the policy's `reason` if it gives one, its `obligations`, such as what to record of a session, and the `error` of a failed policy.

## Why was something denied

When a user reports that something was refused:

:::NumberedList
* **Find the decision.** Filter for the user and for denied decisions, for example `username=hbenes`, `allowed=false` and `occurredAt>now-1h`.
* **Read the row.** **Scope** and **Resource** say what was refused.
* **Open the record.** Compare the user's `roles` and `org` with the resource's owner and attributes. The default policies rarely give a `reason`; the record shows what they decided on.
* **Look up the policy.** `package` names the policy domain. Its page lists who may do what by default; see [Policy Domains](/architecture/authz/policy-domains).
:::

Typical causes are a blueprint that names none of the user's roles, a resource of another organization, or a sign-in method the user may not use. **Eval error** means the policy failed rather than denied: check your own policies if you replaced the defaults.

## Organization administrators

By default, organization administrators see the decisions about their organization's users:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See decisions"
    - "Every decision"
    - "Requests of their organization's users; the filter can't widen this"
`} />

Group administrators have no **Decisions** page.

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, `audit:list` in [the administration domain](/architecture/authz/domain-admin#license-audit-announcement-node).
