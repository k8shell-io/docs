---
sidebar_position: 4
title: Identity Provider Values
---

# Identity Provider Values

The chart can install two identity providers, GitHub and Google. Each one uses the platform values (`certManager`, `grpc`, `authEnabled`, `imageRegistry`, `nats`, `postgresql`), requires `postgresql.enabled`, and is added to Identity's remote providers automatically. See [Identity Providers](/architecture/identity/providers).

A provider maps each user to a k8shell user and an onboarding decision, see [Onboarding decision](/architecture/identity/providers#onboarding-decision). Identity admits a user only if one of its onboarding rules allows the provider, for example a rule in [identity.onboardRules](service-values.md#identityonboardrules) with `idp: idp.k8shell.io/github`. Fields marked as secret fields take a value or a Secret reference, see [Secret fields](index.md#secret-fields).

### idpGithub

The GitHub identity provider: users sign in with GitHub, through a GitHub App. With it, the chart adds the `git-blueprints` ConfigMap to the Provisioner, and the default custom blueprint becomes `git-dev`. For the GitHub App, see [IdP application registration](/architecture/identity/user-management#idp-application-registration).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the GitHub identity provider. Default: \`false\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/idp-github\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the provider's version in this release"
  - - "\`githubUserTemplate\`"
    - "Not read by the GitHub provider in this release; it maps users with \`github.onboardRuleTemplate\` ([k8shell#37](https://github.com/k8shell-io/k8shell/issues/37)). Default: a CEL template"
`} />

#### idpGithub.github

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`clientId\`"
    - "Required. Client ID of the GitHub App; a [secret field](/configuration/helm-charts#secret-fields). Default: \`{}\`"
  - - "\`clientSecret\`"
    - "Required. Client secret of the GitHub App; a secret field. Default: \`{}\`"
  - - "\`appSlug\`"
    - "The GitHub App's slug, the last part of \`https://github.com/apps/<slug>\`. Used for the link to the app's installation page, where users grant access to their repositories. Default: \`k8shell-io\`"
  - - "\`onboardRules\`"
    - "Fixed rules for specific GitHub usernames, matched without regard to case. They take priority over \`onboardRuleTemplate\`. Fields: \`username\`, \`fullname\`, \`email\`, \`organization\`, \`uid\`, \`gid\`, \`sudo\`, \`action\`, \`roles\`. Default: \`[]\`"
  - - "\`onboardRuleTemplate\`"
    - "YAML with CEL expressions (\`!cel\`), evaluated for every other user against the GitHub \`user\` and \`emails\`. It is a string so that Helm keeps the \`!cel\` tags. Default: the username from the GitHub login, the full name, uid and gid from the GitHub user ID, and the primary email address"
`} />

### idpGoogle

The Google identity provider: users sign in with Google Workspace accounts and, if allowed, personal Google accounts. It is sign-in only, without SSH keys or repositories, so users onboard in the Console.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the Google identity provider. Default: \`false\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/idp-google\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the provider's version in this release"
`} />

#### idpGoogle.google

The checks of who may sign in (`allowedDomains` to `personalAllowedEmails`) come first. The onboarding rules and the template only apply to users who pass them.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`clientId\`"
    - "Required. Client ID of an OAuth client of type Web application in the Google Cloud Console (APIs and Services, Credentials); a [secret field](/configuration/helm-charts#secret-fields). Its authorized redirect URIs must include the Console's \`/auth/callback\` page. Default: \`{}\`"
  - - "\`clientSecret\`"
    - "Required. Client secret of the OAuth client; a secret field. Default: \`{}\`"
  - - "\`allowedDomains\`"
    - "Google Workspace domains (the \`hd\` claim) that may sign in. \`*\` allows any Workspace. Empty: none. Default: \`[]\`"
  - - "\`allowPersonal\`"
    - "Allow personal Google accounts (no \`hd\` claim), such as \`@gmail.com\` accounts. Default: \`false\`"
  - - "\`personalEmailDomains\`"
    - "Email domains accepted for personal accounts. Empty: \`gmail.com\` and \`googlemail.com\`. Default: \`[]\`"
  - - "\`personalAllowedEmails\`"
    - "Limits personal sign-in to these email addresses. Empty: any personal account with an accepted domain. Default: \`[]\`"
  - - "\`onboardRules\`"
    - "Fixed rules for specific usernames, as the template produces them. They take priority over \`onboardRuleTemplate\`, but never bypass the checks above. Same fields as the GitHub provider's \`onboardRules\`. Default: \`[]\`"
  - - "\`onboardRuleTemplate\`"
    - "YAML with CEL expressions (\`!cel\`), evaluated for every other user. It can use the ID token \`claims\`, \`personal\`, \`uid\`, \`emailLocal\`, \`emailDomain\` and \`emailProvider\`. It is a string so that Helm keeps the \`!cel\` tags. Default: the username from the local part of the email address, the full name and email from the claims, and uid and gid from \`uid\`"
`} />
