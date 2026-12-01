---
sidebar_position: 2
title: Signing In over SSH
see_also:
  - label: Identity Providers
    href: /architecture/identity/providers
  - label: Tokens
    href: /architecture/identity/tokens
  - label: SSH Shield
    href: /architecture/ssh-shield/
---

# Signing In over SSH

Over SSH you sign in with an SSH key or with your password. Which of them you may use depends on how your account came to k8shell:

<StandardInlineTable data={`
columns:
  - header: Your account
    width: 260px
  - header: Over SSH
rows:
  - - "From GitHub, Google or another identity provider"
    - "SSH key"
  - - "Created by your administrator, with a username and password"
    - "SSH key or password"
`} />

That's the default. Your administrator's policy can allow other methods; see [Kinds of users](/architecture/identity/user-management#kinds-of-users) and [user:auth](/architecture/authz/domain-user#userauth). Signing in to the Console is separate; see [Signing In](/user-guide/sign-in).

## SSH keys

k8shell accepts the public keys you added in the Console. If you signed in with GitHub, it also accepts the keys of your GitHub account, without adding them.

### Adding a key

1. Open the user menu under your name at the bottom of the sidebar and select **SSH keys**. See [The user menu](/user-guide/console-tour#the-user-menu).
2. Select **Add SSH key**.
3. Paste your public key into **Public key**. You can paste several keys, one per line.
4. Select **Save**.

![Adding an SSH key](./img/ssh-keys-add.light.webp "The Add SSH key form, with the command that generates a key")

The key is the content of a `.pub` file, for example `~/.ssh/id_ed25519.pub`, a line that starts with its type, such as `ssh-ed25519`. Never paste the private key, the file without `.pub`.

If you don't have a key yet, create one. The form shows the command with your email address and **Copy command**:

```bash
# create a key pair: ~/.ssh/id_ed25519 (private) and ~/.ssh/id_ed25519.pub (public)
ssh-keygen -t ed25519 -C "hbenes@brightline.example.com"

# print the public key to paste into the Console
cat ~/.ssh/id_ed25519.pub
```

The key works for your next connection.

### Your keys

The **SSH keys** page lists your keys:

- **Fingerprint:** the key's SHA256 fingerprint. Hover over it to see it in full. `ssh-keygen -lf ~/.ssh/id_ed25519.pub` prints the fingerprint of a key on your computer.
- **Source:** `local` for a key you or an administrator added; the identity provider's name for a key that comes from it, such as your GitHub keys.

To delete keys, select them and select **Delete keys**. Keys from your identity provider can't be deleted here; remove them at the provider.

If **Add SSH key** is disabled, or **SSH keys** is missing from the user menu, your roles don't allow you to manage keys. Ask your administrator.

### Too many keys

The SSH Proxy accepts at most 6 sign-in attempts per connection. `ssh` tries every key in your SSH agent and in `~/.ssh` one after another, so with many keys it can fail with *Too many authentication failures* before it reaches the right one. Tell `ssh` which key to use:

```bash
# offer only this key
ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 hbenes~jupyter@k8shell.example.com
```

Or set `IdentityFile` and `IdentitiesOnly yes` in your SSH config; see [SSH config](/user-guide/workspaces/connecting/#ssh-config).

## Password

If your account has a password, `ssh` asks for it when no key works:

```bash
ssh hbenes~jupyter@k8shell.example.com
# hbenes~jupyter@k8shell.example.com's password:
```

It's the same password you sign in to the Console with. After 5 wrong passwords in a row, your account is locked for 15 minutes, over SSH and in the Console; see [With a username and password](/user-guide/sign-in#with-a-username-and-password).

### Changing your password

In a workspace, run `passwd`, or `kbox passwd`, which is the same command. It asks for your current password, then the new one twice:

```bash
passwd
# Current password:
# New password:
# Retype new password:
# passwd: password updated successfully
```

The password changes for your k8shell account, not only in this workspace. It must have at least 8 characters.

With sudo rights, `sudo kbox passwd` doesn't ask for the current password, so it also sets a first password for an account that has none.

You can also change your password in the Console: open **Profile** in the user menu, select the **Security** tab, enter your **Current password** and a **New password**, and select **Set password**.

## First sign-in over SSH

If your installation lets people join with an identity provider such as GitHub, you can join over SSH before you ever open the Console. Connect with your GitHub username:

```bash
ssh hbenes@k8shell.example.com
```

`ssh` shows a web address and a code: open the address, enter the code and allow access, then press **Enter**. k8shell creates your account, and from then on you sign in with your SSH key. Your administrator's [onboarding rules](/architecture/identity/user-management#onboarding-rules) decide whether you may join, and may require an administrator's approval first.
