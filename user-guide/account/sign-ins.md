---
sidebar_position: 3
title: Sign-ins and Devices
see_also:
  - label: API Authentication
    href: /architecture/api-server/authentication
  - label: Tokens
    href: /architecture/identity/tokens
---

# Sign-ins and Devices

The **Logins** tab of your [profile](/user-guide/account/profile) lists the browsers where you're signed in to the Console. Open the user menu under your name, select **Profile**, then **Logins**.

![The Logins tab](./img/logins.light.webp "The Logins tab, with This device on the browser in use")

- **Device**: the browser and operating system, as the browser reports them, for example `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Firefox/145.0`.
- **IP address**: the address the browser was last active from.
- **Signed in**: when you signed in.
- **Last active**: when you last did something in that browser. Pages that refresh on their own don't count.
- **Expires**: when that sign-in ends if the browser stays unused; see [How long you stay signed in](/user-guide/sign-in#how-long-you-stay-signed-in).

**This device** marks the browser you're using now. The most recently active sign-in comes first.

The tab shows Console sign-ins only. Your SSH connections and web terminals are on the [Sessions](/user-guide/account/sessions) page; access tokens are on the [Access tokens](/user-guide/account/access-tokens) tab.

## Signing out other browsers

- **Sign out all other sessions** signs out every browser except this one, at once and without asking.
- To sign out some of them, select their checkboxes, then **Revoke sessions** in the toolbar, and confirm.

The signed-out browsers go back to the sign-in page with their next request. To sign out this browser, use **Sign out** in the user menu; see [Signing out](/user-guide/sign-in#signing-out).

## If you see a sign-in you don't know

1. Sign it out, or select **Sign out all other sessions**.
2. If you sign in with a password, change it on the **Security** tab; see [The Security tab](/user-guide/account/profile#the-security-tab). Changing it doesn't sign out other browsers, so do step 1 first.
3. On the **Access tokens** tab, revoke tokens you don't know.
4. On the **SSH keys** tab, delete keys you don't know; see [Your keys](/user-guide/workspaces/connecting/authentication#your-keys).
5. On the [Sessions](/user-guide/account/sessions) page, look for SSH connections you didn't make.
6. Tell your administrator. They can lock your account, which ends all its Console sign-ins at once.

If you sign in with GitHub or Google, secure that account too: anyone who can sign in there can sign in to k8shell as you.
