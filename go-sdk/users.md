---
sidebar_position: 3
title: Users and Credentials
---

# Users and Credentials

These methods read and manage user accounts, their SSH keys, [credentials](/architecture/identity/credential-helpers) and [personal access tokens](/architecture/identity/tokens#personal-access-token-pat). For the concepts, see [User Management](/architecture/identity/user-management).

Most methods take a `username`. An empty `username` means the token's own user: the SDK then calls the `/api/v1/me/…` route instead of `/api/v1/users/{username}/…`. The tables show the `users` form.

Permissions are the `user:read` and `user:write` actions with a data type, such as `user:write:keys`, see [User accounts](/architecture/authz/domain-user#user-accounts). A personal access token also needs the matching [scope](/architecture/identity/tokens#available-scopes).

### Profile and capabilities

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`GetProfile(ctx) (*models.UserProfile, error)\`"
    - "\`GET /api/v1/me/profile\`. The token's own profile."
  - - "\`GetUserProfile(ctx, username string) (*models.UserProfile, error)\`"
    - "\`GET /api/v1/users/{username}/profile\`. A user's profile. Needs \`user:read:profile\`."
  - - "\`GetCapabilities(ctx, username, resourceOwner string) ([]models.Capability, error)\`"
    - "\`GET /api/v1/users/{username}/capabilities\`. For each action the server checks, whether the user may perform it (\`Allowed\`), why (\`Reason\`) and any obligations. \`resourceOwner\` (\`?resource_owner=\`) checks against another user's resources instead of the user's own. An action the server couldn't evaluate has \`Allowed\` set to \`false\` and \`Reason\` says what's missing."
  - - "\`GetUserBlueprints(ctx, username string) ([]string, error)\`"
    - "\`GET /api/v1/users/{username}/blueprints\`. Names of the blueprints the user may use; they come from the user's roles. Needs \`user:read:blueprints\`."
`} />

`models.UserProfile` holds the username, organization, full name, email, UID and GID, shell, sudo, source (identity provider or `local`), roles and blueprints, and the lock state: `AccountLocked` is the lock an administrator sets; `PasswordLocked` and `PasswordLockedUntil` report the temporary lockout after failed password attempts.

### Users

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListUsers(ctx) ([]models.UserProfile, error)\`"
    - "\`GET /api/v1/users\`. The users the caller may see. The server returns at most 50 users; the SDK doesn't page. Needs \`user:list\`."
  - - "\`CreateUser(ctx, req models.UserCreateRequest) (*models.User, error)\`"
    - "\`POST /api/v1/users\`. Creates a [local user](/architecture/identity/user-management#local-users-and-passwords), one without an identity provider. Needs \`user:create\`."
  - - "\`DeleteUser(ctx, username string, preserveWorkspaces bool) error\`"
    - "\`DELETE /api/v1/users/{username}\`. Deletes the user and, unless \`preserveWorkspaces\` is set, all their workspaces. \`username\` must not be empty: there is no route to delete the token's own user. Needs \`user:delete\`."
  - - "\`UpdateUserProfile(ctx, username string, req models.UserUpdateRequest) (*models.User, error)\`"
    - "\`PATCH /api/v1/users/{username}/profile\`. Changes the fields set in \`req\`; each field is checked with its own data type (\`profile\`, \`sudo\`, \`locked\`, \`org\`, \`posix\`, \`roles\`)."
  - - "\`SetUserPassword(ctx, username, password, currentPassword string) (*models.User, error)\`"
    - "\`PUT /api/v1/users/{username}/password\`. Sets a local user's password. \`currentPassword\` is the user's current password; the server requires it unless the caller has sudo, and checks it when given. Pass an empty string to leave it out. Needs \`user:write:password\`."
  - - "\`ClearUserPasswordLockout(ctx, username string) error\`"
    - "\`DELETE /api/v1/users/{username}/password-lockout\`. Ends the temporary lockout after failed password attempts. An account lock set by an administrator stays. Needs \`user:write:password\`."
`} />

