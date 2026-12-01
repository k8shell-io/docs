---
sidebar_position: 5
see_also:
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
---

# Credential Helpers

Identity is the credential helper backend for workspaces. When a tool inside a workspace needs to authenticate against an external service, such as a git host, a container registry, or the Kubernetes API, it calls the credential helper inside the workspace, which gets the credential from Identity. Secrets stay off the workspace filesystem and out of environment variables.

There are three types of credentials:

- **Git**: tokens for git hosts. For GitHub users, a git credential is created automatically at onboarding; other git credentials are added by the user.
- **Registry**: stored credentials for container registries, added by the user.
- **Kubernetes**: short-lived tokens for a Kubernetes service account, always requested from the Kubernetes API when needed.

Users add, update and remove their credentials in the Console or through the API. Each type has its own permissions (`user:read:credentials:<type>` and `user:write:credentials:<type>`), so a policy or a [personal access token](./tokens.md) can allow, for example, registry credentials but not git ones.

## Workspace setup

When a workspace starts and the API Server is deployed, `k8shelld` configures the helpers for the workspace user:

- **git**: sets `credential.helper` to the k8shell helper, and sets `user.name` and `user.email`;
- **Docker / Podman**: when the [Podman sidecar](/architecture/workspace/podman-sidecar) is enabled, creates `~/.docker/config.json` with the k8shell credential store;
- **kubectl**: when Kubernetes credentials are enabled, creates `~/.kube/config` with an exec plugin that asks k8shell for a token.

Existing `~/.docker/config.json` and `~/.kube/config` files are left unchanged.

## Credential resolution

A helper inside the workspace calls `k8shelld`, which calls the API Server. The API Server calls Identity's `GetUserCredential` RPC with the username, the credential type, and the target, such as a registry or git URL or a Kubernetes namespace. Identity resolves the matching credential according to its source, records when it was used, and returns the secret.

## Credential record

Each credential is a row in the `identity.user_credentials` table. A user has at most one credential per type and target.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Description
rows:
  - - "\`username\`"
    - "The user the credential belongs to."
  - - "\`service_name\`"
    - "The type: \`git\`, \`registry\`, or \`kubernetes\`."
  - - "\`service_scope\`"
    - "The target: a git or registry URL, or a Kubernetes namespace."
  - - "\`subject\`"
    - "The principal the credential is for: a login name for git and registry credentials, or a Kubernetes service account."
  - - "\`credential_source\`"
    - "How the secret is resolved: \`stored\`, \`kubernetes\`, or the name of an identity provider."
  - - "\`secret\`"
    - "The stored secret (token, API key, or password). Empty for credentials resolved at request time."
  - - "\`is_active\`"
    - "When \`false\`, the credential is ignored."
  - - "\`created_at\`, \`updated_at\`, \`last_used_at\`"
    - "When the credential was added, last changed, and last used."
`} />

### Credential sources

The `credential_source` field decides how Identity resolves the secret:

- **`stored`**: the secret is read from the database. Registry credentials always use this source; git credentials added by the user do too.
- **`kubernetes`**: nothing is stored. Identity requests a fresh service account token from the Kubernetes API. Kubernetes credentials always use this source.
- **An identity provider** (for example `idp.k8shell.io/github`): nothing is stored. Identity gets a current git token from the provider. Only git credentials created at onboarding use this source.

## Kubernetes credentials

A Kubernetes credential names a namespace (`service_scope`) and a service account in it (`subject`). No secret is stored. When the credential is used:

* Identity asks the Kubernetes API to create a token for the service account.
* Kubernetes returns a short-lived bound token for the audience `https://kubernetes.default.svc.cluster.local`, valid for one hour by default (`identity.kubernetes.saToken.ttl`).
* Identity returns the token and its expiry to the workspace. The token is not stored.

:::info
Identity doesn't create the service account or grant it any permissions. A Kubernetes administrator creates the service account and its RBAC first; the user then adds the credential that references it.

Identity can only request tokens in namespaces where the Helm chart allows it: the workspace namespace (`provisioner.targetNamespace`) and the namespaces workspaces can be injected into (`provisioner.injectNamespaces`).
:::

## Git proxy

As an alternative to handing git tokens to tools, the API Server has a git proxy at `/git/<host>/...`. A git client authenticates to it with a [personal access token](./tokens.md) with the `git:fetch` or `git:push` scope, used as the HTTP Basic password. The proxy forwards the request to the git host with the user's stored git credential, so the git token itself never reaches the client. The proxy accepts requests only from the user's own running workspaces, which reach it through the API Server's Service inside the cluster. For example, to send all GitHub traffic through the proxy:

```bash
git config --global url."http://<api-server-service>/git/github.com/".insteadOf "https://github.com/"
```
