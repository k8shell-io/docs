---
sidebar_position: 4
title: Identity Providers
---

# Identity Providers

The k8shell chart contains two identity providers: GitHub (`idpGithub`) and Google (`idpGoogle`). Both are off by default. When you enable one, the chart deploys it and adds it to Identity's list of remote providers, and the Console shows a sign-in button for it. How providers work is explained in [Identity Providers](/architecture/identity/providers); this page shows how to set them up.

<StandardInlineTable data={`
columns:
  - header: Provider
    width: 120px
  - header: Console sign-in
    width: 150px
  - header: SSH onboarding
    width: 150px
  - header: What else it gives
rows:
  - - "GitHub"
    - "Yes"
    - "Yes, device flow"
    - "SSH keys from GitHub, repositories, git credentials."
  - - "Google"
    - "Yes"
    - "No"
    - "Sign-in only. Users onboard in the Console."
`} />

Providers of your own that run in the cluster are added to the same list with `identity.remoteProviders`.

Both providers need PostgreSQL (`postgresql.enabled`, the default). The chart stops with an error when it is off, or when a provider's client ID or secret is missing.

## Callback URL

Both providers send the browser back to the Console's `/auth/callback` page after sign-in:

```
<frontend.scheme>://<frontend.host>/auth/callback
```

For example `https://k8shell.example.com/auth/callback`. Register this URL at GitHub or Google before you install the provider.

## Who gets in

A provider only signs users in. Identity's [onboarding rules](/architecture/identity/user-management#onboarding-rules) decide whether a new user is admitted, and into which organization. If no rule matches, the user is rejected. So for each provider you enable, add at least one rule to `identity.onboardRules`:

```yaml
identity:
  onboardRules:
    # one GitHub user as administrator
    - idp: idp.k8shell.io/github
      usernamePattern: alice
      org: default
      action: allow
      roles: [admin, git-workspace]
      sudo: true
    # every other GitHub user waits for an administrator's approval
    - idp: idp.k8shell.io/github
      usernamePattern: "*"
      org: default
      action: waitlist
      priority: 1000
```