`models.UserCreateRequest`:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`Username\`"
    - "Username. Required."
  - - "\`Org\`"
    - "Organization of the user. Required."
  - - "\`Fullname\`, \`Email\`"
    - "Display name and email address."
  - - "\`Password\`"
    - "Initial password."
  - - "\`Roles\`"
    - "Roles of the user, as \`[]models.Role\`."
  - - "\`Shell\`, \`Sudo\`"
    - "Login shell and sudo in workspaces."
  - - "\`Locked\`"
    - "Creates the account locked."
  - - "\`UID\`, \`GID\`"
    - "Linux user and group IDs."
`} />

`models.UserUpdateRequest` has the pointer fields `Fullname`, `Email`, `Shell`, `Org`, `Sudo`, `Locked`, `UID` and `GID`; fields left `nil` aren't changed. A non-empty `Roles` replaces the user's roles. Moving a user to another organization (`Org`) deletes all their workspaces unless `PreserveWorkspaces` is set.

```go
locked := true
user, err := c.UpdateUserProfile(ctx, "bob",
	models.UserUpdateRequest{Locked: &locked})
if err != nil {
	return err
}
fmt.Println(user.Username, "locked:", user.Locked)
```

### Roles

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`AddUserRoles(ctx, username string, roles []models.Role) error\`"
    - "\`POST /api/v1/users/{username}/roles\`. Adds roles to the user and keeps the others. Needs \`user:write:roles\`, and the caller must be allowed to list each role."
  - - "\`RemoveUserRoles(ctx, username string, roles []models.Role) error\`"
    - "\`DELETE /api/v1/users/{username}/roles\`. Removes roles from the user and keeps the others. Needs \`user:write:roles\`."
`} />

Roles themselves are managed per organization, see [Roles](/go-sdk/organizations#roles). For the concept, see [Roles](/architecture/identity/user-management#roles).

### SSH keys

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListUserAuthKeys(ctx, username string) ([]models.UserAuthKey, error)\`"
    - "\`GET /api/v1/users/{username}/keys?format=digest\`. The user's SSH public keys as fingerprints, each with its \`Index\` and \`Source\`. Needs \`user:read:keys\`."
  - - "\`AddUserKeys(ctx, username string, keys []string) error\`"
    - "\`POST /api/v1/users/{username}/keys\`. Adds SSH public keys and keeps the others. Returns status 409 when a key already exists. Needs \`user:write:keys\`."
  - - "\`RemoveUserAuthKey(ctx, username string, index int) error\`"
    - "\`DELETE /api/v1/users/{username}/keys/{index}\`. Removes the key with the \`Index\` from \`ListUserAuthKeys\`. Needs \`user:write:keys\`."
`} />

The default policy lets only the owner change their SSH keys. See [SSH public key authentication](/architecture/identity/user-management#ssh-public-key-authentication).

### Credentials

[Credentials](/architecture/identity/credential-helpers) are what workspaces use to reach git hosts, container registries, the Kubernetes API and other HTTPS APIs. Each type has its own permission: `user:read:credentials:<type>` and `user:write:credentials:<type>`, with the type `git`, `registry`, `kubernetes` or `http`.

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListUserCredentials(ctx, username string) ([]models.UserCredential, error)\`"
    - "\`GET /api/v1/users/{username}/credentials\`. The user's credentials of the types the caller may read."
  - - "\`GetUserCredential(ctx, username string, id uint32) (*models.UserCredential, error)\`"
    - "\`GET /api/v1/users/{username}/credentials?id={id}\`. One credential by ID. Returns an \`*APIError\` with status 404 when the caller can't see it."
  - - "\`ResolveUserCredential(ctx, username, serviceName, scope string) (*models.UserCredential, error)\`"
    - "\`GET /api/v1/users/{username}/credentials/{serviceName}?scope={scope}\`. Resolves the credential for a type and target the way a credential helper does, see [Credential resolution](/architecture/identity/credential-helpers#credential-resolution). \`serviceName\` is the type; \`scope\` is required."
  - - "\`AddGitUserCredential(ctx, username string, req models.UserGitCredentialRequest) (*models.UserCredential, error)\`"
    - "\`POST /api/v1/users/{username}/credentials/git\`. Stores a git credential. Needs \`user:write:credentials:git\`."
  - - "\`AddRegistryUserCredential(ctx, username string, req models.UserRegistryCredentialRequest) (*models.UserCredential, error)\`"
    - "\`POST /api/v1/users/{username}/credentials/registry\`. Stores a container registry credential. Needs \`user:write:credentials:registry\`."
  - - "\`AddKubernetesUserCredential(ctx, username string, req models.UserKubernetesCredentialRequest) (*models.UserCredential, error)\`"
    - "\`POST /api/v1/users/{username}/credentials/kubernetes\`. Adds a credential for a Kubernetes service account. No secret is stored; tokens are requested when needed, see [Kubernetes credentials](/architecture/identity/credential-helpers#kubernetes-credentials). Needs \`user:write:credentials:kubernetes\`."
`} />

