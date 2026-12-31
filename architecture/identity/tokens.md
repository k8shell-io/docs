---
sidebar_position: 4
see_also:
  - label: "Signing In over SSH"
    href: /user-guide/workspaces/connecting/authentication
  - label: "Git and Credentials"
    href: /user-guide/workspaces/working/git-and-credentials
  - label: "Access Tokens"
    href: /user-guide/account/access-tokens
  - label: "Sign-ins and Devices"
    href: /user-guide/account/sign-ins
---

# Tokens

k8shell uses two types of tokens: **JWTs** issued by the Identity service for signed-in users, and **personal access tokens (PATs)** for long-lived programmatic access limited by scopes.

## JWT

JWTs represent signed-in users inside the platform: the API Server and SSH Proxy get them from Identity for a session or a personal access token, and pass them on to other services and to the Authorization service. Clients never present them to the API, which accepts only session cookies and personal access tokens. They are short-lived (1 hour by default) and are not stored in the database. When a token expires, callers get a new one with the `IssueUserToken` RPC.

### Claims

Each token is a standard signed JWT with the following claims:

<StandardInlineTable data={`
columns:
  - header: Claim
    width: 160px
  - header: JWT field
    width: 100px
  - header: Description
rows:
  - - "Token ID"
    - "\`jti\`"
    - "Unique, random identifier of this token."
  - - "Subject"
    - "\`sub\`"
    - "The user's username."
  - - "Issuer"
    - "\`iss\`"
    - "The Identity issuer name (\`identity.k8shell\` in the Helm chart)."
  - - "Issued At"
    - "\`iat\`"
    - "When the token was issued."
  - - "Expires At"
    - "\`exp\`"
    - "When the token expires. Set by \`identity.jwtIssuer.expiry\` (1 hour by default)."
  - - "Audience"
    - "\`aud\`"
    - "Intended audience of the token (\`k8shell\` in the Helm chart)."
  - - "Email"
    - "\`email\`"
    - "The user's email address."
  - - "Name"
    - "\`name\`"
    - "The user's full name."
  - - "UID / GID"
    - "\`uid\`, \`gid\`"
    - "The user's Linux user and primary group IDs."
  - - "Roles"
    - "\`roles\`"
    - "The user's roles."
  - - "Organization"
    - "\`org\`"
    - "The organization the user belongs to."
  - - "Source"
    - "\`source\`"
    - "The identity provider that owns the user record."
  - - "Shell"
    - "\`shell\`"
    - "The user's login shell."
  - - "Sudo"
    - "\`sudo\`"
    - "Whether the user has sudo in workspaces."
`} />

### Signing

Identity signs tokens with ECDSA P-256 (`es256`) by default, using a private key that the Helm chart generates unless you provide one. RSA (`rs256`) is also supported. Set them with `identity.jwtIssuer.signingMethod` and `identity.jwtIssuer.privateKey`. The private key never leaves Identity; services that only verify tokens, such as the API Server, need only the public key.

