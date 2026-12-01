---
sidebar_position: 4
title: Forwarding
see_also:
  - label: Protocol Support
    href: /architecture/ssh-proxy/protocol-support
  - label: Communication Flows
    href: /architecture/ssh-proxy/communication-flows
---

# Forwarding

An SSH connection can carry other connections: from a port on your computer to a port in the workspace, to a Unix socket in the workspace, or from the workspace back to your SSH agent. The connections start in the workspace, so they reach what the workspace can reach.

To open a web app or a development server in the browser, you don't need forwarding: the Console reaches it through the web proxy. See [Applications](/user-guide/workspaces/workspace-home/applications#connect-to-app).

## Port forwarding

`-L` forwards a port on your computer to a host and port as seen from the workspace:

```bash
# localhost:8080 on your computer reaches port 8080 in the workspace
ssh -L 8080:localhost:8080 hbenes~jupyter@k8shell.example.com

# only the tunnel, no shell (-N)
ssh -N -L 8080:localhost:8080 hbenes~jupyter@k8shell.example.com

# several ports at once
ssh -N -L 8080:localhost:8080 -L 5432:localhost:5432 \
    hbenes~jupyter@k8shell.example.com

# a service the workspace can reach,
# for example another workspace or a cluster service
ssh -N -L 5432:postgres.team-db:5432 hbenes~jupyter@k8shell.example.com
```

Then use `localhost:8080` on your computer. `localhost` on the right-hand side means the workspace itself. Add `LocalForward 8080 localhost:8080` to an entry of your SSH config to forward the port every time; see [SSH config](/user-guide/workspaces/connecting/#ssh-config).

`-D` turns `ssh` into a SOCKS proxy on your computer, and every connection through it starts in the workspace:

```bash
# a SOCKS proxy on localhost:1080
ssh -N -D 1080 hbenes~jupyter@k8shell.example.com

# for example, reach a service through it with curl
curl --socks5-hostname localhost:1080 http://my-service.team-a:8080/
```

What the workspace can reach beyond itself is set by its network policy; see [Network policy and egress](/user-guide/workspaces/workspace-home/settings#network-policy-and-egress).

## Unix socket forwarding

`-L` also forwards a Unix socket in the workspace, to a local port or a local socket. Tools on your computer that talk to a socket, such as the Docker or Podman CLI, can then reach the service in the workspace:

```bash
# the Podman socket of the workspace as a local socket
ssh -N -L /tmp/podman.sock:/var/run/podman/podman.sock \
    hbenes~jupyter@k8shell.example.com

# in another terminal, use it with the Docker CLI
DOCKER_HOST=unix:///tmp/podman.sock docker ps
```

A workspace with the Podman sidecar has its socket at `/var/run/podman/podman.sock`; see [Podman Sidecar](/architecture/workspace/podman-sidecar). Remove the local socket file when you're done, or `ssh` can't create it again.

## Agent forwarding

Agent forwarding lets programs in the workspace use the SSH keys on your computer, for example for `git` over SSH, without copying the keys into the workspace:

```bash
# forward your SSH agent into the shell
ssh -A hbenes~jupyter@k8shell.example.com

# in the workspace: the keys of your agent are there
ssh-add -l
git clone git@github.com:brightline/routing.git
```

`SSH_AUTH_SOCK` in the shell points to the forwarded agent. The agent is available in interactive shells only, not to remote commands. `ForwardAgent yes` in your SSH config turns it on every time.

Anyone who can use the socket in the workspace while you're connected, for example an administrator, can sign in elsewhere with your keys. Forward your agent only when you need it. For `git` over HTTPS, k8shell's credential helpers need no keys in the workspace; see [Credential Helpers](/architecture/identity/credential-helpers).

## Limits

- One SSH connection carries at most 15 forwarded connections at the same time, by default. Further ones are refused until others close.
- Remote forwarding (`-R`) isn't supported: nothing in the workspace can connect back to your computer through SSH.
- Your installation's policy can limit forwarding, for example to some ports; see [SSH and Sessions](/architecture/authz/domain-ssh).
- Your administrator may record forwarded connections; see [Session Recording](/architecture/session/recording).
