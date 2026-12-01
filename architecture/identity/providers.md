---
sidebar_position: 2
see_also:
  - label: "Signing In"
    href: /user-guide/sign-in
  - label: "Signing In over SSH"
    href: /user-guide/workspaces/connecting/authentication
  - label: "Onboarding Rules (Administration)"
    href: /user-guide/administration/users/onboarding
---

# Identity Providers

Identity providers (IdPs) hold the authoritative source of user information. k8shell has a built-in file provider for local users, provider services for GitHub and Google, and you can add your own by implementing the k8shell IdP gRPC interface. Identity acts as a proxy in front of all providers: platform services never call an IdP directly.

## Provider model

Each provider exposes the same gRPC API (`IdentityProviderService`), which Identity calls internally. Providers identify themselves with a name of the form `idp.k8shell.io/<name>`. Not every provider supports every operation; each one advertises what it supports.

<StandardInlineTable data={`
columns:
  - header: Provider
    width: 200px
  - header: ID
    width: 220px
  - header: Supports
rows:
  - - "Built-in file provider"
    - "\`idp.k8shell.io/file\`"
    - "Local users with SSH keys and passwords."
  - - "GitHub IdP"
    - "\`idp.k8shell.io/github\`"
    - "Sign-in through the OAuth web and device flows, SSH keys from GitHub, repositories, and git credentials."
  - - "Google IdP"
    - "\`idp.k8shell.io/google\`"
    - "Sign-in only, through the OAuth web flow."
`} />

:::info
The provider's name is its stable key inside Identity. It is stored on every user record as the `source` field, so later lookups always go to the provider that first resolved the user.
:::

## Provider types

### Local file provider

The built-in file provider (`idp.k8shell.io/file`) loads users from YAML files. The Helm chart generates this file from `identity.users`; this is how the initial administrator and other local users are created. Local users sign in with an SSH key, or with a password in the Console. Each local user gets an onboarding rule that allows them, with the organization, roles and sudo setting from their entry.

### GitHub

The GitHub IdP signs users in through a GitHub App. It supports the OAuth web flow for the Console and the OAuth device flow for SSH, reads the user's SSH keys from GitHub, and gives workspaces access to the user's repositories. To grant access to repositories, users may need to install the GitHub App on their account or organization; the user's profile includes a link to the app's installation page.

### Google

The Google IdP signs users in with Google (OpenID Connect, authorization code with PKCE). It is sign-in only: it has no SSH keys, repositories or git credentials, and no device flow, so users onboard in the Console. Before anything else, it checks who may sign in:

- Google Workspace accounts must belong to one of the domains in `allowedDomains` (`*` allows any Workspace).
- Personal Google accounts, such as `@gmail.com`, are refused unless `allowPersonal` is set. `personalAllowedEmails` can limit them to specific addresses.

Each username is bound to the Google account it was created for, so a different Google account can never take it over.

### Remote providers

Remote providers, such as the GitHub and Google IdPs, are separate services that run alongside Identity and are connected over gRPC. The Helm chart adds each installed provider to Identity's `remoteProviders` automatically; Identity connects at startup and registers the provider under the name it reports.

Several providers can be active at the same time. When Identity needs to find a user and doesn't know the user's provider yet, it asks the providers in name-sorted order and uses the first result.

## Onboarding decision

When a user signs in for the first time, the provider maps the user data from its downstream API onto a k8shell user and an onboarding decision. Each provider is configured with:

- an **onboard rule template**: YAML with [CEL](https://cel.dev) expressions, evaluated for every user;
- optional **onboard rules** for specific usernames, which take priority over the template.

Identity then combines the provider's result with its own [onboarding rules](./user-management.md). Identity's rules always decide the user's organization, and whether the user is allowed, rejected, or put on a waitlist when the provider leaves `action` out. When the provider does set `action`, `roles`, `sudo`, or `fullname`, those values win. If no onboarding rule matches the provider at all, the user is rejected.

The following template is the GitHub default. It maps the GitHub user object and its list of emails to a k8shell user:

```yaml
onboardRuleTemplate: |
  username: !cel "user.login"
  fullname: !cel "has(user.name) && user.name != null ? user.name : ''"
  uid: !cel "uint(user.id)"
  gid: !cel "uint(user.id)"
  email: !cel |
     emails.exists(e, e.primary == true)
      ? emails.filter(e, e.primary == true)[0].email
      : "unknown@nowhere.com"
```

For GitHub, the template can use two objects from the GitHub API:

- **`user`**: the GitHub user object (fields such as `login`, `id`, `name`).
- **`emails`**: the user's email addresses, each with `email`, `primary`, and `verified` fields.

For Google, the template can use the ID token `claims` (`sub`, `email`, `name`, `hd`, …), `personal` (true for a personal account), `uid` (derived from the account ID), and the parts of the email address: `emailLocal` (the local part without dots), `emailDomain`, and `emailProvider`.

A template can set the following fields:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Notes
rows:
  - - "\`username\`"
    - "The k8shell username. It is used in hostnames and Kubernetes names, so it must be lowercase letters, digits and dashes."
  - - "\`fullname\`, \`email\`"
    - "The user's display name and email address."
  - - "\`uid\` / \`gid\`"
    - "The Linux user and group ID of the user in workspaces."
  - - "\`action\`"
    - "\`allow\`, \`reject\`, or \`waitlist\`. Leave it out to let Identity's onboarding rules decide."
  - - "\`roles\`"
    - "Roles to assign. Roles that don't exist in the user's organization are dropped."
  - - "\`sudo\`"
    - "Whether the user gets sudo in their workspaces."
  - - "\`organization\`"
    - "Requests an organization. The user is placed in it only if an onboarding rule of that organization matches."
`} />

Fixed rules for specific usernames use the same fields, for example:

```yaml
onboardRules:
  - username: "alice"
    action: "allow"
    roles: ["admin"]
    sudo: true
```
