---
sidebar_position: 3
title: Git and Credentials
see_also:
  - label: Credential Helpers
    href: /architecture/identity/credential-helpers
  - label: Tokens
    href: /architecture/identity/tokens
---

# Git and Credentials

`git`, `docker` and `kubectl` in a workspace get their passwords and tokens from k8shell when they need them. You add the credentials once, in the Console, and every workspace you start uses them. No secret is written into the workspace's files. In some workspaces the tools don't even see the credentials; see [Workspaces without your credentials](#workspaces-without-your-credentials). See [Credential Helpers](/architecture/identity/credential-helpers) for how it works.

## Credentials in the Console

Open the user menu under your name at the bottom of the sidebar and select **Credentials**; see [The user menu](/user-guide/console-tour#the-user-menu). The list shows each credential's **Service**, **Scope**, **Subject**, **Created**, **Updated**, **Last used** and **Status**.

![Adding a credential](./img/credentials-add.light.webp "The Add credential form with the Type menu open")

To add a credential:

1. Select **Add credential**.
2. Choose the **Type**: **Git**, **Registry** or **Kubernetes**.
3. Fill in the fields of that type; the table below says what goes in them.
4. Leave **Active** checked and select **Add credential**.

You have at most one credential per type and **URL** or **Namespace**.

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
`} />

k8shell matches the **URL** exactly, so `https://github.com/` or `github.com` doesn't match what git asks for.

Select a credential to edit it. Its form is titled **Edit git credential**, for example. Leave **Secret** empty to keep the stored one. Select the checkboxes of several credentials for **Activate credentials**, **Deactivate credentials** and **Delete credentials**. An inactive credential is kept but not used.

### Who may add what

By default you add and change your own **Git** and **Registry** credentials. **Kubernetes** credentials are added by administrators, so the type is disabled in your menu. Your installation's policy can differ; see [user:read, user:write](/architecture/authz/domain-user#userread-userwrite).

If you signed in with GitHub, k8shell created a git credential for GitHub when you first signed in. It takes a current token from your GitHub sign-in each time and stores none.

## What the workspace sees

When the workspace starts, k8shell sets up the helpers for the tools it finds:

<StandardInlineTable data={`
columns:
  - header: Tool
    width: 120px
  - header: Set up
rows:
  - - "\`git\`"
    - "In \`~/.gitconfig\`: \`credential.helper\` is \`k8shell\`, \`user.name\` your k8shell user name and \`user.email\` your email address. When the image has \`git\`."
  - - "\`docker\`"
    - "\`~/.docker/config.json\` with the credential store \`k8shell\`, if the file doesn't exist yet. When the workspace has Podman; see [Containers](/user-guide/workspaces/working/containers)."
  - - "\`kubectl\`"
    - "\`~/.kube/config\` for the cluster the workspace runs in, with the namespace of the workspace and a plugin that gets the token. When your installation allows Kubernetes credentials. The file is written again at every start ([k8shell#45](https://github.com/k8shell-io/k8shell/issues/45))."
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

`docker login` in the workspace doesn't keep its password. Add a registry credential instead.

## Kubernetes

With a Kubernetes credential for the namespace your workspace runs in, `kubectl` acts as the service account named in it:

```bash
# the namespace of the workspace is the default
kubectl get pods
```

The token lasts an hour by default and is fetched again when needed. The service account and its permissions are created by an administrator; see [Kubernetes credentials](/architecture/identity/credential-helpers#kubernetes-credentials). The workspace's namespace is in the **Namespace** column of the [workspace list](/user-guide/workspaces/#the-list).

To use your own kubeconfig for another cluster, keep it under another name and select it with `KUBECONFIG`, so it doesn't collide with the file k8shell writes:

```bash
# use a kubeconfig of your own
export KUBECONFIG=~/.kube/other-cluster.yaml
```

## Workspaces without your credentials

Your administrator can keep credentials out of some workspaces, for example those for AI agents. `git`, `docker` and `kubectl` work there as described above, but their requests go through k8shell, which adds your credential on the way. No program in the workspace can read it.

To see whether yours is such a workspace, ask git for the proxy's address:

```bash
# prints a line for each of your git credentials; nothing in other workspaces
git config --get-regexp insteadof
```

What is different:

- **git**: use `https://` addresses; `git remote -v` shows the address of the git proxy instead of the host's.
- **docker**: nothing changes for `pull`, `push` and `build`.
- **kubectl**: there is a context for each of your Kubernetes credentials, named after its namespace; `default` is the workspace's own namespace.
- **New credentials**: one you add or remove in the Console takes effect within a minute, without a restart.
- **Other tools**: those that need a token of their own, such as `gh`, get none; `kbox passwd` is refused.

```bash
# the namespaces you have credentials for
kubectl config get-contexts

# work in another one
kubectl config use-context team-a
```

The details are in [Credential proxies](/architecture/identity/credential-helpers#credential-proxies).

### The git proxy

In other workspaces, you can send git through the proxy yourself, so that `git` doesn't get the token. Use the namespace k8shell runs in, which your administrator knows:

```bash
# send all GitHub traffic through the git proxy (namespace k8shell here)
git config --global \
  url."http://api-server.k8shell:9101/git/github.com/".insteadOf \
  "https://github.com/"
```

When git asks, enter any user name and, as the password, an access token with the scope `git:fetch`, and `git:push` to push. The proxy accepts requests only from your own running workspaces. See [Git proxy](/architecture/identity/credential-helpers#git-proxy).
