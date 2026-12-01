---
sidebar_position: 1
sidebar_label: SSH
title: Connecting over SSH
see_also:
  - label: SSH Proxy
    href: /architecture/ssh-proxy/
  - label: User String
    href: /architecture/overview/user-string
  - label: Communication Flows
    href: /architecture/ssh-proxy/communication-flows
---

# Connecting over SSH

Every workspace is reachable over SSH. Any standard SSH client works: the `ssh` and `sftp` commands, VS Code, file managers. k8shell's [SSH Proxy](/architecture/ssh-proxy/) accepts the connection, signs you in, finds your workspace, and starts or creates it if needed.

Other ways in, described elsewhere:

- **Web terminal:** a shell in the browser; see [Terminal and Files](/user-guide/workspaces/workspace-home/terminal-and-files).
- **Web apps:** VS Code in the browser, Jupyter and other web servers; see [Applications](/user-guide/workspaces/workspace-home/applications).

This section covers:

- **[Signing In over SSH](/user-guide/workspaces/connecting/authentication):** your SSH keys and your password.
- **[Shells and Commands](/user-guide/workspaces/connecting/ssh-exec):** interactive shells, remote commands, environment variables.
- **[Forwarding](/user-guide/workspaces/connecting/forwarding):** ports, Unix sockets and your SSH agent.
- **[File Transfer](/user-guide/workspaces/connecting/files):** SFTP, `scp` and `rsync`.
- **[VS Code](/user-guide/workspaces/connecting/vscode):** your local VS Code over Remote – SSH, and VS Code in the browser.

## The SSH command

The quickest way to connect is the **Local terminal** card in the **Connection details** of the workspace's **Home** tab. Select **Copy SSH command** and paste the command into your terminal. See [Connection details](/user-guide/workspaces/workspace-home#connection-details).

![Connection details](../img/workspace-connection.light.webp "The Connection details of a workspace, with the SSH command in Local terminal")

The command looks like this:

```bash
# the user name selects you and your workspace,
# the host is your installation's SSH host
ssh hbenes~jupyter@k8shell.example.com
```

The part before `@` is the user string: your username, then `~` and the workspace. Here it names the `jupyter` blueprint, so it reaches the workspace created from that blueprint.

