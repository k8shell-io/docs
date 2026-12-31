---
sidebar_position: 2
title: Access Tokens
see_also:
  - label: Tokens
    href: /architecture/identity/tokens
  - label: User and Token Policies
    href: /architecture/authz/domain-user
---

# Access Tokens

A personal access token lets a script or a tool act as you: call k8shell's API, or fetch and push through the git proxy. It starts with `k8sh_`. A token has your permissions, narrowed by the scopes you give it; it never has more. See [Personal access token (PAT)](/architecture/identity/tokens#personal-access-token-pat).

Open the user menu under your name and select **Access tokens**, or the **Access tokens** tab of your [profile](/user-guide/account/profile).

![The Access tokens tab](./img/access-tokens.light.webp "The Access tokens tab with the tokens of running workspaces")

- **Name**: the name you gave the token.
- **Token preview**: the first characters of the token, so you can tell tokens apart.
- **Expires**: when the token stops working, or **Never**.
- **Last used**: when the token was last used, or **Never used**.
- **Status**: **Active** or **Inactive**.

## Creating a token

1. Select **Add access token**.
2. Enter a **Token name** that says what the token is for, for example `backup-script`.
3. Choose the **Expiration**: **7 days** to **90 days**, **Custom...** with an **Expiration date**, or **No expiration**. With a date, the token works until the end of that day.
4. Leave **Active** checked, unless the token should start switched off.
5. Under **Select scopes**, check what the token may do.
6. Select **Create token**.

![Creating an access token](./img/access-token-create.light.webp "The Create access token form with a scope selected")

The Console shows the token once, under **Access token created**. Select **Copy token**, store the token somewhere safe, for example a password manager, and select **Close**. k8shell keeps only a hash of it, so nobody can show it to you again.

### Scopes

Each scope allows one kind of action, such as `workspace:list` or `git:push`:

- Checking a scope with `*`, such as `workspace:*`, covers every scope below it.
- **:self** limits a scope to your own resources. It's checked for you wherever it's available; keep it unless the token must reach other users' resources.
- **Grant all permissions** gives the token every scope, `*`. The token can then do everything you can.

The form lists every scope, including those only administrators can use. A scope you aren't allowed by policy does nothing for your token.

<StandardInlineTable data={`
columns:
  - header: To
    width: 280px
  - header: Check
rows:
  - - "Use the git proxy"
    - "\`git:fetch\`, and \`git:push\` to push"
  - - "Manage your workspaces from a script"
    - "\`workspace:*\` with **:self**"
  - - "Read your profile"
    - "\`user:read:profile\` with **:self**"
  - - "Use workspaces from a program"
    - "The scopes in [SDKs](/sdk/#before-you-start), with **:self**"
  - - "List your sessions"
    - "\`session:list\` with **:self**"
`} />

See [Available scopes](/architecture/identity/tokens#available-scopes) for the full list.

## Using a token

Send the token in the `Authorization` header of a request to the API, at your Console's address under `/api/v1`. Keep it in an environment variable rather than in a script:

```bash
# read the token without echoing it, keep it out of the shell history
read -rs K8SHELL_TOKEN && export K8SHELL_TOKEN

# your profile, as JSON (scope user:read:profile)
curl -H "Authorization: Bearer $K8SHELL_TOKEN" \
  https://k8shell.example.com/api/v1/me/profile
```

A request fails if the token has expired or is inactive, or if no scope of the token covers it. See [API](/architecture/api-server/api) and [API clients](/architecture/api-server/authentication#api-clients).

For git, the token is the password; see [The git proxy](/user-guide/workspaces/working/git-and-credentials#the-git-proxy).

## Changing a token

Select a token to open **Edit token**. You can change its scopes and **Active**; select **Save**. The name and the expiry can't be changed. For a different expiry, create a new token.

## Revoking a token

Select the tokens' checkboxes, then **Revoke tokens** in the toolbar, and confirm. A revoked token stops working at once and stays in the list as **Inactive**.

**Deactivate tokens** and **Activate tokens** switch tokens off and on again. In this release, revoking is the same as deactivating: **Activate tokens** also brings back a revoked token ([k8shell#46](https://github.com/k8shell-io/k8shell/issues/46)).

Expired tokens disappear from the list about 6 hours after they expire.

## Tokens you didn't create

- **Your workspaces' tokens** are named after the workspace, for example `hbenes-1ebebb2`, and never expire. k8shell creates one when the workspace starts and deletes it when the workspace stops. The workspace uses it to use your credentials and for `passwd`. If you revoke or change it, these stop working in that workspace until it starts again.
- **Tokens named `OAuth-`** followed by random characters come from signing in from a command-line client. They expire after 24 hours by default.

Your organization's administrators can see and revoke your tokens, but nobody can create a token for you. See [token:read, token:write, token:delete](/architecture/authz/domain-user#tokenread-tokenwrite-tokendelete).
