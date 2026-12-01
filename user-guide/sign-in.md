---
sidebar_position: 2
title: Signing In
see_also:
  - label: Identity Providers
    href: /architecture/identity/providers
  - label: API Authentication
    href: /architecture/api-server/authentication
  - label: User Management
    href: /architecture/identity/user-management
---

# Signing In

You sign in to the Console, k8shell's web interface, at the address your administrator gives you, for example `https://k8shell.example.com`. The sign-in page offers the ways your installation allows: an identity provider such as GitHub or Google, a username and password, or both.

![The Console's sign-in page](./img/signin.light.webp "The sign-in page with GitHub, Google and a username and password")

Signing in to the Console is separate from connecting over SSH, which uses your SSH keys or your password: see [SSH](/user-guide/workspaces/connecting/).

## With GitHub or Google

Select **Continue with GitHub** or **Continue with Google** and sign in with that provider. The Console shows a button for each identity provider your administrator has set up.

The first time you sign in, k8shell creates your account from your provider's profile. Your administrator's [onboarding rules](/architecture/identity/user-management#onboarding-rules) decide what happens:

- **Allowed:** your account is created in your organization, with the roles the rule gives, and the Console opens.
- **Waiting for approval:** the Console shows *Waiting for approval to onboard* until an administrator approves you. Select **Cancel request** to withdraw it, which deletes what was stored about you.
- **Rejected:** sign-in fails. Ask your administrator for access.

## With a username and password

Enter your username and password and select **Sign in**. Usernames and passwords exist only for accounts your administrator created in k8shell, not for accounts that came from GitHub or Google.

After 5 failed attempts in a row, your account is locked for 15 minutes; an administrator can unlock it sooner. Your administrator can change both numbers.

### Resetting a forgotten password

Select **Reset password** on the sign-in page, enter your account's email address and select **Send reset link**. If the address belongs to an account, you receive an email with a link to set a new password. The link is valid for 1 hour.

![Resetting a password](./img/reset-password.light.webp "Requesting a password reset link")

Password reset needs email to be set up in your installation. If no email arrives, ask your administrator to set a new password for you.

## Signing out

Open the menu under your name at the bottom of the sidebar and select **Sign out**. The same menu switches between light and dark mode, changes the language, and leads to your profile, SSH keys, credentials and access tokens.

![The user menu](./img/user-menu.light.webp "The user menu, with Sign out at the bottom")

## How long you stay signed in

You stay signed in while you use the Console. You're signed out:

- after 1 day without activity;
- 7 days after you signed in, however active you are;
- when you sign out, or sign out this browser from another device;
- when an administrator locks your account.

See [Session lifetime](/architecture/api-server/authentication#session-lifetime) for the details.