The request types have these fields:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`Scope\`"
    - "The target: a git or registry URL, or a Kubernetes namespace."
  - - "\`Subject\`"
    - "The login name for git and registry credentials, or the Kubernetes service account."
  - - "\`Secret\`"
    - "The token, API key or password. Git and registry only."
`} />

```go
req := models.UserRegistryCredentialRequest{
	Scope:   "registry.example.com",
	Subject: "alice",
	Secret:  os.Getenv("REGISTRY_TOKEN"),
}
cred, err := c.AddRegistryUserCredential(ctx, "", req)
if err != nil {
	return err
}
fmt.Println("added credential", cred.ID)
```

:::warning
`UpdateUserCredential` and `DeleteUserCredential` call `PATCH` and `DELETE /api/v1/users/{username}/credentials?id={id}`. The API Server has these routes as `/credentials/{type}/{id}`, so both methods fail with status 404. Change or delete credentials in the Console until the SDK is updated. ([k8shell#40](https://github.com/k8shell-io/k8shell/issues/40))
:::

### Personal access tokens

The token value is returned once, by `CreateUserToken`; the other methods return only its metadata. See [Personal access tokens](/architecture/authz/domain-user#personal-access-tokens) for the permissions.

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListUserTokens(ctx, username string) ([]models.AccessToken, error)\`"
    - "\`GET /api/v1/users/{username}/tokens\`. The user's tokens: ID, name, scopes, expiry, creation and last use, whether it's active, and a preview of the value. Needs \`token:read\`."
  - - "\`GetUserToken(ctx, username string, id int64) (*models.AccessToken, error)\`"
    - "Calls \`ListUserTokens\` and returns the token with the ID, or an \`*APIError\` with status 404. Needs \`token:read\`."
  - - "\`CreateUserToken(ctx, username string, req models.AccessTokenCreateRequest) (*models.AccessTokenCreated, error)\`"
    - "\`POST /api/v1/users/{username}/tokens\`. Creates a token and returns its \`ID\` and value (\`Token\`). Needs \`token:create\`; by default users create tokens only for themselves."
  - - "\`UpdateUserToken(ctx, username string, id int64, req models.AccessTokenUpdateRequest) (*models.AccessToken, error)\`"
    - "\`PATCH /api/v1/users/{username}/tokens/{id}\`. Activates or deactivates the token (\`Active\`) or replaces its scopes (\`Scopes\`). Name and expiry can't be changed. Needs \`token:write\`."
  - - "\`DeleteUserToken(ctx, username string, id int64) error\`"
    - "\`DELETE /api/v1/users/{username}/tokens/{id}\`. Revokes the token. Needs \`token:delete\`."
`} />

`models.AccessTokenCreateRequest`:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`Name\`"
    - "Name of the token. Required."
  - - "\`Scopes\`"
    - "At least one [scope](/architecture/identity/tokens#scopes), such as \`workspace:*:self\`. Required."
  - - "\`ExpiresAt\`"
    - "Expiry as an RFC 3339 string. \`nil\` for a token without expiry, if the policy allows it."
  - - "\`Renew\`"
    - "When an active token with the same name exists, rotates it instead of creating a new one."
  - - "\`Active\`"
    - "Creates the token inactive when set to \`false\`. Default: active."
`} />

```go
expires := time.Now().Add(30 * 24 * time.Hour).Format(time.RFC3339)
created, err := c.CreateUserToken(ctx, "", models.AccessTokenCreateRequest{
	Name:      "ci",
	Scopes:    []string{"workspace:list", "workspace:read"},
	ExpiresAt: &expires,
})
if err != nil {
	return err
}
fmt.Println(created.Token) // shown only once
```
