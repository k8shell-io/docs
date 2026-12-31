---
sidebar_position: 3
title: Users and Tokens
see_also:
  - label: "Your Profile"
    href: /user-guide/account/profile
  - label: "Access Tokens"
    href: /user-guide/account/access-tokens
  - label: "Users (Administration)"
    href: /user-guide/administration/users/
---

# Users and Tokens

This page covers the **User** domain (Rego package `user`): how users sign in, who may create, read, change and delete user accounts, and who may manage personal access tokens. Every contract also receives the subject, see [Subject claims](./policy-domains.md#subject-claims). For the subject of admin actions such as `user:create`, that is the administrator, not the user being created.

## Sign-in

### `user:auth`

<CallerBadge services="SSH Proxy, Identity" />

Decides which sign-in methods a user may use. The SSH Proxy asks for the `ssh` surface before it offers authentication methods; Identity asks for the `web` surface when a user signs in to the Console.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Username. Required."
  - - "\`resource.attributes.idp\`"
    - "Identity provider of the user, for example \`idp.k8shell.io/github\`. Required."
  - - "\`resource.attributes.org\`"
    - "Organization of the user. Optional."
  - - "\`context.surface\`"
    - "\`ssh\` or \`web\`. Required."
  - - "Obligation \`auth_methods\`"
    - "JSON array of allowed methods for the surface: \`publickey\` and \`password\` for \`ssh\`, \`sso\` and \`password\` for \`web\`. Only these methods are offered."
`} />

**Default policy:** users of an external identity provider sign in with an SSH key over SSH and with the provider in the Console. Local users may also use a password, over SSH and in the Console.

## User accounts

### `user:create`, `user:delete`

<CallerBadge services="API Server" />

Decide who may create and delete user accounts.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Username of the user to create or delete. Required."
  - - "\`resource.attributes.org\`"
    - "Organization of the user. Required for \`user:create\`, optional for \`user:delete\`."
  - - "Obligations (\`user:create\`)"
    - "\`sudo\` (\`true\` or \`false\`) and \`roles\` (JSON array of role names) for the new user."
`} />

**Default policy:** admins create and delete any user; org-admins create and delete users in their own organization, but never an admin. Nobody can delete their own account.

### `user:exists`

<CallerBadge services="API Server" />

Decides who may check whether a username or email address is already taken, for example in the Console's form for new users. The answer never reveals who owns it.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`context.field\`"
    - "\`username\` or \`email\`. Required."
`} />

**Default policy:** admins and org-admins.

### `user:list`

<CallerBadge services="API Server" />

Decides who may list users, and narrows the list with obligations.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "Obligation \`roles\`"
    - "JSON array of role names. Only users with at least one of these roles are listed."
  - - "Obligation \`blueprints\`"
    - "JSON array of blueprint names. Only users with access to at least one of them are listed."
  - - "Obligation \`org\`"
    - "Only users of this organization are listed."
`} />

Each obligation is optional; when several are set, a user must match all of them.

**Default policy:** admins see everyone; org-admins see the users of their organization; a `<group>-admin` sees the `<group>-admin` and `<group>-user` accounts of their organization.

### `user:read`, `user:write`

<CallerBadge services="API Server" />

Decide who may read and change parts of a user's account. Each part is a **data type**; a request that changes several parts is checked once per part, and nothing is changed unless all checks pass.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Username of the account. Required."
  - - "\`context.data_type\`"
    - "The part of the account, see the table below. Required."
  - - "\`context.credential_type\`"
    - "\`kubernetes\`, \`git\`, \`registry\`, or \`http\`. Required when \`data_type\` is \`credentials\`, so a policy can allow one credential type and not the others."
`} />

<StandardInlineTable data={`
columns:
  - header: Data type
    width: 140px
  - header: Read
    width: 70px
  - header: Write
    width: 70px
  - header: Covers
rows:
  - - "\`profile\`"
    - "yes"
    - "yes"
    - "Name, email, shell. A read returns the whole profile, including sudo, locked, organization and UID/GID."
  - - "\`credentials\`"
    - "yes"
    - "yes"
    - "Stored [credentials](/architecture/identity/credential-helpers), per credential type."
  - - "\`keys\`"
    - "yes"
    - "yes"
    - "SSH public keys."
  - - "\`envvars\`"
    - "yes"
    - "yes"
    - "Environment variables. A read returns the organization's variables with the user's own overrides."
  - - "\`logins\`"
    - "yes"
    - "yes"
    - "Active Console sign-in sessions: list them, or sign them out."
  - - "\`roles\`"
    - "yes"
    - "yes"
    - "Role assignments."
  - - "\`blueprints\`"
    - "yes"
    - "—"
    - "Blueprints the user may use. They come from roles, so they're changed through roles."
  - - "\`repos\`"
    - "yes"
    - "—"
    - "Repositories at the user's identity provider."
  - - "\`password\`"
    - "—"
    - "yes"
    - "The password of a local user."
  - - "\`sudo\`, \`locked\`, \`org\`, \`posix\`"
    - "—"
    - "yes"
    - "Sudo, account lock, organization, and UID/GID. Administrators only."
`} />

**Default policy:**

- **Own account:** users read every part of their own account (`repos` only with the `git-workspace` role and an identity provider with repositories), and change their profile, password, keys, environment variables, logins, and their git, registry and HTTP credentials.
- **`<group>-admin` and org-admin:** read the accounts they manage, and change their profile, password, sudo, lock and logins, and their git, registry and HTTP credentials. Org-admins also change roles in their organization. Neither can touch an admin's account.
- **Admin:** reads and changes everything, including Kubernetes credentials, organization and UID/GID.
- **Never:** SSH keys and environment variables are only ever changed by their owner, and nobody unlocks their own account.

## Personal access tokens

### `token:create`

<CallerBadge services="API Server, Identity" />

Decides who may create a [personal access token](../identity/tokens.md#personal-access-token-pat) for a user, and with which scopes and expiry.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Username of the token owner. Required."
  - - "\`context.source\`"
    - "\`web-flow\` for a token issued to the CLI at the end of a sign-in, \`api\` for a token created through the API. Required."
  - - "Obligation \`scopes\`"
    - "JSON array of scopes the token is limited to."
  - - "Obligation \`expires_in\`"
    - "Expiry as a duration, for example \`720h\`, or \`never\`."
`} />

**Default policy:** users create tokens only for themselves, never for someone else, not even an admin. Tokens issued to the CLI after sign-in expire after 24 hours.

### `token:read`, `token:write`, `token:delete`

<CallerBadge services="API Server" />

Decide who may list, change and delete the tokens of a user. The resource is the token owner (`resource.id`); there is no context and no obligation.

**Default policy:** users manage their own tokens; org-admins and `<group>-admins` manage the tokens of the users they manage, but never an admin's.

## Example

The default policy for creating tokens, from `user.rego`:

```rego
package user

import rego.v1
import data.common

default allow := false

# admins can perform any user action except creating tokens for others
admin_denied_actions := {"token:create"}

allow if {
    common.is_admin(input.subject)
    not input.action in admin_denied_actions
}

# users can create tokens for themselves
allow if {
    input.action == "token:create"
    input.subject.username == input.resource.id
}

# tokens issued to the CLI after sign-in expire after a day
obligations["expires_in"] := "24h" if {
    input.action == "token:create"
    input.context.source == "web-flow"
}
```
