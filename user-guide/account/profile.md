---
sidebar_position: 1
title: Your Profile
see_also:
  - label: User Management
    href: /architecture/identity/user-management
  - label: User and Token Policies
    href: /architecture/authz/domain-user
---

# Your Profile

Open the user menu under your name at the bottom of the sidebar and select **Profile**, or run **Open my profile** in [search](/user-guide/console-tour#search). The page has a tab for each part of your account. You see the tabs your roles allow.

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 160px
  - header: Shows
  - header: See
    width: 230px
rows:
  - - "**Profile**"
    - "Your name, email address and shell"
    - "[The Profile tab](/user-guide/account/profile#the-profile-tab)"
  - - "**Roles**"
    - "Your roles, and the blueprints, plans and announcements they give you"
    - "[The Roles tab](/user-guide/account/profile#the-roles-tab)"
  - - "**Env**"
    - "Your environment variables"
    - "[Environment Variables](/user-guide/workspaces/working/environment)"
  - - "**Git repositories**"
    - "The repositories you can reach, if you signed in with a git provider such as GitHub"
    - "[From repository](/user-guide/workspaces/create#from-repository)"
  - - "**SSH keys**"
    - "Your SSH public keys"
    - "[SSH keys](/user-guide/workspaces/connecting/authentication#ssh-keys)"
  - - "**Credentials**"
    - "Git, registry, Kubernetes and HTTP credentials for your workspaces"
    - "[Git and Credentials](/user-guide/workspaces/working/git-and-credentials)"
  - - "**Access tokens**"
    - "Tokens for scripts, the API and git"
    - "[Access Tokens](/user-guide/account/access-tokens)"
  - - "**Logins**"
    - "The browsers where you're signed in"
    - "[Sign-ins and Devices](/user-guide/account/sign-ins)"
  - - "**Security**"
    - "Your password and password lockout"
    - "[The Security tab](/user-guide/account/profile#the-security-tab)"
  - - "**Capabilities**"
    - "What you may do"
    - "[The Capabilities tab](/user-guide/account/profile#the-capabilities-tab)"
  - - "**Settings**"
    - "Email notifications and your Console settings"
    - "[The Settings tab](/user-guide/account/profile#the-settings-tab)"
`} />

Each tab has its own address, for example `/profile?tab=security`, so you can bookmark it.

## The Profile tab

![The Profile tab](./img/profile.light.webp "The Profile tab of a regular user, with Full name, Email and Shell editable")

- **Username** and **Organization**: who you are in k8shell. You can't change them.
- **Full name**: shown in the sidebar and on the home page.
- **Email**: where k8shell sends password reset links and email notifications.
- **Shell**: your login shell in workspaces, for example `/bin/bash`. Workspaces you create afterwards use the new shell.
- **Sudo access**: whether you have sudo rights in your workspaces.
- **Account locked**: whether your account is locked. A locked account can't sign in at all.

You can change **Full name**, **Email** and **Shell**; select **Save changes**. The other fields are set by your administrator.

If you signed in with GitHub or Google, your name and email address came from that provider the first time. Changes you make here stay; k8shell doesn't take them from the provider again.

## The Roles tab

Roles decide what you may do in k8shell, and which blueprints, plans and announcements are yours. Your administrator gives them to you, so **Available roles** and **Save** are disabled for your own account.

The column on the right shows what your roles give you: the **Blueprints they may use**, the **Plans they may create clusters from** and the **Announcements they see**. Each blueprint, plan and announcement names the roles it is for. See [Roles](/architecture/identity/user-management#roles).

## The Security tab

![The Security tab](./img/profile-security.light.webp "The Security tab with the Password and Password lockout sections")

**Password** changes the password you sign in with to the Console and over SSH. Enter your **Current password** and a **New password** of at least 8 characters, and select **Set password**. In a workspace, `passwd` does the same; see [Changing your password](/user-guide/workspaces/connecting/authentication#changing-your-password).

- A wrong **Current password** counts as a failed sign-in, toward the lockout below.
- With sudo rights, you can leave **Current password** empty. That also sets a first password for an account that has none.
- Without sudo rights and without a password, you can't set one here. Ask your administrator.

**Password lockout** shows *This account is locked out until* and a time after too many wrong passwords; see [With a username and password](/user-guide/sign-in#with-a-username-and-password). The lockout blocks passwords only, so you can still be signed in elsewhere. There, **Clear password lockout** ends it at once.

Changing your password doesn't sign out your other browsers. To do that, see [Sign-ins and Devices](/user-guide/account/sign-ins).

## The Capabilities tab

The **Capabilities** tab lists what you may do, as k8shell's policies decide it. Each action, such as `workspace:create` or `token:create`, is checked if you may do it. The actions are grouped by domain, for example `workspace`, `session` and `user`.

**Obligations** shows conditions the policy adds to an action; *none* means there are none. For example, `username=hbenes` on `session:list` means you see only your own sessions.

The list answers questions like why a button is disabled for you, and tells your administrator exactly which action you're missing. By default it shows your rights on your own resources. Enter another user's name in **Username** to see what you may do with theirs. **Copy JSON**, the icon next to **Obligations**, copies the list.

See [Authorization Service](/architecture/authz/) and [Policy Domains](/architecture/authz/policy-domains).

## The Settings tab

![The Settings tab](./img/profile-settings.light.webp "The Settings tab with the email switches and Reset all settings")

k8shell stores some Console settings with your account, so they follow you to other browsers: pinned terminals, saved filters, the language and light or dark mode. Change the language and mode in the [user menu](/user-guide/console-tour#the-user-menu).

- **Download settings** saves them to the file `k8shell-settings.json`; **Restore from file** loads such a file.
- **Receive announcements by email**: get a copy of your administrators' [announcements](/user-guide/console-tour#announcements) by email.
- **Workspace email notifications**: an email when the grace period before your workspace stops begins, when it's stopped and when it's deleted. See [The Schedule tab](/user-guide/workspaces/workspace-home/settings#the-schedule-tab).

Changes take effect without saving. Emails go to the address on the **Profile** tab and need email to be set up in your installation. All of them are on until you switch them off.

**Reset all settings** removes your pinned terminals and saved filters, sets language and mode back to your browser's, and turns all emails back on. It asks you to confirm.
