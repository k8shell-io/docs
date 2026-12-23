---
sidebar_position: 5
title: Adding Users
---

# Adding Users

Local users are defined in the chart values under `identity.users`. They are meant for the first administrators and for installations without an identity provider. Other users usually sign in through an [identity provider](/configuration/basic-configuration/identity-providers), or are created by an administrator in the Console. See [Kinds of users](/architecture/identity/user-management#kinds-of-users).

## Define users

```yaml
identity:
  users:
    - username: admin
      uid: 1001
      gid: 1001
      organization: default
      roles: [admin]
      sudo: true
      fullname: Administrator
      email: admin@example.com
      publicKey: "ssh-ed25519 AAAA... admin@example.com"
      password: "$2y$10$..."   # bcrypt hash

    - username: alice
      uid: 1002
      gid: 1002
      organization: default
      roles: [local-standalone, local-inject]
      email: alice@example.com
      publicKey: |
        ssh-ed25519 AAAA... alice@laptop
        ssh-ed25519 AAAA... alice@desktop
```

:::NumberedList
* **Required fields.** Each user needs `username`, `uid`, `gid` and `organization`. The organization must be declared in `identity.organizations`; `default` is declared by default. See [Organizations and Quotas](/configuration/basic-configuration/organizations).
* **UID and GID.** They are the user's IDs in every workspace. Choose IDs that the workspace images don't already use, for example not 1000, which some images give to a built-in user.
* **Sign-in.** Give an SSH public key, a password, or both. `publicKey` takes several keys, one per line. `password` is a bcrypt hash: `htpasswd -nbBC 10 "" '<password>' | tr -d ':\n'`.
* **Roles and sudo.** `roles` and `sudo` decide what the user may do. See [Roles](#roles).
* **Apply.** Upgrade the release. Identity restarts and reads the new list.
:::

Sign-in to the Console with a password also needs `apiServer.localProvider.enabled: true`. All `identity.users` fields are listed in the [values reference](/configuration/helm-charts/service-values#identity).

To keep users apart from the other values, put them in their own file and pass both:

```bash
helm upgrade --install k8shell oci://ghcr.io/k8shell-io/charts/k8shell \
  --version 2.1.0 --namespace k8shell-system \
  -f k8shell-values.yaml -f users.yaml
```

## Roles

The roles a new installation knows, and what the [default policies](/architecture/authz/policy-domains) allow them:

<StandardInlineTable data={`
columns:
  - header: Role
    width: 230px
  - header: Created by
    width: 190px
  - header: Allows by default
rows:
  - - "\`admin\`"
    - "Identity, built in"
    - "Administrator of the whole platform, with every blueprint."
  - - "\`org-admin\`"
    - "Identity, built in"
    - "Administrator of the user's organization, with every blueprint of it."
  - - "\`local-standalone\`"
    - "The chart (\`identity.roles\`)"
    - "Create workspaces in the k8shell cluster."
  - - "\`local-inject\`"
    - "The chart (\`identity.roles\`)"
    - "Inject workspaces into existing workloads of the k8shell cluster."
  - - "\`git-workspace\`"
    - "The chart (\`identity.roles\`)"
    - "Use the repositories of a git identity provider and create workspaces from them."
  - - "\`clusters\`"
    - "The chart, with [clusters](/configuration/clusters/) enabled"
    - "Create clusters of their own and use them."
  - - "\`cluster-standalone\`"
    - "The chart, with clusters enabled"
    - "Create workspaces in their own clusters."
  - - "\`cluster-inject\`"
    - "The chart, with clusters enabled"
    - "Inject workspaces into workloads of their own clusters."
  - - "\`<group>-admin\`, \`<group>-user\`"
    - "You, in an organization"
    - "A \`<group>-admin\` administers the users of the organization who hold \`<group>-user\`."
  - - "\`record-shell\`, \`record-exec\`, \`record-tcpip\`, \`record-sftp\`"
    - "You, in an organization"
    - "The user's sessions of that type are recorded."
  - - "\`session-recorder\`"
    - "You, in an organization"
    - "Read their own recordings and override the recording of their own workspaces."
  - - "\`detect-<category>\`, \`detect-all\`"
    - "You, in an organization"
    - "Worktrace watches the user's workspaces for that category of threat, or for all."
`} />

The roles of Identity and the chart are global: they exist in every organization. Roles you create belong to one organization; the default policies recognize the ones above by their names.

A user without one of the workspace roles can't create workspaces. Administrators need none of them, except `git-workspace` for repositories.

Roles that don't exist are dropped from the user. Users can use the blueprints that name one of their roles: `admin` and `org-admin` may use all of them; set a blueprint's roles in the Console. See [Roles](/architecture/identity/user-management#roles).

## How changes apply

Identity creates the user in its database the first time the user signs in, from the values and the onboarding rule the chart adds for each user. After that:

<StandardInlineTable data={`
columns:
  - header: Change in the values
    width: 280px
  - header: Effect
rows:
  - - "\`password\`"
    - "Replaces the user's password at the next sign-in, also one the user changed in the Console."
  - - "\`publicKey\`"
    - "Applies at the next sign-in. Keys the user added in the Console stay valid too."
  - - "\`roles\`, \`sudo\`, \`organization\`, \`uid\`, \`gid\`, \`fullname\`, \`email\`"
    - "Not applied to an existing user. Change them in the Console."
  - - "User removed from the list"
    - "The account is disabled at its next sign-in attempt. Delete it in the Console to remove it."
`} />

New users get the login shell `/bin/bash`, whatever `shell` says in the values ([k8shell#36](https://github.com/k8shell-io/k8shell/issues/36)); when the workspace image has no `bash`, `/bin/sh` is used.
