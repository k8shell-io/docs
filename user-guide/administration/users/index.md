---
sidebar_position: 1
title: Users
see_also:
  - label: User Management
    href: /architecture/identity/user-management
  - label: User and Token Policies
    href: /architecture/authz/domain-user
---

# Users

Select **Users** under **Administration** in the sidebar to see the users you manage. Administrators see everyone; organization administrators see the users of their organization. Select a row to open the user's page.

![The Users page](../img/users.light.webp "The Users page with users of three organizations")

There are two [kinds of users](/architecture/identity/user-management#kinds-of-users): users of an identity provider such as GitHub or Google, who are added when they first sign in, and local users, who sign in with a username and password. [Onboarding Rules](/user-guide/administration/users/onboarding) decide who of the first kind gets in.

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Username**"
    - "The username. A warning icon marks a record that is no longer valid: the provider no longer knows the user, and they must sign in again."
  - - "**Email**, **Full name**"
    - "The user's email address and name."
  - - "**Organization**"
    - "The organization the user belongs to."
  - - "**Source**"
    - "Where the account comes from: \`local\`, or the identity provider, for example \`idp.k8shell.io/github\`."
  - - "**Sudo**"
    - "Whether the user has sudo rights in their workspaces."
  - - "**Roles**"
    - "The user's roles."
  - - "**Status**"
    - "**Active**, or **Locked**: red when an administrator locked the account, orange after too many wrong passwords. Hover over the chip to see which."
`} />

Select the heading of **Username**, **Email**, **Organization** or **Source** to sort by it. The list is sorted by username at first.

The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields are `username`, `email`, `organization`, `roles`, `sudo`, `source`, `locked`, `isValid` and `expiresAt`. For example, `roles=org-admin` shows the organization administrators, `source=local` the local users and `locked=true` the accounts an administrator locked.

**Users** under **Lists** on an organization's page opens this list filtered to that organization.

## Acting on several users

Select the checkboxes of rows, or the checkbox in the heading for every row on the page. The filter bar gives way to these icons. Each asks you to confirm.

<StandardInlineTable data={`
columns:
  - header: Icon
    width: 220px
  - header: What it does
rows:
  - - "**Lock accounts**"
    - "Locks the accounts, except your own. See [Locking an account](/user-guide/administration/users#locking-an-account)."
  - - "**Unlock accounts**"
    - "Unlocks the accounts."
  - - "**Clear password lockout**"
    - "Ends the lockout after too many wrong passwords, so the users can try again at once."
`} />

## Adding a user

In the Console you add local users. Select **Add** above the list.

![Adding a user](../img/user-add.light.webp "The Add user form with Organization, Username, Full name, Email and Password")

- **Organization**: the organization the user belongs to. Organization administrators can choose only their own.
- **Username** and **Email**: a check mark shows that they're still free, a cross that they're taken.
- **Full name** and **Password**: the password needs at least 8 characters.

Select **Save**. The user's page opens. The new user has no roles and no sudo rights, the shell `/bin/bash` and the next free Linux user ID. Give them roles on the **Roles** tab.

The user signs in to the Console with this username and password when your installation allows password sign-in, and over SSH with the password or an SSH key. See [With a username and password](/user-guide/sign-in#with-a-username-and-password). Users of an identity provider can't be added here; they come with their first sign-in. Local users can also come from the chart values; see [Adding Users](/configuration/basic-configuration/adding-users).

## A user's page

A user's page has the tabs of [Your Profile](/user-guide/account/profile), with what you may change for this user. You see the tabs your roles allow. On the **Profile** tab, **Lists** on the right opens **Sessions**, **Workspaces**, **Clusters** and **Decisions** filtered to this user.

![A user's Roles tab](../img/user-roles.light.webp "The Roles tab of Hana Benes, with Available roles and what her roles give her")

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 160px
  - header: What's different from the user's own page
rows:
  - - "**Profile**"
    - "You can change **Organization**, **Sudo access** and **Account locked** as well, and delete the user. See below."
  - - "**Roles**"
    - "You add and remove roles. See [Roles](/user-guide/administration/users#roles)."
  - - "**Env**, **SSH keys**"
    - "You see them, but only the user changes them."
  - - "**Credentials**"
    - "You change git and registry credentials. Only administrators change Kubernetes credentials."
  - - "**Access tokens**"
    - "You see, change and revoke the user's tokens, but you can't create one for them. See [Access Tokens](/user-guide/account/access-tokens)."
  - - "**Logins**"
    - "You sign the user out of their browsers. See [Sign-ins and Devices](/user-guide/account/sign-ins)."
  - - "**Security**"
    - "You set a password without the current one, and clear a lockout. See [Passwords and lockouts](/user-guide/administration/users#passwords-and-lockouts)."
  - - "**Capabilities**"
    - "What this user may do, not what you may do. Useful when a user asks why a button is disabled. See [The Capabilities tab](/user-guide/account/profile#the-capabilities-tab)."
  - - "**Settings**"
    - "Not shown: Console settings belong to the user."
`} />