`usernamePattern` is one username, a comma-separated list, or `*`. A rule for one username wins over a list, and a list wins over `*`. `org` must be an organization of `identity.organizations`, see [Organizations and Quotas](/configuration/basic-configuration/organizations). The `git-workspace` role gives a user the repositories and git workspaces of the provider in the default policies. Give users who are not administrators the roles that let them create workspaces, such as `local-standalone`; see [Roles](/configuration/basic-configuration/adding-users#roles).

Identity adds the rules of the chart that are missing when it starts, and never changes a rule that already exists. Change existing rules in the Console (organization, **Onboard rules** tab) or through the API.

## GitHub

The GitHub provider signs users in through a GitHub App.

:::NumberedList
* **Create a GitHub App.** On GitHub, open **Settings → Developer settings → GitHub Apps → New GitHub App**, in your user account or in an organization.
* **Set the callback URL.** Enter the [callback URL](#callback-url) as **Callback URL**. Check **Enable Device Flow**, so that users can onboard over SSH. k8shell uses no webhooks: uncheck **Active** under **Webhook**.
* **Set the permissions.** Under **Account permissions**, set **Email addresses** to read-only. Under **Repository permissions**, set **Contents** to read-only, or to read and write if users push from workspaces, and **Pull requests** to read-only for workspaces of pull requests.
* **Get the credentials.** After you create the app, note its **Client ID**, generate a **client secret**, and note the app's slug, the last part of its public link `https://github.com/apps/<slug>`.
* **Store the credentials.** Put the client ID and secret into a Kubernetes Secret in the release namespace, for example `kubectl create secret generic k8shell-github --namespace k8shell-system --from-literal=client-id=... --from-literal=client-secret=...`.
* **Enable the provider.** Set the values below, add [onboarding rules](#who-gets-in) for `idp.k8shell.io/github`, and upgrade the release.
:::

```yaml
idpGithub:
  enabled: true
  github:
    clientId:
      secretName: k8shell-github
      secretKey: client-id
    clientSecret:
      secretName: k8shell-github
      secretKey: client-secret
    appSlug: my-k8shell-app
```

`clientId` and `clientSecret` are [secret fields](/configuration/helm-charts#secret-fields): `value` inline, or `secretName` and `secretKey`. `appSlug` builds the link to the app's installation page, which users see in their profile: signing in authorizes the app, but to give workspaces access to their repositories users install the app on their account or organization.

The GitHub provider doesn't check membership in a GitHub organization or team. Limit who gets in with the onboarding rules: allow the usernames you know, and reject or waitlist the rest.

With the GitHub provider enabled, the Provisioner also loads the git blueprints, and `git-dev` becomes the default blueprint for repositories without a k8shell file (`provisioner.defaultCustomBlueprint`).

### What a GitHub user gets

`idpGithub.github.onboardRuleTemplate` maps the GitHub user to a k8shell user with [CEL](https://cel.dev) expressions: by default the GitHub login as username, the GitHub user ID as UID and GID, and the primary email address. `idpGithub.github.onboardRules` sets fixed values for single usernames and takes priority over the template:

```yaml
idpGithub:
  github:
    onboardRules:
      - username: alice
        action: allow
        roles: [admin]
        sudo: true
```

When a provider rule or the template sets `action`, `roles` or `sudo`, those values win over Identity's rule; the organization always comes from Identity's rules. See [Onboarding decision](/architecture/identity/providers#onboarding-decision) for the fields and the objects a template can use.

## Google

The Google provider signs users in with Google accounts, through OpenID Connect. It has no SSH keys and no device flow: Google users onboard in the Console, and add an SSH key there to connect over SSH.

:::NumberedList
* **Create an OAuth client.** In the Google Cloud Console, open **APIs & Services → Credentials → Create credentials → OAuth client ID**, with the application type **Web application**. Configure the OAuth consent screen first if Google asks for it.
* **Set the redirect URI.** Add the [callback URL](#callback-url) to **Authorized redirect URIs**.
* **Get the credentials.** Note the client ID and the client secret, and store them in a Kubernetes Secret in the release namespace, as for GitHub.
* **Choose who may sign in.** Set `allowedDomains`, `allowPersonal`, or both. With neither, nobody could sign in, and the provider doesn't start.
* **Enable the provider.** Set the values below, add [onboarding rules](#who-gets-in) for `idp.k8shell.io/google`, and upgrade the release.
:::

```yaml
idpGoogle:
  enabled: true
  google:
    clientId:
      secretName: k8shell-google
      secretKey: client-id
    clientSecret:
      secretName: k8shell-google
      secretKey: client-secret
    # Google Workspace domains whose accounts may sign in; "*" allows any Workspace
    allowedDomains: [example.com]
    # personal accounts such as @gmail.com
    allowPersonal: false
```

The provider checks these settings before anything else, so a mistake in the template can't let anyone in:

<StandardInlineTable data={`
columns:
  - header: Value
    width: 220px
  - header: Effect
rows:
  - - "\`allowedDomains\`"
    - "Google Workspace domains (the account's \`hd\` claim) that may sign in. \`*\` allows any Workspace. Empty: no Workspace account."
  - - "\`allowPersonal\`"
    - "Allows personal Google accounts, which have no Workspace domain. Off by default."
  - - "\`personalEmailDomains\`"
    - "Email domains a personal account may have. Default: \`gmail.com\` and \`googlemail.com\`."
  - - "\`personalAllowedEmails\`"
    - "Limits personal accounts to these addresses. Empty: any personal account."
`} />

The account's email address must be verified.

### What a Google user gets

The default `idpGoogle.google.onboardRuleTemplate` takes the local part of the email address, without dots, as the username: `jane.doe@example.com` becomes `janedoe`. A username must be lowercase letters, digits and dashes, and is bound to the Google account it was created for. `idpGoogle.google.onboardRules` sets fixed values for single usernames, as for GitHub. They never bypass the domain and account checks above.

:::note
A Google OAuth app whose publishing status is **Testing** issues refresh tokens that expire after 7 days. Its users are then marked invalid and must sign in again.
:::

## Local users

Local users from `identity.users` sign in with an SSH key, and with a password in the Console when `apiServer.localProvider.enabled` is set. They can be used together with GitHub and Google. See [Adding Users](/configuration/basic-configuration/adding-users).

All values of both providers are listed in the [identity provider values reference](/configuration/helm-charts/identity-provider-values#idpgithub).
