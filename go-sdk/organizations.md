---
sidebar_position: 4
title: Organizations, Roles and Onboarding
---

# Organizations, Roles and Onboarding

These methods manage organizations, the roles of an organization and the blueprints they grant, and the [onboarding rules](/architecture/identity/user-management#onboarding-rules) that decide who may sign in. The permissions are described in [Administration](/architecture/authz/domain-admin); a personal access token also needs the matching [scope](/architecture/identity/tokens#available-scopes).

### Organizations

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListOrganizations(ctx) ([]models.Organization, error)\`"
    - "\`GET /api/v1/organizations\`. The organizations the caller may see: all for admins, their own for org-admins by default. Needs \`org:list\`."
  - - "\`GetOrganization(ctx, name string) (*models.Organization, error)\`"
    - "\`GET /api/v1/organizations/{name}\`. One organization. Needs \`org:read\`."
  - - "\`CreateOrganization(ctx, req models.OrganizationCreateRequest) (*models.Organization, error)\`"
    - "\`POST /api/v1/organizations\`. Creates an organization from \`Name\` and \`Description\`. The name is a lowercase DNS label of at most 40 characters and can't be changed later. Returns status 409 if it exists. Needs \`org:create\`."
  - - "\`UpdateOrganization(ctx, name string, req models.OrganizationUpdateRequest) (*models.Organization, error)\`"
    - "\`PATCH /api/v1/organizations/{name}\`. Changes the description (\`Description\`, a \`*string\`). Needs \`org:update\`."
  - - "\`DeleteOrganization(ctx, name string, req models.OrganizationDeleteRequest) error\`"
    - "\`DELETE /api/v1/organizations/{name}\`. Deletes the organization in the background and returns when the deletion has started (HTTP 202). Returns status 409 while a deletion of it is running. The built-in \`default\` organization (\`ReadOnly\`) can't be deleted. Needs \`org:delete\`."
`} />

`models.Organization` holds the name, description, creation time, and, when listed, the org-admins (`AdminUsernames`) and the number of users (`UserCount`).

`models.OrganizationDeleteRequest` decides what happens to the organization's users:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 180px
  - header: Description
rows:
  - - "\`MoveUsersToOrg\`"
    - "Moves every user to this organization instead of deleting them. Must be an existing organization other than the one being deleted. Empty: the users are deleted."
  - - "\`PreserveWorkspaces\`"
    - "Keeps the users' workspaces. Without it, the workspaces of deleted users are deleted, and so are those of moved users, because their new organization's roles may not match them."
`} />

```go
err := c.DeleteOrganization(ctx, "team-a", models.OrganizationDeleteRequest{
	MoveUsersToOrg: "default",
})
if err != nil {
	return err
}
```

### Roles

Roles belong to an organization; global roles exist in every organization and can't be created, changed or deleted through the API. See [Roles](/architecture/identity/user-management#roles).

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListRoles(ctx, org string) ([]models.RoleInfo, error)\`"
    - "\`GET /api/v1/organizations/{org}/roles\`. The organization's roles, plus the global roles when the caller's policy allows it (by default, admins). Needs \`role:list\`."
  - - "\`GetRole(ctx, org, name string) (*models.RoleInfo, error)\`"
    - "Calls \`ListRoles\` and returns the role with the name, or an \`*APIError\` with status 404. Needs \`role:list\`."
  - - "\`CreateRole(ctx, org string, req models.RoleCreateRequest) (*models.RoleInfo, error)\`"
    - "\`POST /api/v1/organizations/{org}/roles\`. Creates a role from \`Name\` (required) and \`Description\`. Needs \`role:create\`."
  - - "\`UpdateRole(ctx, org, name string, req models.RoleUpdateRequest) (*models.RoleInfo, error)\`"
    - "\`PATCH /api/v1/organizations/{org}/roles/{name}\`. Changes the description (\`Description\`, a \`*string\`). Needs \`role:update\`."
  - - "\`DeleteRole(ctx, org, name string) error\`"
    - "\`DELETE /api/v1/organizations/{org}/roles/{name}\`. Deletes the role. Fails while users still have it. Needs \`role:delete\`."
  - - "\`AddRoleBlueprints(ctx, org, name string, blueprints []string) error\`"
    - "\`POST /api/v1/organizations/{org}/roles/{name}/blueprints\`. Grants the role access to blueprints and keeps the others. Every user with the role can then use them. Needs \`role:update\`."
  - - "\`RemoveRoleBlueprints(ctx, org, name string, blueprints []string) error\`"
    - "\`DELETE /api/v1/organizations/{org}/roles/{name}/blueprints\`. Revokes blueprints from the role and keeps the others. Needs \`role:update\`."
`} />