See [identity.jwtIssuer](/configuration/helm-charts/service-values#identityjwtissuer) in the k8shell chart reference.

### Authorization

A JWT is the main input to authorization. When the API Server or SSH Proxy receives a request, it takes the user's identity and roles from the JWT and asks the [Authorization service](../authz/) for a decision. The Authorization service evaluates the request against [OPA](https://www.openpolicyagent.org/) policies written in Rego, organized into [policy domains](../authz/policy-domains.md).

## Personal access token (PAT)

PATs are opaque tokens, starting with `k8sh_`, for scripts, the CLI, and git. Users create them in the Console or through the API. A PAT always belongs to a user: it acts on that user's behalf and is subject to the same policies as the user's JWT. Each PAT has a name, a list of scopes, and an optional expiry; without an expiry it is valid until revoked.

Identity stores only a SHA-256 hash of the token, so the token is shown once, when it is created. It also records when the token was last used. Expired tokens are deleted after a retention period.

The API Server accepts a PAT as a bearer token, and its git proxy also accepts it as the password of HTTP Basic authentication. See [Authentication](/architecture/api-server/authentication#api-clients).

### Scopes

Scopes limit what a PAT can do. Each scope corresponds to an authorization action, and scopes can only narrow what the user may do: they never grant access the user's policies would deny.

A scope is a colon-separated string:

```
scope = "*"
      | domain ":" action
      | domain ":" action ":" qualifier
      | domain ":" action ":" qualifier ":" constraint
      | domain ":" action ":" "*"
      | domain ":" action ":" "*" ":" constraint
      | domain ":" "*"
```

- **`*`** allows every action.
- A **`:*` suffix** covers everything under the prefix. For example, `workspace:connect:*` covers all connection types.
- A scope without a wildcard is **exact**. For example, `workspace:connect:webshell` does not cover `workspace:connect:webfiles`.
- The **`:self` constraint** limits a scope to the token owner's own resources. For example, `user:read:profile:self` reads only the owner's profile, and `workspace:*:self` allows any action on the owner's workspaces only. It is accepted by the `user:read`, `user:write` (except `sudo`, `locked`, `org`, and `posix`), `workspace`, `session:list`, and `token` scopes.

### Available scopes

The Console offers these scopes when you create a token, and the API Server lists them at `GET /api/v1/me/tokens/_schema`.

<StandardInlineTable data={`
columns:
  - header: Domain
    width: 130px
  - header: Scopes
  - header: Wildcards
    width: 200px
rows:
  - - "\`workspace\`"
    - "Create, inspect, and connect to workspaces: \`workspace:list\`, \`workspace:create\`, \`workspace:read\`, \`workspace:update:cpu\`, \`workspace:update:memory\`, \`workspace:update:network\`, \`workspace:update:schedule\`, \`workspace:delete\`, \`workspace:start:force\`, \`workspace:files\`, \`workspace:exec\`, \`workspace:connect:webshell\`, \`workspace:connect:webfiles\`, \`workspace:connect:proxy\`, \`workspace:app:read\`, \`workspace:app:install\`, \`workspace:app:start\`, \`workspace:app:stop\`"
    - "\`workspace:*\`, \`workspace:update:*\`, \`workspace:connect:*\`, \`workspace:app:*\`"
  - - "\`session\`"
    - "Shell sessions run inside workspaces: \`session:list\`, \`session:recording:read\`, \`session:recording:override\`"
    - "\`session:*\`"
  - - "\`threat\`"
    - "Threat detection by worktrace in workspaces: \`threat:list\`, \`threat:detection:override\`"
    - "—"
  - - "\`user\`"
    - "Read and manage user accounts: \`user:list\`, \`user:read:profile\`, \`user:read:blueprints\`, \`user:read:roles\`, \`user:read:keys\`, \`user:read:repos\`, \`user:read:envvars\`, \`user:read:logins\`, \`user:read:credentials:kubernetes\`, \`user:read:credentials:git\`, \`user:read:credentials:registry\`, \`user:read:credentials:http\`, \`user:write:profile\`, \`user:write:roles\`, \`user:write:keys\`, \`user:write:password\`, \`user:write:sudo\`, \`user:write:locked\`, \`user:write:org\`, \`user:write:posix\`, \`user:write:envvars\`, \`user:write:logins\`, \`user:write:credentials:kubernetes\`, \`user:write:credentials:git\`, \`user:write:credentials:registry\`, \`user:write:credentials:http\`"
    - "\`user:*\`, \`user:read:*\`, \`user:read:credentials:*\`, \`user:write:*\`, \`user:write:credentials:*\`"
  - - "\`token\`"
    - "Manage a user's personal access tokens: \`token:read\`, \`token:create\`, \`token:write\`, \`token:delete\`"
    - "\`token:*\`"
  - - "\`role\`"
    - "Manage roles that bundle authz permissions and blueprint access: \`role:list\`, \`role:create\`, \`role:delete\`, \`role:update\`"
    - "\`role:*\`"
  - - "\`org\`"
    - "Manage organizations: \`org:list\`, \`org:create\`, \`org:delete\`, \`org:update\`, \`org:envvar:read\`, \`org:envvar:write\`, \`org:node:write\`, \`org:quota:write\`"
    - "\`org:*\`, \`org:envvar:*\`"
  - - "\`blueprints\`"
    - "Workspace blueprint definitions: \`blueprints:read\`, \`blueprints:write\`"
    - "—"
  - - "\`node\`"
    - "The cluster's nodes and their usage: \`node:usage:read\`"
    - "—"
  - - "\`license\`"
    - "The installation's license: \`license:write\`"
    - "—"
  - - "\`audit\`"
    - "Recorded policy-evaluation audit entries: \`audit:list\`"
    - "—"
  - - "\`announcement\`"
    - "Publish platform announcements: \`announcement:write\`"
    - "—"
  - - "\`git\`"
    - "Use git with the user's stored git credentials, through the Gateway or the API Server's git proxy. The token itself is never returned: \`git:fetch\`, \`git:push\`"
    - "\`git:*\`"
  - - "\`registry\`"
    - "Pull and push images with the user's stored registry credentials, through the Gateway. They are never returned: \`registry:pull\`, \`registry:push\`"
    - "\`registry:*\`"
  - - "\`kubernetes\`"
    - "Use the Kubernetes API with the user's stored Kubernetes credentials, through the Gateway: \`kubernetes:proxy\`"
    - "—"
  - - "\`http\`"
    - "Send requests to HTTPS APIs with the user's stored HTTP credentials, through the Gateway: \`http:request\`"
    - "—"
`} />

### Authorization of PAT requests

When the API Server receives a request with a PAT, both checks must pass:

1. **Policy check.** The policy is evaluated with the identity and roles of the token's user, exactly as for a JWT.
2. **Scope check.** One of the token's scopes must cover the action, and its constraint, if any, must hold for the request.

Because the policy is checked against the user's full permissions, scopes can only select a subset of what the user may do.
