---
sidebar_position: 1
title: Onboarding Rules
see_also:
  - label: User Management
    href: /architecture/identity/user-management
  - label: Identity Providers
    href: /architecture/identity/providers
---

# Onboarding Rules

The first time someone signs in with an identity provider such as GitHub or Google, k8shell creates their account. Onboarding rules decide whether that happens: they let the user in, with an organization, roles and sudo rights, reject them, or put them on a waitlist until an administrator decides. Users you [add in the Console](/user-guide/administration/users#adding-a-user) don't go through the rules.

Each rule belongs to an organization. Select **Organizations** under **Administration** in the sidebar, select the organization and open its **Onboard rules** tab. Administrators manage the rules of every organization, organization administrators those of their own.

![The Onboard rules tab](../img/onboard-rules.light.webp "The Onboard rules tab of an organization, with allow rules for single users and catch-all reject rules")

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Identity**"
    - "The identity provider the rule applies to, for example \`idp.k8shell.io/github\`, \`local\`, or \`*\` for any provider."
  - - "**Username pattern**"
    - "The usernames the rule matches."
  - - "**Action**"
    - "**Allow**, **Reject** or **Waitlist**."
  - - "**Status**"
    - "For a rule about one user, what happened to them; see the table below. **None** for other rules."
  - - "**Priority**"
    - "Decides between matching rules of the same kind; lower wins."
  - - "**Roles**, **Sudo**"
    - "What the rule gives a user it lets in."
  - - "**Requested**"
    - "When a user on the waitlist asked to join."
`} />

<StandardInlineTable data={`
columns:
  - header: Status
    width: 160px
  - header: Meaning
rows:
  - - "**Pending**"
    - "The user is on the waitlist."
  - - "**Approved**"
    - "An administrator approved the user. They get in at their next sign-in."
  - - "**Onboarded**"
    - "The user's account was created."
  - - "**Rejected**"
    - "A rule or an administrator rejected the user."
  - - "**None**"
    - "Nothing has happened yet, or the user's account was deleted."
`} />

The list is sorted by priority. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering). For example, `status=pending` shows the waitlist and `action=allow` the rules that let users in.

Select a row to see the rule and change it. You can change everything except the identity provider and the organization; to change those, add a new rule and delete the old one. Select **Save changes** to save, or **Cancel** to go back to the list.

The column on the right shows when the rule was **Created**, its **Status**, and when it was **Decided**. Below, it shows what the users this rule lets in get through its saved roles: the blueprints they may use, the plans they may create clusters from and the announcements they see. A rule that rejects shows that its users get nothing.

To delete rules, select their checkboxes and then **Delete rules**.

## Adding a rule

Select **Add** above the list.

![Adding an onboarding rule](../img/onboard-rule-add.light.webp "The Add onboard rule form with Identity provider, Username pattern, Action, Priority, Roles and Grant sudo")

<StandardInlineTable data={`
columns:
  - header: Field
    width: 180px
  - header: What to enter
rows:
  - - "**Identity provider**"
    - "The provider the user signs in with. The Console offers the installation's providers and \`local\`."
  - - "**Username pattern**"
    - "One username, a comma-separated list of usernames, or \`*\` for anyone. Usernames contain letters, digits, \`.\`, \`_\` and \`-\`. You can put each name of a list on its own line, after its comma."
  - - "**Action**"
    - "**Allow** lets the user in, **Reject** turns them away, **Waitlist** holds them until an administrator decides."
  - - "**Priority**"
    - "A number, 100 by default. Lower wins among matching rules of the same kind."
  - - "**Roles**"
    - "Roles of the organization, or global roles, that the user gets when the rule lets them in."
  - - "**Grant sudo**"
    - "Sudo rights in the user's workspaces."
  - - "**Note**"
    - "A comment for other administrators. The user never sees it."
`} />

Select **Save**. The organization of the rule is the one whose tab you're on; the user lands there. Each provider, pattern and organization can have only one rule.

## How a rule is chosen

When a new user signs in, k8shell looks at the rules for their provider and for `*`:

:::NumberedList
* A rule that names the user alone wins over a list that contains them, and a list wins over `*`. Priority doesn't change this order.
* Among rules of the same kind, the lowest **Priority** wins.
* If no rule matches, the user is rejected.
:::

Unless the provider asks for an organization, rules of all organizations take part, so a rule of one organization can win over another's. Give the catch-all rule you mean as the default the lowest priority. A provider can also override the action, roles and sudo; see [Onboarding decision](/architecture/identity/providers#onboarding-decision). The full description is in [Onboarding rules](/architecture/identity/user-management#onboarding-rules).

An installation needs at least a catch-all rule, with the pattern `*`, for each provider it uses. Typical rules:

<StandardInlineTable data={`
columns:
  - header: Pattern
    width: 200px
  - header: Action
    width: 110px
  - header: Effect
rows:
  - - "\`alice\`"
    - "**Allow**"
    - "Alice gets in with the roles of the rule, for example \`org-admin\`."
  - - "\`bob,carol,dave\`"
    - "**Allow**"
    - "A team gets in."
  - - "\`*\`"
    - "**Waitlist**"
    - "Everybody else waits for an administrator."
`} />

## Rules k8shell adds

When a list or a `*` rule decides about a user, k8shell records the outcome as a rule for that username alone: **Onboarded**, **Pending** or **Rejected**. Because a rule for one user always wins, this rule decides about the user from then on. That's why the list grows by one row for each user who signs in.

- **Deleting the user** sets their rule to **Reject** with the status **None**, so they can't come back unnoticed. To let them in again, change its **Action** to **Allow**, or delete the rule.
- **Moving the user** to another organization moves their rule there too, without roles.
- **Rejected users** stay rejected, also after you change the rule that rejected them. Change or delete the rule for their username.

## The waitlist

Users who hit a **Waitlist** rule appear in the list with the status **Pending**. Filter for `status=pending` to see only them.

![A pending waitlist request](../img/onboard-waitlist.light.webp "A pending waitlist request with Approve and Reject")

Select the row. **Pending waitlist request** shows who asked, with their name and email address, and when. Before you decide, you can change the roles, sudo rights and priority the user will get.

- **Approve** changes the rule to **Allow**. The user gets in at their next sign-in, with the rule's roles and sudo rights; the status then changes from **Approved** to **Onboarded**.
- **Reject** opens a dialog with **Note (optional)**, a comment for other administrators. Select **Reject** there to change the rule to **Reject**. The user can't sign in.

To decide about several users at once, select their checkboxes and then **Approve rules** or **Reject rules**. Rules that aren't pending are skipped. Rejecting this way records no note.

k8shell doesn't tell the user about your decision. Let them know they can sign in again.

## What the user sees

A user on the waitlist sees *Waiting for approval to onboard* after signing in; a rejected user can't sign in. See [With GitHub or Google](/user-guide/sign-in#with-github-or-google).

## Rules in the chart values

Rules can also come from the chart values, in `identity.onboardRules`. Identity adds the ones that are missing when it starts and never changes a rule that exists, so changes you make in the Console stay. Each local user in `identity.users` gets a rule that allows it. See [identity.onboardRules](/configuration/helm-charts/service-values#identityonboardrules) and [Who gets in](/configuration/basic-configuration/identity-providers#who-gets-in).

## Organization administrators

By default, organization administrators manage the onboarding rules of their own organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See, add, change and delete rules"
    - "Every organization"
    - "Their own"
  - - "Approve and reject waitlisted users"
    - "Every organization"
    - "Their own"
`} />

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [Onboarding rule](/architecture/authz/domain-admin#onboarding-rule) in the administration domain.
