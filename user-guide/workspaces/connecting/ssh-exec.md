---
sidebar_position: 3
title: Shells and Commands
see_also:
  - label: Protocol Support
    href: /architecture/ssh-proxy/protocol-support
  - label: Process Management
    href: /architecture/workspace/process-management
---

# Shells and Commands

The examples use the user string `hbenes~jupyter` and the host `k8shell.example.com`; use the command from your workspace's **Connection details**, or an entry of your SSH config. See [Connecting over SSH](/user-guide/workspaces/connecting/).

## Interactive shell

Connect without a command to get a shell:

```bash
ssh hbenes~jupyter@k8shell.example.com
```

The shell is your login shell in the workspace, as your user, in your home directory. It runs in a terminal of the size of your window and follows when you resize it. `TERM` comes from your terminal.

Before the prompt, the shell may show:

- the progress of starting the workspace, if it wasn't running; see [When the workspace isn't running](/user-guide/workspaces/connecting/#when-the-workspace-isnt-running);
- the blueprint's welcome message, if it has one;
- the progress of the blueprint's init scripts that are still running, if the blueprint asks for it. `kbox init-status` shows them at any time; see [Init scripts](/architecture/workspace/init-bootstrap#init-scripts).

Type `exit` or press **Ctrl+D** to end the shell and the connection.

## Keeping a shell running

An SSH shell ends when the connection ends, together with the programs it runs. The web terminal behaves differently; see [When the connection drops](/user-guide/workspaces/workspace-home/terminal-and-files#when-the-connection-drops).

To keep a shell and its programs running, detach from it first, and attach to it later, over SSH or in the web terminal:

```bash
# in the shell: leave it running and close the connection
kbox detach

# later, in a new connection: list the shells and attach to one
kbox streams
kbox attach
```

`kbox attach` without an ID lets you pick one of the detached shells. In an attached shell, **Ctrl+A** then **D** detaches again. A detached shell ends after 30 minutes by default; `kbox detach --ttl 2h` keeps it longer, up to your installation's limit. See [Session detach and attach](/architecture/workspace/process-management#session-detach-and-attach).

## Remote commands

Add a command to run it in the workspace instead of a shell. Its output comes back to your terminal, and `ssh` ends with the command's exit status:

```bash
# run one command
ssh hbenes~jupyter@k8shell.example.com uname -a

# quote a command that uses pipes or variables of the workspace
ssh hbenes~jupyter@k8shell.example.com 'ls -1 $HOME | wc -l'

# send local data to a command in the workspace
tar czf - ./data | ssh hbenes~jupyter@k8shell.example.com 'tar xzf - -C ~/data'

# use the result in a script
ws_host=$(ssh hbenes~jupyter@k8shell.example.com hostname)
```

The command runs through your login shell, so shell syntax works. It has no terminal, which suits scripts and pipes. For programs that need a terminal, such as `top`, `vim` or `sudo` asking for a password, add `-t`:

```bash
# a command with a terminal
ssh -t hbenes~jupyter@k8shell.example.com top
```

To run commands from scripts or agents without an SSH client, see [Commands through the API](/user-guide/workspaces/connecting/api-exec).

## Environment variables

`ssh` can pass environment variables to the shell or command. `SetEnv` sets a value; `SendEnv` sends the value of a local variable:

```bash
# set a variable for this connection
ssh -o SetEnv=EDITOR=vim hbenes~jupyter@k8shell.example.com

# send local variables (many systems send LANG and LC_* by default)
ssh -o SendEnv=MY_TOKEN hbenes~jupyter@k8shell.example.com
```

k8shell accepts any variable, except that it always sets `SHELL`, `USER` and `LOGNAME` itself. Put `SetEnv` and `SendEnv` in your SSH config to use them every time.

## Running as another user

Add `user=` to the user string to run the shell or command as another Linux user of the workspace, for example `root`:

```bash
ssh hbenes~jupyter+user=root@k8shell.example.com
```

Running as `root` needs sudo rights. Inside a workspace you can also use `sudo`, if your account has sudo rights. Which channels you may open, and as whom, is decided by your installation's policy; see [SSH and Sessions](/architecture/authz/domain-ssh).
