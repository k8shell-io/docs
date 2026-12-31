---
sidebar_position: 5
see_also:
  - label: "Credential Gateway"
    href: /architecture/gateway/
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
---

# Credential Helpers

Identity stores the users' credentials for external services, such as git servers, container registries and the Kubernetes API. Workspaces use them in one of two ways: through the [Gateway](/architecture/gateway/), which keeps them out of the workspace and is the default, or through the credential helpers described here.

With the credential helpers, a tool in the workspace that needs to authenticate calls a helper, which gets the credential from Identity. Secrets stay off the workspace filesystem and out of environment variables, but the tool, and anything else that runs in the workspace, can see the credential. Which way a workspace uses is its [`credentials` setting](/architecture/gateway/workspaces).

There are four types of credentials:

- **Git**: tokens for git hosts. For GitHub users, a git credential is created automatically at onboarding; other git credentials are added by the user.
- **Registry**: stored credentials for container registries, added by the user.
- **Kubernetes**: short-lived tokens for a Kubernetes service account, always requested from the Kubernetes API when needed.
- **HTTP**: a bearer token, a username and password or a header for any [HTTPS API](/architecture/gateway/#https-apis), added by the user. Only the Gateway uses them; no helper returns them.

Users add, update and remove their credentials in the Console or through the API. Each type has its own permissions (`user:read:credentials:<type>` and `user:write:credentials:<type>`), so a policy or a [personal access token](./tokens.md) can allow, for example, registry credentials but not git ones.

## Workspace setup

With `credentials: helpers`, when a workspace starts and the API Server is deployed, `k8shelld` configures the helpers for the workspace user:

- **git**: sets `credential.helper` to the k8shell helper, and sets `user.name` and `user.email`;
- **Docker / Podman**: when the [Podman sidecar](/architecture/workspace/podman-sidecar) is enabled, creates `~/.docker/config.json` with the k8shell credential store;
- **kubectl**: when Kubernetes credentials are enabled, creates `~/.kube/config` with an exec plugin that asks k8shell for a token.

An existing `~/.docker/config.json` is left unchanged; `~/.kube/config` is written again at every start.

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
    - "The type: \`git\`, \`registry\`, \`kubernetes\`, or \`http\`."
  - - "\`service_scope\`"
    - "The target: a git or registry URL, a Kubernetes namespace, or an \`https://\` address."
  - - "\`subject\`"
    - "The principal the credential is for: a login name for git and registry credentials, or a Kubernetes service account. For HTTP credentials the username or the header's name, empty for a bearer token."
  - - "\`auth_type\`"
    - "HTTP credentials only: \`bearer\`, \`basic\`, or \`header\`."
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

- **`stored`**: the secret is read from the database. Registry and HTTP credentials always use this source; git credentials added by the user do too.
- **`kubernetes`**: nothing is stored. Identity requests a fresh service account token from the Kubernetes API. Kubernetes credentials always use this source.
- **An identity provider** (for example `idp.k8shell.io/github`): nothing is stored. Identity gets a current git token from the provider. Only git credentials created at onboarding use this source.

## Kubernetes credentials

A Kubernetes credential names a namespace (`service_scope`) and a service account in it (`subject`). No secret is stored. When the credential is used:

* Identity asks the Kubernetes API to create a token for the service account.
* Kubernetes returns a short-lived bound token for the audience `https://kubernetes.default.svc.cluster.local`, valid for one hour by default (`identity.kubernetes.saToken.ttl`).
* Identity returns the token and its expiry to the credential helper or the Gateway. The token is not stored.

:::info
Identity doesn't create the service account or grant it any permissions. A Kubernetes administrator creates the service account and its RBAC first; the user then adds the credential that references it.

Identity can only request tokens in namespaces where the Helm chart allows it: the workspace namespace (`provisioner.targetNamespace`) and the namespaces workspaces can be injected into (`provisioner.injectNamespaces`). The organizations' own namespaces (`<targetNamespace>-<organization>`) aren't included yet, so an administrator must allow it there ([charts#60](https://github.com/k8shell-io/charts/issues/60)).
:::
