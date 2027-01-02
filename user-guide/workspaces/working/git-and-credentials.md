---
sidebar_position: 3
title: Git and Credentials
see_also:
  - label: Credential Gateway
    href: /architecture/gateway/
  - label: Credentials
    href: /architecture/identity/credentials
  - label: Tokens
    href: /architecture/identity/tokens
---

# Git and Credentials

`git`, `docker` and `kubectl` in a workspace use passwords and tokens that you keep in k8shell. You add the credentials once, in the Console, and every workspace you start uses them. The workspace never gets them: its requests go through k8shell, which adds the credential on the way. So no program in the workspace, an AI agent for example, can read them.

## Credentials in the Console

Open the user menu under your name at the bottom of the sidebar and select **Credentials**; see [The user menu](/user-guide/console-tour#the-user-menu). The list shows each credential's **Service**, **Scope**, **Subject**, **Created**, **Updated**, **Last used** and **Status**.

![Adding a credential](./img/credentials-add.light.webp "The Add credential form with the Type menu open")

To add a credential:

1. Select **Add credential**.
2. Choose the **Type**: **Git**, **Registry**, **Kubernetes** or **HTTP**. **HTTP** is there when your installation supports it.
3. Fill in the fields of that type; the table below says what goes in them.
4. Leave **Active** checked and select **Add credential**.

You have at most one credential per type and **URL** or **Namespace**. One you add, change or remove takes effect within a minute, without a restart.

<StandardInlineTable data={`
columns:
  - header: Type
    width: 120px
  - header: Fields
  - header: Used by
    width: 200px
rows:
  - - "**Git**"
    - "**URL**: the scheme and host of the git server, exactly as git asks for it, for example \`https://github.com\` or \`https://git.example.com:8443\`, without a path or a trailing \`/\`. **Username**: your user name there. **Secret**: a token or password."
    - "\`git\` over HTTPS."
  - - "**Registry**"
    - "**URL**: the registry as \`docker\` names it, for example \`ghcr.io\` or \`registry.example.com:5000\`; for Docker Hub \`https://index.docker.io/v1/\`. **Username** and **Secret**."
    - "\`docker\`, with Podman in the workspace."
  - - "**Kubernetes**"
    - "**Namespace** and **Service account**. No secret: k8shell asks Kubernetes for a short-lived token each time."
    - "\`kubectl\`, \`helm\` and other Kubernetes clients."
  - - "**HTTP**"
    - "**Authentication**: **Bearer token**, **Username and password** or **Custom header**. **URL**: an \`https://\` address; the credential is used for it and everything below it. **Username** or **Header name**, for example \`X-Api-Key\`. **Secret**: the token, password or value of the header."
    - "Any program that calls the address."
`} />

Select a credential to edit it. Its form is titled **Edit git credential**, for example. Leave **Secret** empty to keep the stored one; a new address needs the secret again. Select the checkboxes of several credentials for **Activate credentials**, **Deactivate credentials** and **Delete credentials**. An inactive credential is kept but not used.

### Who may add what

By default you add and change your own **Git**, **Registry** and **HTTP** credentials. **Kubernetes** credentials are added by administrators, so the type is disabled in your menu. Your installation's policy can differ; see [user:read, user:write](/architecture/authz/domain-user#userread-userwrite).

If you signed in with GitHub, k8shell created a git credential for GitHub when you first signed in. It takes a current token from your GitHub sign-in each time and stores none.

## What the workspace sees

When the workspace starts, k8shell sets up the tools it finds. No password or token of yours is in these files:

<StandardInlineTable data={`
columns:
  - header: Tool
    width: 120px
  - header: Set up
rows:
  - - "\`git\`"
    - "In \`~/.gitconfig\`: \`user.name\` is your k8shell user name and \`user.email\` your email address. When the image has \`git\`."
  - - "\`kubectl\`"
    - "\`~/.kube/config\` with a context for each of your Kubernetes credentials, named after its namespace. When your installation allows Kubernetes credentials. The file is written again at every start ([k8shell#45](https://github.com/k8shell-io/k8shell/issues/45))."
`} />

`user.name` and `user.email` are set again at every start. To commit under another name in one repository, set it there:

```bash
# only for this repository; the global setting stays
git config user.name "Hana Benes"
```

## Git

With a git credential for the host, `git clone`, `pull` and `push` over HTTPS don't ask for a password:

```bash
# the credential for https://github.com is used
git clone https://github.com/brightline/routing.git
```

If git asks for a user name and password, there's no active credential for that exact URL. For `git` over SSH, forward your SSH agent instead; see [Agent forwarding](/user-guide/workspaces/connecting/forwarding#agent-forwarding).

## Container registries

With a registry credential, `docker pull` and `docker push` against that registry need no `docker login`:

```bash
# the credential for ghcr.io is used
docker pull ghcr.io/brightline/routing:latest
```

Don't use `docker login`: it writes the password you enter to `~/.docker/config.json` in the workspace, where every program can read it. Add a registry credential instead.

## Kubernetes

With a Kubernetes credential for a namespace, `kubectl` acts there as the service account named in it. With a credential for the workspace's own namespace, that one is the default:

```bash
# the namespace of the workspace is the default
kubectl get pods
```

The service account and its permissions are created by an administrator; see [Kubernetes credentials](/architecture/identity/credentials#kubernetes-credentials). The workspace's namespace is in the **Namespace** column of the [workspace list](/user-guide/workspaces/#the-list).

To use your own kubeconfig for another cluster, keep it under another name and select it with `KUBECONFIG`, so it doesn't collide with the file k8shell writes:

```bash
# use a kubeconfig of your own
export KUBECONFIG=~/.kube/other-cluster.yaml
```

You have a context for each of your Kubernetes credentials, named after its namespace:

```bash
# the namespaces you have credentials for
kubectl config get-contexts

# work in another one
kubectl config use-context team-a
```

## Other APIs

With an HTTP credential, call the API without a token; k8shell adds it:

```bash
# the credential for https://api.example.com/v1 is used
curl https://api.example.com/v1/items
```

The API's answer comes without cookies.

### Programs that insist on a token

Some programs don't start without a token or key of their own. Give them any text as a placeholder: they send it, and k8shell replaces it with the credential on the way out. The real token never reaches the workspace.

A program can do everything the token allows, so create one with only the rights you need. The credential applies to all your workspaces: a program there that is signed in to the same address with a token of its own gets yours instead.

#### GitHub CLI

Add an HTTP credential of the type bearer token for `https://api.github.com`, then:

```bash
# any text will do, it is replaced
export GH_TOKEN=placeholder
gh pr list
```

- **git commands**: `gh repo clone` and `gh pr checkout` use your git credential for `github.com`.
- **Release files**: `gh release upload` needs a second HTTP credential, for `https://uploads.github.com`.

#### Claude Code

Add an HTTP credential for `https://api.anthropic.com`. Its type depends on how you pay for Claude:

<StandardInlineTable data={`
columns:
  - header: You have
    width: 180px
  - header: HTTP credential
  - header: In the workspace
rows:
  - - "A Claude subscription"
    - "Bearer token, with the token that \`claude setup-token\` prints on your computer"
    - "\`export CLAUDE_CODE_OAUTH_TOKEN=placeholder\`"
  - - "An API key"
    - "Custom header \`X-Api-Key\`, with the key"
    - "\`export ANTHROPIC_API_KEY=placeholder\`"
`} />

Then start `claude`. Don't use `/login` in the workspace: it stores a login there, where every program can read it.

#### Other tools

<StandardInlineTable data={`
columns:
  - header: Tool
    width: 180px
  - header: HTTP credential
  - header: In the workspace
rows:
  - - "GitLab CLI, \`glab\`"
    - "Custom header \`PRIVATE-TOKEN\`, for \`https://gitlab.com/api\` or the same path on your own GitLab"
    - "\`export GITLAB_TOKEN=placeholder\`, and \`GITLAB_HOST\` for your own GitLab"
  - - "\`npm\`"
    - "Bearer token, for the registry, such as \`https://registry.npmjs.org\`"
    - "Nothing to install packages. To publish: \`npm config set //registry.npmjs.org/:_authToken placeholder\`"
  - - "\`pip\`"
    - "Basic, for the address of the package index"
    - "\`--index-url\` or \`PIP_INDEX_URL\`, without a login in the address"
  - - "Terraform, private modules"
    - "Bearer token, for the registry's host"
    - "Nothing"
  - - "Terraform, state in the \`http\` backend"
    - "Basic, for the address of the state"
    - "Nothing"
`} />

Commands that ask whether you are signed in, such as `glab auth status`, may say no although the tool works. `glab auth login` accepts the placeholder too.

#### Tools that sign their requests

The AWS CLI never sends its secret key. It signs each request with it, so there is no token to replace, and an HTTP credential for an AWS address breaks its requests. The same goes for Terraform's AWS provider and its `s3` backend. These tools need a real key in the workspace, where every program can read it: use a temporary one with only the rights you need.

### When it doesn't work

If the API answers that you aren't signed in, no active credential covers the address, or your workspace was created before your installation supported HTTP credentials; create it again.

## What to know

- **git**: use `https://` addresses. Git LFS works too, when the image has `git-lfs`.
- **docker**: `docker login` isn't needed, and it would leave the password in the workspace.
- **Your own clusters**: in a workspace there, `git` and `kbox cluster use` work as described; registry, Kubernetes and HTTP credentials aren't used.
- **Other tools**: those that need a token of their own, such as `gh`, get [an HTTP credential and a placeholder](#programs-that-insist-on-a-token).
- **Your k8shell password**: change it in the Console; see [Changing your password](/user-guide/workspaces/connecting/authentication#changing-your-password).
- **Older workspaces**: one created before your installation kept credentials out of workspaces runs without them; create it again.

The details are in [Workspaces and the Gateway](/architecture/gateway/workspaces).