The **Git repositories** tab appears when the user signed in with a git provider such as GitHub.

### Profile

On the **Profile** tab you change **Full name**, **Email**, **Shell**, **Sudo access** and **Account locked**, and select **Save changes**. A new shell applies to workspaces created afterwards. **Username** never changes, and changing **Organization** moves the user; see [Moving a user to another organization](/user-guide/administration/users#moving-a-user-to-another-organization).

### Roles

Roles decide what the user may do, and which blueprints, plans and announcements are theirs; see [Roles](/architecture/identity/user-management#roles). Pick a role in **Available roles** to add it, or select **Remove role** in its row, then select **Save**.

The column on the right shows what the user gets through their saved roles: the **Blueprints they may use**, the **Plans they may create clusters from** and the **Announcements they see**. Until you save, it is dimmed and still shows the saved roles. Administrators and organization administrators may use every blueprint.

**Available roles** offers the roles of the user's organization. Administrators also get the global roles, such as `admin`, `org-admin` and `local-standalone`. To make someone an administrator, see [Administration](/user-guide/administration/overview#giving-someone-a-role).

### Passwords and lockouts

On the **Security** tab, enter a **New password** of at least 8 characters and select **Set password**. You don't need the user's current password, but the Console sets another user's password only when your own account has sudo rights. Passwords are for local users: by default, users of an identity provider can't sign in with one.

After too many wrong passwords, **Password lockout** shows until when the account is locked out. **Clear password lockout** ends it at once, after you confirm. A user who forgot their password can also reset it by email; see [Resetting a forgotten password](/user-guide/sign-in#resetting-a-forgotten-password).

## Locking an account

Check **Account locked** on the **Profile** tab and select **Save changes**, or use **Lock accounts** on the list. A locked account can't sign in at all, neither to the Console nor over SSH. Its open Console sessions end at their next request. If the user has an open SSH session, the Console asks you to confirm first, because it disconnects their sessions.

Uncheck **Account locked**, or use **Unlock accounts**, to let the user in again. Nobody can lock or unlock their own account.

Locking is different from a password lockout, which only stops password sign-ins for a while and ends by itself.

## Moving a user to another organization

Only administrators move users. Choose the new **Organization** on the **Profile** tab and select **Save changes**. The Console asks you to confirm:

![Changing a user's organization](../img/user-change-org.light.webp "The Change organization dialog for hbenes, with Preserve workspaces")

- The user loses the roles of their old organization; global roles stay.
- Their workspaces are deleted, unless you check **Preserve workspaces**.
- If an onboarding rule admitted them, the rule for their username moves to the new organization too, without roles.

Select **Change organization** to move them.

## Deleting a user

Select **Delete user** in the **Danger zone** of the **Profile** tab. In the dialog, check **Preserve workspaces** to keep the user's workspaces; otherwise they're deleted with the account. Select **Delete user** to confirm.

Deleting removes the account with its credentials and access tokens, and ends the user's Console sessions. It can't be undone. Nobody can delete their own account.

A user of an identity provider can sign in again later, so deleting them also sets the onboarding rule for their username to **Reject**. To let them back in, change that rule; see [Rules k8shell adds](/user-guide/administration/users/onboarding#rules-k8shell-adds).

## Organization administrators

By default, organization administrators manage the users of their organization, but not administrators:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "Add and delete users"
    - "Everyone"
    - "In their organization"
  - - "Change profile, sudo, lock, password, password lockout, sign-ins"
    - "Everyone"
    - "In their organization"
  - - "Add and remove roles"
    - "All roles"
    - "The roles of their organization"
  - - "Change git and registry credentials"
    - "Everyone"
    - "In their organization"
  - - "Change Kubernetes credentials, move to another organization"
    - "Everyone"
    - "No"
`} />

A group administrator (`<group>-admin`) manages the users with the role `<group>-user` in the same way, except for roles. See [Who administers](/user-guide/administration/overview#who-administers) and, for every action, [Users and Tokens](/architecture/authz/domain-user#userread-userwrite).