`models.RoleInfo` holds the name, description, organization (empty for a global role), creation time, number of users (`UserCount`) and the blueprints the role grants. A user may use the blueprints of all their roles together.

```go
_, err := c.CreateRole(ctx, "team-a", models.RoleCreateRequest{
	Name:        "go-developer",
	Description: "Go workspaces",
})
if err != nil {
	return err
}
return c.AddRoleBlueprints(ctx, "team-a", "go-developer", []string{"go-dev"})
```

To give a user a role, use [`AddUserRoles`](/go-sdk/users#roles).

### Onboarding rules

An onboarding rule admits, rejects or waitlists users who sign in for the first time, and sets the organization, roles and sudo of admitted users. A user who matches a `waitlist` rule gets a pending rule of their own, which an administrator approves or rejects.

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListOnboardRules(ctx, org string, filter OnboardRuleFilter) ([]models.OnboardRule, error)\`"
    - "\`POST /api/v1/organizations/{org}/onboard-rules/_query\`. The organization's rules, filtered by the non-empty fields of \`filter\`. The server returns at most 50 rules; the SDK doesn't page. Needs \`onboardrule:list\`."
  - - "\`CreateOnboardRule(ctx, org string, req models.OnboardRuleCreateRequest) (*models.OnboardRule, error)\`"
    - "\`POST /api/v1/organizations/{org}/onboard-rules\`. Creates a rule that places matching users in \`org\`. Needs \`onboardrule:create\`."
  - - "\`DeleteOnboardRule(ctx, org string, id int32) error\`"
    - "\`DELETE /api/v1/organizations/{org}/onboard-rules/{id}\`. Deletes the rule. Needs \`onboardrule:delete\`."
  - - "\`RejectOnboardRule(ctx, org string, id int32, req models.OnboardRuleRejectRequest) (*models.OnboardRule, error)\`"
    - "\`POST /api/v1/organizations/{org}/onboard-rules/{id}/reject\`. Rejects a pending user: the rule's action becomes \`reject\`, so signing in again doesn't put the user back on the waitlist. \`Note\` records the reason. Needs \`onboardrule:update\`."
  - - "\`ApproveOnboardRule(ctx, org string, id int32) (*models.User, error)\`"
    - "\`POST /api/v1/organizations/{org}/onboard-rules/{id}/approve\`. Approves a pending user: the rule's action becomes \`allow\` and the user is onboarded at once. Needs \`onboardrule:update\`. The returned \`*models.User\` is always empty, see the note below."
`} />

`OnboardRuleFilter` has the fields `IDP`, `Status` and `Action`. The pending requests are the rules with `Action: "waitlist"`:

```go
pending, err := c.ListOnboardRules(ctx, "team-a", k8shell.OnboardRuleFilter{
	Action: "waitlist",
})
if err != nil {
	return err
}
for _, r := range pending {
	fmt.Println(r.ID, r.UsernamePattern, r.IDP, r.Fullname, r.Email)
}
```

`models.OnboardRuleCreateRequest`:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`IDP\`"
    - "The identity provider the rule applies to, \`local\`, or \`*\` for any. Required."
  - - "\`UsernamePattern\`"
    - "One username, a comma-separated list of usernames, or \`*\` for anyone. Required."
  - - "\`Action\`"
    - "\`allow\`, \`reject\` or \`waitlist\`. Required."
  - - "\`Priority\`"
    - "Decides between matching rules of the same kind. Lower wins."
  - - "\`Roles\`, \`Sudo\`"
    - "What an admitted user gets. The roles must exist in the organization or be global."
  - - "\`Note\`"
    - "A comment for administrators."
`} />

`models.OnboardRule` has these fields plus the rule's `ID`, `Org`, `Status` (`none`, `pending`, `rejected` or `onboarded`), the requesting user's `Fullname` and `Email` for waitlist entries, and when and by whom it was decided.

:::warning
- `UpdateOnboardRule` (`PATCH /api/v1/organizations/{org}/onboard-rules/{id}`) fails with status 400: the API Server requires the field `usernamePattern`, which the request type `models.OnboardRuleUpdateRequest` in the version of `github.com/k8shell-io/common` the SDK requires doesn't have. To change a rule, delete it and create it again.
- `ApproveOnboardRule` approves the rule, but the API Server answers with `approved`, `onboarded` and `user` fields, not a user record, so the returned `*models.User` has no data. Use `GetUserProfile` to read the onboarded user. When the API Server approves the rule but can't onboard the user at once (HTTP 202), the user is onboarded at their next sign-in. ([k8shell#40](https://github.com/k8shell-io/k8shell/issues/40))
:::
