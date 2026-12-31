---
sidebar_position: 3
see_also:
  - label: "Signing In"
    href: /user-guide/sign-in
  - label: "Your Profile"
    href: /user-guide/account/profile
  - label: "Organizations (Administration)"
    href: /user-guide/administration/organizations
  - label: "Users (Administration)"
    href: /user-guide/administration/users/
---

# User Management

Identity manages the full lifecycle of a k8shell user: admitting new users through identity providers and onboarding rules, creating local users, signing users in, keeping their profiles in sync with the provider, and assigning roles.

## Kinds of users

k8shell has two kinds of users:

- **IdP users** are onboarded through an [identity provider](./providers.md), such as GitHub or Google, the first time they sign in. The provider remains the authoritative source of their profile.
- **Local users** are defined in the Helm chart (`identity.users`, served by the built-in file provider) or created by an administrator in the Console or through the API. They have no external provider.

The sign-in methods a user may use are decided by the `user:auth` policy, see [Users and Tokens](../authz/domain-user.md). The default policy allows:

<StandardInlineTable data={`
columns:
  - header: User
    width: 160px
  - header: SSH
    width: 220px
  - header: Console
rows:
  - - "IdP user"
    - "SSH key"
    - "Sign-in with the identity provider"
  - - "Local user"
    - "SSH key or password"
    - "Password"
`} />

## Onboarding

### Capability negotiation

Before starting an onboarding flow, callers can query `GetUserOnboardCapability` to find out which onboarding methods are available for a username. Identity asks its providers in name-sorted order and returns the first result. This lets the SSH Proxy and API Server pick the right flow without IdP-specific logic.

### Device flow

The device flow needs no browser redirect. The SSH Proxy uses it when an unknown user connects over SSH. Only the GitHub IdP supports it.

:::NumberedList
* The SSH Proxy calls `OnboardUserDeviceFlow`, specifying the username and the IdP.
* Identity forwards the request to the IdP, which returns a device code and a verification URI.
* The SSH Proxy shows the verification URI and user code in the terminal. The user opens the URI in a browser and authorizes the request on the IdP's site.
* The SSH Proxy calls `CompleteUserDeviceFlow`. Identity resolves the user through the IdP, applies the onboarding rules, and, when the IdP provides git tokens, creates a dynamic [git credential](./credential-helpers.md) for the user.
:::

### Web flow

The API Server uses the web flow for sign-in to the Console. All identity providers support it.

:::NumberedList
* The API Server calls `OnboardUserWebFlow`, specifying the IdP and a redirect URI. Identity forwards the request to the IdP, which returns an authorization URL.
* The API Server redirects the user's browser to the authorization URL. The user signs in and consents on the IdP's site.
* The IdP redirects the browser back to the Console with an authorization code and an opaque state. The API Server calls `CompleteUserWebFlow` with the code and state.
* Identity decodes the state to find the IdP, has the IdP exchange the code for the user's profile, applies the onboarding rules, creates or updates the user record, issues a [JWT](./tokens.md), and, when the IdP provides git tokens, creates a dynamic [git credential](./credential-helpers.md).
:::

### Onboarding rules

Onboarding rules decide whether a user who signs in for the first time is admitted, and with which organization, roles and sudo setting. Administrators manage them in the Console or through the API; default rules can also be seeded from the Identity configuration. Each rule has:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 180px
  - header: Description
rows:
  - - "IdP"
    - "The provider the rule applies to, \`local\`, or \`*\` for any provider."
  - - "Username pattern"
    - "One username, a comma-separated list of usernames, or \`*\` for anyone."
  - - "Organization"
    - "The organization the user is placed in."
  - - "Action"
    - "\`allow\`, \`reject\`, or \`waitlist\`."
  - - "Priority"
    - "Decides between matching rules of the same kind. Lower wins."
  - - "Roles, sudo"
    - "What the user gets when the rule allows them."
