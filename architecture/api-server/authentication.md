---
sidebar_position: 1
see_also:
  - label: "Signing In"
    href: /user-guide/sign-in
  - label: "Sign-ins and Devices"
    href: /user-guide/account/sign-ins
---

# Authentication

The API Server authenticates every inbound HTTP request before routing it to a backend service. Browsers use a session cookie; the CLI, other API clients and workspaces use a personal access token as a bearer token; the git proxy uses Basic authentication with such a token. In every case the request ends up with the user's JWT, which the API Server uses for [authorization](/architecture/authz/).

## Browser sign-in

Browsers sign in through the Console and then present a session cookie on every request.

:::NumberedList
* **Sign-in.** The Console shows the configured identity providers (GitHub, Google) and, when the local provider is enabled (`apiServer.localProvider.enabled`), a username and password form for [local users](/architecture/identity/user-management#local-users-and-passwords).
* **Identity.** For an identity provider, the API Server starts the OAuth web flow through the [Identity service](/architecture/identity/user-management#web-flow), which handles the provider redirect, the code exchange and onboarding, and returns a JWT. For a password, Identity checks it, with lockout after repeated failures.
* **Session.** The API Server stores the JWT in a session in NATS, keyed by a random session ID, and sends the ID to the browser as a cookie. Because sessions live in NATS, they survive API Server restarts and are shared across replicas.
* **Requests.** On each request, the API Server loads the session for the cookie's ID and uses its JWT.
* **Token refresh.** The session's JWT is re-issued by Identity when it expires, and also once it is older than a short refresh interval (20 seconds by default). Changes to a signed-in user's roles or organization therefore take effect within seconds.
:::

Users reset a forgotten password through the Console, which sends a reset link by email. Users can see their signed-in browsers, with device, address and last activity, and sign out the others.

## Session lifetime

A browser session ends when the first of these limits is reached:

- **Idle timeout**: 1 day without user activity (`frontend.sessionCookie.maxAgeSeconds`). Only requests made by user actions extend it; background polling doesn't.
- **Absolute lifetime**: 7 days after sign-in, however active the user is, so a stolen cookie can't be used forever.
- **Sign-out**: of this browser, or of the others from another device.
- **Account lock**: locking an account rejects its requests at once and ends all its browser sessions, which don't come back when the account is unlocked.

## API clients

API clients, such as scripts, integrations and the k8shell CLI, send a [personal access token](/architecture/identity/tokens#personal-access-token-pat) (`k8sh_…`) as a bearer token in the `Authorization: Bearer` header. On each request the API Server resolves it with Identity, which returns the owner's JWT and the token's scopes. The scopes limit what the request may do on top of the user's policies. Workspaces call the API Server the same way, with the workspace's own personal access token.

### CLI sign-in

The k8shell CLI signs users in through the browser: it opens the provider's sign-in page and polls the API Server (`GET /api/v1/auth/token`) until the sign-in completes. The API Server then returns a personal access token for the CLI, which by default expires after 24 hours.

## Credential proxies

The [credential proxies](/architecture/identity/credential-helpers#credential-proxies) accept only personal access tokens, sent from one of the token owner's running workspaces:

- **Scopes**: `git:fetch`, `git:push`, `registry:pull`, `registry:push` and `kubernetes:proxy`.
- **Basic authentication**: the token is the password, with any username; git supports nothing else with a credential helper.
- **Bearer authentication**: the token in the `Authorization: Bearer` header, as Kubernetes clients send it.
