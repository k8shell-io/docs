---
sidebar_position: 5
see_also:
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
---

# Credential Helpers

Identity is the credential helper backend for workspaces. When a tool inside a workspace needs to authenticate against an external service, such as a git host, a container registry, or the Kubernetes API, it calls the credential helper inside the workspace, which gets the credential from Identity. Secrets stay off the workspace filesystem and out of environment variables.

The tool, and anything else that runs in the workspace, can see a credential it gets this way. For workspaces that run code you don't fully trust, such as AI agents, the credentials can stay out of the workspace altogether: its requests then go through [credential proxies](#credential-proxies).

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

Identity can only request tokens in namespaces where the Helm chart allows it: the workspace namespace (`provisioner.targetNamespace`) and the namespaces workspaces can be injected into (`provisioner.injectNamespaces`). The organizations' own namespaces (`<targetNamespace>-<organization>`) aren't included yet, so an administrator must allow it there ([charts#60](https://github.com/k8shell-io/charts/issues/60)).
:::

## Credential proxies

With the setting `credentials: proxy`, a workspace uses its user's credentials but never gets them. Its git, registry and Kubernetes requests go to the API Server, which adds the stored credential and sends them on.

<StandardInlineTable data={`
columns:
  - header: "\`credentials\`"
    width: 120px
  - header: Tools in the workspace
  - header: What the workspace holds
rows:
  - - "\`helpers\`"
    - "Get the credential from a helper and connect to the service themselves. The default."
    - "Its access token, which can read the user's credentials."
  - - "\`proxy\`"
    - "Send their requests through the API Server."
    - "Its access token, which can use the proxies but not read a credential."
`} />

The setting comes from, in order:

- **A policy**: the obligation [`patch:/credentials`](/architecture/authz/domain-workspace#keep-credentials-out-of-workspaces), whatever the blueprint says;
- **The platform blueprint**: its field [`credentials`](/architecture/provisioner/blueprint#platform-blueprint-fields); a `.k8shell` file can't set it;
- **The installation**: the chart value [`provisioner.credentials`](/configuration/helm-charts/service-values#provisioner).

A workspace keeps the setting it was created with, also when it is stopped and started.

### How requests are checked

The three proxies follow the same rules for every request:

:::NumberedList
* **Token.** The request carries the workspace's [personal access token](./tokens.md), and its scopes must cover the action, for example `registry:pull`.
* **Workspace.** It must come from the pod address of one of the token owner's running workspaces. A token taken out of the workspace is of no use to the proxies.
* **Policy.** The [authorization policies](/architecture/authz/domain-workspace#git) decide on the repository, image or namespace.
* **Credential.** The user must have an active credential for the target. The API Server gets it from Identity and adds it to the request.
* **Log.** The API Server logs the user, the workspace, the target and the result, never the credential.
:::

The git and registry proxies connect only to public addresses. Internal git servers and registries must be allowed with [`apiServer.gitProxy.allowedCIDRs`](/configuration/helm-charts/service-values#apiservergitproxy) and [`apiServer.registryProxy.allowedCIDRs`](/configuration/helm-charts/service-values#apiserverregistryproxy).

### Git proxy

The git proxy is at `/git/<host>/...`. A git client authenticates to it with a [personal access token](./tokens.md) with the `git:fetch` or `git:push` scope, used as the HTTP Basic password.

With `credentials: proxy`, `k8shelld` adds a rule to git's system-wide configuration for each git credential of the user, and removes it when the credential is gone. It works like this:

```bash
git config --system url."http://<api-server-service>/git/github.com/".insteadOf "https://github.com/"
```

Repositories keep their `https://` addresses, and hosts without a credential are reached directly. The proxy also works with `credentials: helpers` for git that is pointed at it by hand.

### Registry proxy

The registry proxy is at `/registry/<host>/v2/...`. It gets the registry's own access token with the stored credential and follows redirects to the registry's storage itself, so neither the token nor a signed download address reaches the workspace.

Podman can't use a registry under another address, so `k8shelld` listens on `127.0.0.1:2823` in the workspace, and the [Podman sidecar](/architecture/workspace/podman-sidecar) uses it as its HTTPS proxy:

- **Registries with a credential**: `k8shelld` ends the TLS connection and forwards the requests to the API Server. Podman trusts its certificate authority, which is created for this one workspace.
- **All other hosts**: the connection is passed through untouched, under the workspace's network policy.

### Kubernetes proxy

The Kubernetes proxy is at `/kubernetes/<namespace>/...`, for the cluster k8shell runs in. It sends each request with a short-lived token of the service account named in the user's credential for that namespace. The RBAC of the service account decides what the request may do.

`kubectl`, `helm` and other clients connect to `https://127.0.0.1:2823`, where `k8shelld` forwards their requests. It keeps a context in `~/.kube/config` for every Kubernetes credential of the user. `exec`, `port-forward`, `logs -f` and `--watch` work too.

### Limits

- **Use is not prevented.** A program in the workspace can't take a credential away, but it can do with it what the user could; give the credential only the rights the work needs.
- **Kubernetes roles.** A service account that may read Secrets or create tokens, as with the built-in role `edit`, lets the workspace read those; use a narrower role.
- **Internet access.** The proxies connect from the API Server, so they reach the credentials' hosts even when the workspace's internet access is `deny`.
- **Other tools.** Tools that need a token of their own, such as `gh`, get none.
- **kbox.** `kbox passwd` and the kubeconfig of a user's cluster are refused, as they would give the workspace a credential.
- **Git.** Only HTTPS addresses go through the proxy, not SSH ones; Git LFS isn't supported.
- **Builds.** A build step that contacts a registry with a credential itself, for example with `curl`, doesn't trust `k8shelld`'s certificate.
- **Users' clusters.** A workspace in a user's [cluster](/architecture/clusters/workspaces) can't reach the proxies: it runs without the stored credentials, and the provisioning log says so.
