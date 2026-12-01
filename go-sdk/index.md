---
sidebar_position: 1
sidebar_label: Overview
title: Go SDK
---

# Go SDK

[k8shell-go](https://github.com/k8shell-io/k8shell-go) is the Go client for the k8shell [API](/architecture/api-server/api). It wraps the REST endpoints of the API Server in typed methods: workspaces, users, credentials, personal access tokens, organizations, roles and onboarding rules. The package name is `k8shell`.

Every method takes a `context.Context` as its first argument and sends one HTTP request (two for a few lookups that filter a list on the client). Request and response types come from the package `github.com/k8shell-io/common/pkg/models`, which the examples import as `models`.

## Installation

The module needs Go 1.25 or later.

```bash
go get github.com/k8shell-io/k8shell-go
```

:::warning
The SDK depends on `github.com/k8shell-io/common`, which isn't public yet, and its method arguments and results use that module's `models` types. Until both are public, `go get` works only with access to that repository ([k8shell#40](https://github.com/k8shell-io/k8shell/issues/40)).
:::

## Example

Create a client with the server URL and a [personal access token](/architecture/identity/tokens#personal-access-token-pat), then call the API:

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	k8shell "github.com/k8shell-io/k8shell-go"
)

func main() {
	ctx := context.Background()
	c := k8shell.New("https://k8shell.example.com", os.Getenv("K8SHELL_TOKEN"))

	workspaces, err := c.ListWorkspaces(ctx, "", false)
	if err != nil {
		log.Fatal(err)
	}
	for _, ws := range workspaces {
		fmt.Println(ws.Name, ws.Status, ws.Blueprint)
	}
}
```

The client appends paths such as `/api/v1/workspaces` to the server URL, so pass the URL without a trailing slash. The token is sent as `Authorization: Bearer <token>` on every request.

## Getting a token

The client authenticates with a personal access token (`k8sh_…`). What it may do is limited by the token owner's [authorization policies](/architecture/authz/policy-domains) and by the token's [scopes](/architecture/identity/tokens#scopes). Ways to get one:

- **Console**: create a token in the Console and choose its scopes.
- **k8shell CLI**: `k8shell login` signs in through the browser and stores a token in `~/.config/k8shell/config.yaml`, see [Logging in](/cli/k8shell-cli#logging-in). Tokens issued at sign-in expire after 24 hours by default.
- **API**: an existing client creates more tokens with [`CreateUserToken`](/go-sdk/users#personal-access-tokens).
- **Browser sign-in**: a program signs the user in itself, see [Browser sign-in](#browser-sign-in) below.

## Client options

`New` and `NewAnonymous` accept options:

```go
c := k8shell.New(server, token,
	k8shell.WithDebugWriter(os.Stderr),
	k8shell.WithInsecure(),
)
```

<StandardInlineTable data={`
columns:
  - header: Option
    width: 300px
  - header: Description
rows:
  - - "\`WithDebug()\`"
    - "Writes the method, URL and headers of every request and the status and headers of every response to stderr. The bearer token is masked to its first 6 characters. Bodies aren't written."
  - - "\`WithDebugWriter(w io.Writer)\`"
    - "Like \`WithDebug\`, but writes to \`w\`. Implies \`WithDebug\`."
  - - "\`WithCurl()\`"
    - "Doesn't send requests. Instead, each method prints an equivalent \`curl\` command to stdout, including the unmasked bearer token and the request body, and returns \`ErrDryRun\`. Don't combine it with \`WithDebug\`."
  - - "\`WithCurlVerbose()\`"
    - "Adds \`-v\` to the printed \`curl\` command. Has no effect without \`WithCurl\`."
  - - "\`WithCurlLocation()\`"
    - "Adds \`-L\` to the printed \`curl\` command, so \`curl\` follows redirects like the client does. Has no effect without \`WithCurl\`."
  - - "\`WithInsecure()\`"
    - "Disables TLS certificate verification. With \`WithCurl\`, the printed command gets \`-k\`."
`} />

With `WithCurl`, methods return `ErrDryRun` and no data. Check for it before using a result:

```go
if errors.Is(err, k8shell.ErrDryRun) {
	return nil // the curl command was printed, nothing was sent
}
```

## Browser sign-in

A program without a token can sign the user in through the browser and receive a personal access token, the way the [k8shell CLI does](/architecture/api-server/authentication#cli-sign-in). Use `NewAnonymous`, which creates a client that sends no `Authorization` header.

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`NewAnonymous(server string, opts ...Option) *Client\`"
    - "Creates a client without a token."
  - - "\`ListProviders(ctx) ([]string, error)\`"
    - "Calls \`GET /api/v1/auth/providers\` and returns the names of the [identity providers](/architecture/identity/providers) that support browser sign-in (capability \`OnboardUserWebFlow\`, constant \`CapabilityOnboardUserWebFlow\`). The local password provider isn't included. No authentication needed."
  - - "\`PollToken(ctx, state string) (*models.UserToken, error)\`"
    - "Calls \`GET /api/v1/auth/token?state=<state>\`. Returns \`nil, nil\` while the sign-in is pending (HTTP 202) and the token once it's issued (HTTP 200). The returned \`UserToken\` has \`Token\` and \`Username\` set. No authentication needed."
`} />

The SDK doesn't open the browser or build the sign-in URL. The flow is:

1. Call `ListProviders` and let the user pick a provider.
2. Generate a random `state` string.
3. Open this URL in the user's browser:
   `<server>/api/v1/auth/login?provider=<name>&redirect_uri=<uri>&createPAT=true&state=<state>`.
   The `redirect_uri` is where the provider sends the browser back to. The Console's callback page, `<console>/auth/callback?provider=<name>`, completes the sign-in. The provider must accept that URI.
4. Call `PollToken` with the same `state` every few seconds until it returns a token.
5. Create a client with `New(server, token.Token)`.

```go
anon := k8shell.NewAnonymous(server)

providers, err := anon.ListProviders(ctx)
if err != nil {
	return err
}

fmt.Println("providers:", providers)
// generate state and open the sign-in URL in the browser ...

for {
	tok, err := anon.PollToken(ctx, state)
	if err != nil {
		return err
	}
	if tok != nil {
		c := k8shell.New(server, tok.Token)
		fmt.Println("signed in as", tok.Username)
		_ = c
		break
	}
	time.Sleep(2 * time.Second)
}
```

`PollToken` returns an `*APIError` with status 410 (Gone) when the server knows no pending sign-in for the state: before the browser has opened the sign-in URL, after a token was already picked up, or once the pending entry has expired. It returns status 422 when the sign-in completed but no token could be issued; `Message` says why. Tokens issued this way are subject to the [`token:create`](/architecture/authz/domain-user#personal-access-tokens) policy, which by default makes them expire after 24 hours.

## Errors

Every response with a status of 400 or higher is returned as an `*APIError`. Other errors, such as network failures or a canceled context, are returned unchanged.

<StandardInlineTable data={`
columns:
  - header: Field or method
    width: 300px
  - header: Description
rows:
  - - "\`StatusCode int\`"
    - "The HTTP status code."
  - - "\`Message string\`"
    - "The \`msg\` field of the API's JSON error body (\`{status, msg}\`), or the raw body when it isn't JSON. Empty when the body is empty."
  - - "\`Error() string\`"
    - "\`Message\` if set; otherwise a text for the status, such as \`unauthorized — verify your PAT token\` (401), \`access denied\` (403) or \`not found\` (404)."
  - - "\`Unwrap() error\`"
    - "Returns the underlying cause, so \`errors.Is\` and \`errors.As\` can look through the error. The SDK currently sets no cause, so it returns \`nil\`."
`} />

Use `errors.As` to get the status:

```go
ws, err := c.GetWorkspace(ctx, "alice-go-dev")
var apiErr *k8shell.APIError
switch {
case errors.As(err, &apiErr) && apiErr.StatusCode == http.StatusNotFound:
	fmt.Println("no such workspace")
case err != nil:
	return err
default:
	fmt.Println(ws.Status)
}
```

A few methods build an `*APIError` themselves: `GetUserCredential`, `GetUserToken` and `GetRole` return status 404 when the list they filter has no match, and `MonitorWorkspace` returns the status without a message.

## Reference

- [Workspaces](/go-sdk/workspaces): list, create, start, stop and delete workspaces, follow provisioning, list sessions.
- [Users and Credentials](/go-sdk/users): profiles, users, roles, SSH keys, credentials and personal access tokens.
- [Organizations, Roles and Onboarding](/go-sdk/organizations): organizations, roles and their blueprints, onboarding rules.

The complete list of API endpoints, including those the SDK doesn't cover, is in the [OpenAPI description](/architecture/api-server/api#openapi-description).
