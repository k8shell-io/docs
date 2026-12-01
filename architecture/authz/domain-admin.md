---
sidebar_position: 6
title: Administration
see_also:
  - label: "Overview (Administration)"
    href: /user-guide/administration/overview
  - label: "Organizations (Administration)"
    href: /user-guide/administration/organizations
---

# Administration

This page covers the domains of administrative operations: **Organization** (Rego package `org`), **Role** (`role`), **Onboarding rule** (`onboardrule`), **License** (`license`), **Audit** (`audit`), **Announcement** (`announcement`), and **Node** (`node`). The API Server asks all of them, for requests from the Console and the API. None has a context; every contract also receives the subject, see [Subject claims](./policy-domains.md#subject-claims).

## Organization

The resource type is `org`, with the organization name in `resource.id`.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 170px
  - header: Covers
  - header: Default policy
    width: 220px
rows:
  - - "\`org:list\`"
    - "Listing organizations. No id. Obligation \`org\` limits the list to one organization."
    - "Admins see all; org-admins their own."
  - - "\`org:read\`, \`org:update\`"
    - "Reading an organization, including its quota and usage, and changing its description."
    - "Admins; org-admins for their own."
  - - "\`org:create\`, \`org:delete\`"
    - "Creating and deleting organizations."
    - "Admins."
  - - "\`org:envvar:read\`, \`org:envvar:write\`"
    - "Reading and changing the organization's environment variables. Separate from \`org:read\` and \`org:update\`, because variables may hold secrets."
    - "Admins; org-admins for their own."
  - - "\`org:node:write\`"
    - "Setting the node selectors of the organization's workspaces, and listing the selector options, which reveal the cluster's nodes."
    - "Admins."
  - - "\`org:quota:write\`"
    - "Setting or removing the organization's quota."
    - "Admins, so org-admins can't raise their own share of the cluster."
`} />

## Role

The resource type is `role`, with the role name in `resource.id` and its organization in `resource.attributes.org`. Global roles can't be created, changed or deleted through the API.

<StandardInlineTable data={`
columns:
  - header: Action
    width: 170px
  - header: Covers
  - header: Default policy
    width: 220px
rows:
  - - "\`role:list\`"
    - "Listing roles. Obligation \`org\` limits the list to one organization; obligation \`global_roles\` (\`true\` or \`false\`) adds the global roles."
    - "Admins see all, including global roles; org-admins and \`<group>-admins\` the roles of their organization."
  - - "\`role:create\`, \`role:update\`, \`role:delete\`"
    - "Creating, changing and deleting roles of an organization. \`role:update\` also covers granting and revoking blueprints of a role."
    - "Admins; org-admins in their own organization."
`} />

## Onboarding rule

The resource type is `onboardrule`, with the rule's organization in `resource.attributes.org`. See [Onboarding rules](../identity/user-management.md#onboarding-rules).

<StandardInlineTable data={`
columns:
  - header: Action
    width: 170px
  - header: Covers
  - header: Default policy
    width: 220px
rows:
  - - "\`onboardrule:list\`"
    - "Listing the rules of an organization."
    - "Admins; org-admins in their own organization."
  - - "\`onboardrule:create\`"
    - "Creating a rule. \`resource.id\` is the username pattern and \`resource.attributes.idp\` the identity provider."
    - "Admins; org-admins in their own organization."
  - - "\`onboardrule:update\`, \`onboardrule:delete\`"
    - "Changing and deleting a rule (\`resource.id\` is the rule ID). \`onboardrule:update\` also covers approving and rejecting waitlisted users."
    - "Admins; org-admins in their own organization."
`} />

## License, Audit, Announcement, Node

<StandardInlineTable data={`
columns:
  - header: Action
    width: 170px
  - header: Covers
  - header: Default policy
    width: 220px
rows:
  - - "\`license:write\`"
    - "Uploading (or previewing) and removing the [license](/licensing). Reading the license status is open to every signed-in user."
    - "Admins."
  - - "\`audit:list\`"
    - "Querying the [audit trail](/architecture/authz/). Obligations, such as \`org\`, are added to the query as filters the caller can't remove."
    - "Admins see all; org-admins the records of their organization."
  - - "\`announcement:write\`"
    - "Creating, changing and deleting announcements. \`resource.attributes.orgs\` and \`resource.attributes.roles\` hold the organizations and roles the announcement applies to (empty: everyone). Reading announcements is open to every signed-in user."
    - "Admins; org-admins for announcements that apply to their organization."
  - - "\`node:usage:read\`"
    - "The node usage view: the nodes' capacity and usage. Obligation \`org\` limits it to the nodes that organization's workspaces may run on. Which workspaces appear by name is decided by \`workspace:list\`."
    - "Admins see all nodes; org-admins and \`<group>-admins\` those of their organization."
`} />

## Example

The organization rules for org-admins, from the default `org` policy:

```rego
package org

import rego.v1
import data.common

default allow := false

# org-admins can read or update their own organization and its variables
allow if {
    input.action in {"org:read", "org:update", "org:envvar:read", "org:envvar:write"}
    common.is_org_admin(input.subject)
    input.resource.id == input.subject.org
}

# org-admins can list organizations, but see only their own
allow if {
    input.action == "org:list"
    common.is_org_admin(input.subject)
}

obligations["org"] := input.subject.org if {
    input.action == "org:list"
    common.is_org_admin(input.subject)
    not common.is_admin(input.subject)
}
```