`} />

A rule for a single username always wins over a list, and a list wins over `*`. If no rule matches, the user is rejected, so a deployment needs at least a catch-all rule for each identity provider it uses. The provider's own decision can override the action, roles and sudo setting, see [Onboarding decision](./providers.md#onboarding-decision).

A user who hits a `waitlist` rule is not onboarded yet. The request appears in the Console, where an administrator of the organization approves or rejects it. Onboarding also respects the license's limit on users per organization.

### IdP application registration

Each remote identity provider needs an application registered at the provider, which gives a **client ID** and **client secret** for the IdP's configuration:

- **GitHub:** a GitHub App. Its callback URL is the Console's `/auth/callback` page, and device flow must be enabled for onboarding over SSH. The app needs read access to the user's email addresses and access to repository contents.
- **Google:** an OAuth client of type "Web application". Its authorized redirect URIs must include the Console's `/auth/callback` page. It requests the `openid`, `email`, and `profile` scopes.

These values belong to the IdP's configuration, not to Identity.

## Local users and passwords

Administrators create and delete local users in the Console or through the API. A new user gets its own private group, the login shell `/bin/bash` (`/bin/sh` when the workspace image has no `bash`), and no sudo unless set otherwise.

Local users can sign in with a password:

- **Lockout.** After 5 failed password attempts in a row, the account is locked for 15 minutes (`passwordLockout`). An administrator can clear the lockout.
- **Reset.** A user who forgot their password can request a reset link by email, valid for 1 hour (`passwordReset`). This needs an SMTP server (`smtp`).
- **Change.** Users change their own password in the Console; administrators can set it for any local user.

## Roles

Roles grant permissions in the authorization policies. Blueprints, cluster plans and announcements name the roles whose users may use or see them. There are two built-in roles:

- **`admin`**: administrator of the whole platform.
- **`org-admin`**: administrator of the user's organization.

The chart creates more global roles, and the default policies recognize some role names; all of them are listed in [Roles](/configuration/basic-configuration/adding-users#roles).

Administrators add roles scoped to one organization. An organization role may have the name of a global role; since blueprints, plans and announcements match roles by name, both count as the same role. Global roles, which exist in every organization, come from the chart values and can't be changed in the Console or the API. Users get roles from the onboarding rule that admitted them, and administrators can add or remove roles later.

## User resolution and refresh

On every lookup, Identity first checks its database for the user. If the record of an IdP user is missing, expired, or marked invalid, Identity asks the provider that onboarded the user to refresh the profile. When the provider returns an updated profile, Identity updates the record and resets the expiry; when the provider can no longer find the user, the record is marked invalid. For IdP users, the database is a cache of the provider's data; the provider remains authoritative.

## User record

Each user is one row in the `identity.users` table.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 180px
  - header: Description
rows:
  - - "\`username\`"
    - "Primary key."
  - - "\`organization\`"
    - "The organization the user belongs to."
  - - "\`is_valid\`"
    - "When \`false\`, the account is disabled and all logins are rejected."
  - - "\`locked\`"
    - "When \`true\`, all logins are blocked regardless of other account state."
  - - "\`expires_at\`"
    - "Time after which the record is stale and refreshed from the provider."
  - - "\`uid\` / \`gid\`"
    - "Linux user and primary group IDs of the user in workspaces."
  - - "\`fullname\`, \`email\`"
    - "Display name and email address."
  - - "\`shell\`"
    - "Login shell in workspaces."
  - - "\`sudo\`"
    - "Whether the user has sudo in workspaces."
  - - "\`password\`"
    - "Bcrypt hash of a local user's password. Empty for IdP users."
  - - "\`auth_keys\`"
    - "SSH public keys registered in Identity."
  - - "\`source\`"
    - "The identity provider that owns the record, or \`local\`."
  - - "\`roles\`"
    - "The user's roles."
  - - "\`manage_repos\`, \`git_address\`"
    - "Set by a git provider: a link where the user manages repository access (for GitHub, the app's installation page) and the address for git operations."
`} />

## SSH public key authentication

A user's SSH public keys come from two sources:

- **Keys registered in Identity**, by the user in the Console or by an administrator. They are stored in `auth_keys`.
- **Keys from the provider.** The GitHub IdP reads the keys registered on the user's GitHub account.

When the SSH Proxy authenticates a connection, it calls Identity's `AuthUserPublicKey` with the presented key. Identity checks the keys in `auth_keys` first and, if none matches, the keys from the user's provider.