The card is there only on your own workspaces. You can also write the command yourself; see [The user string](#the-user-string).

## Host and port

Your administrator tells you the SSH host, for example `k8shell.example.com`. It's the host in the command of **Local terminal**.

The command doesn't contain a port, so `ssh` uses port 22. Some installations use another port, for example 30022 when the SSH Proxy is exposed on a Kubernetes NodePort. Give the port with `-p`:

```bash
# SSH on port 30022
ssh -p 30022 hbenes~jupyter@k8shell.example.com
```

To avoid typing the port, put it in your SSH config; see [SSH config](#ssh-config).

## The user string

The user string tells k8shell who you are and which workspace you want. The common forms:

<StandardInlineTable data={`
columns:
  - header: User string
    width: 300px
  - header: Connects to
rows:
  - - "\`hbenes\`"
    - "The workspace of your default blueprint: the first, in alphabetical order, of the blueprints you may use."
  - - "\`hbenes~jupyter\`"
    - "The workspace of the \`jupyter\` blueprint. This is the form **Local terminal** shows."
  - - "\`hbenes~pod=hbenes-1ebebb2\`"
    - "The workspace with that name. It must exist; SSH doesn't create it."
  - - "\`hbenes~repo=brightline/routing\`"
    - "The workspace of a repository; add \`+ref=main\` for a branch, tag or commit. Without an owner, as in \`repo=routing\`, the owner is your username."
  - - "\`hbenes~jupyter+user=root\`"
    - "The \`jupyter\` workspace as the Linux user \`root\`. This needs sudo rights."
`} />

Usernames and parameter values aren't case-sensitive. The whole user string can be at most 128 characters. Injecting into a workload and the other parameters are in [User String](/architecture/overview/user-string), with the full grammar.

The characters `~`, `+`, `=` and `/` confuse some SSH tools. Turn on the switch next to **Local terminal**, *Encode the SSH user string as base64*, to get the same command with the user string in base64, which every client accepts:

```bash
# the same as hbenes~jupyter
ssh b64-aGJlbmVzfmp1cHl0ZXI@k8shell.example.com
```

To encode a user string yourself, use base64url without padding and put `b64-` in front. See [Base64-wrapped user strings](/architecture/overview/user-string#base64-wrapped-user-strings).

```bash
# encode a user string for the b64- form
printf '%s' 'hbenes~repo=brightline/routing' | base64 | tr '+/' '-_' | tr -d '='
```

## SSH config

An entry in `~/.ssh/config` gives a workspace a short name and keeps the port and other options in one place:

```bash
# ~/.ssh/config
Host jupyter
    HostName k8shell.example.com
    Port 30022
    User hbenes~jupyter
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 60
```

Then connect with:

```bash
ssh jupyter
```

Leave out `Port` when your installation uses port 22. `IdentitiesOnly` makes `ssh` offer only the key you name; see [Too many keys](/user-guide/workspaces/connecting/authentication#too-many-keys). The same entry works for `sftp`, `scp`, `rsync` and VS Code.

## The host key

The first time you connect to a host, `ssh` shows the host key's fingerprint and asks whether to continue. Answer `yes` and `ssh` saves the key in `~/.ssh/known_hosts`. All workspaces of an installation share one host key, the SSH Proxy's.

If `ssh` later warns that the host key has changed, don't connect. Ask your administrator whether the key was changed on purpose. If it was, remove the old key and connect again:

```bash
# forget the saved host key of the installation
ssh-keygen -R k8shell.example.com

# with a port other than 22, the entry is saved with the port
ssh-keygen -R '[k8shell.example.com]:30022'
```

## When the workspace isn't running

SSH starts or creates the workspace the user string names:

<StandardInlineTable data={`
columns:
  - header: The workspace is
    width: 200px
  - header: What SSH does
rows:
  - - "**Running**"
    - "Connects to it."
  - - "**Stopped**"
    - "Starts it, then connects. Like **Start** in the Console; see [Start, stop and terminate](/user-guide/workspaces/#start-stop-and-terminate)."
  - - "Not there"
    - "Creates it from the blueprint or repository, then connects. Not with \`pod=\`: a named workspace must exist."
  - - "Starting, failing or in another state"
    - "Doesn't connect. Wait until it runs, or check its status in the Console."
`} />

Creating a workspace over SSH follows the same rules as in the Console: you need the permission to create it, and your organization's workspace limit and quota apply.

An interactive shell shows the progress while the workspace starts, on one line that updates:

```text
⠼ Starting workspace... 40%
```

While the image downloads, the line says *Starting workspace (image pulling)...*. It ends with ✓ when the workspace runs, or ✗ when it can't start. Every shell then shows *Connecting to the workspace at*, with the workspace's host name in the cluster.

Press **Ctrl+C** to stop waiting. Remote commands, SFTP and port forwarding wait without output. k8shell waits up to 2 minutes for the workspace to run.

## When the connection fails

The messages you may see, and what they mean:

<StandardInlineTable data={`
columns:
  - header: Message
    width: 340px
  - header: Meaning
rows:
  - - "*Permission denied (publickey)* or *Permission denied (publickey,password)*"
    - "Signing in failed: the key or the password wasn't accepted, or the username is wrong. See [Signing In over SSH](/user-guide/workspaces/connecting/authentication)."
  - - "*Too many authentication failures*"
    - "\`ssh\` offered too many keys; see [Too many keys](/user-guide/workspaces/connecting/authentication#too-many-keys)."
  - - "*User account is locked. Please contact the system administrator.*"
    - "An administrator locked your account."
  - - "*Access denied: user hbenes is not authorized to create this workspace* …"
    - "The policy doesn't let you create this workspace, for example from a repository or in a workload."
  - - "*workspace not found: pod=…*"
    - "No workspace has the name given with \`pod=\`."
  - - "*workspace not found: no running workspaces found*"
    - "The workspace exists but is neither running nor stopped, for example still starting or failing."
  - - "*workspace provisioning failed* …"
    - "The workspace couldn't be created or started. The rest of the message says why, for example a quota or the workspace's schedule."
  - - "*The workspace is unreachable. Please retry in a moment.*"
    - "The workspace runs but doesn't answer yet. Connect again shortly."
`} />

The messages are shown in an interactive shell only. Other connections just close; connect with a shell to see the reason.

Repeated failed sign-ins from one address can get it blocked, if your administrator turned this on; see [IP Address Protection](/architecture/ssh-proxy/ip-protection).

## Sessions

Each SSH connection is a session. Select **Sessions** in the sidebar to see yours, open and past, with the workspace, the client's IP address and what the connection did, for example a shell or a port forward. Your administrator may record sessions; see [Session Recording](/architecture/session/recording).

## What isn't supported

The SSH Proxy supports shells, commands, SFTP, local and dynamic port forwarding, Unix socket forwarding and agent forwarding. Not supported:

- **Remote port forwarding** (`ssh -R`): `ssh` warns that it failed.
- **X11 forwarding** (`ssh -X`, `ssh -Y`): `ssh` warns that the request failed.
- **Subsystems other than SFTP.**

See [Protocol Support](/architecture/ssh-proxy/protocol-support) for the details.
