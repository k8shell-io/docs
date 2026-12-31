---
sidebar_position: 5
title: SSH and Sessions
see_also:
  - label: "Sessions (Administration)"
    href: /user-guide/administration/workspaces/sessions
---

# SSH and Sessions

This page covers the **SSH** domain (Rego package `ssh`), which decides what a user may do on an SSH connection, and the **Session** domain (`session`), which decides which sessions are recorded and who may see sessions and recordings. Every contract also receives the subject, see [Subject claims](./policy-domains.md#subject-claims).

## SSH

### `ssh:shell`, `ssh:exec`, `ssh:sftp`, `ssh:direct-tcpip`, `ssh:direct-streamlocal`, `ssh:agent-forward`

<CallerBadge services="SSH Proxy" />

The SSH Proxy checks each channel or request a client opens on an SSH connection: an interactive shell, a command, SFTP, a TCP port forward, a Unix socket forward, or SSH agent forwarding. There are no obligations.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Description
rows:
  - - "\`resource.id\`"
    - "Workspace name. Required."
  - - "\`resource.attributes.owner\`"
    - "Username of the workspace owner. Required."
  - - "\`resource.attributes.blueprint\`"
    - "Blueprint name. Optional."
  - - "\`context.pty\`"
    - "\`true\` when a terminal was requested. \`ssh:shell\` and \`ssh:exec\`."
  - - "\`context.as_user\`"
    - "The Linux user to run as in the workspace, when not the default. \`ssh:shell\` and \`ssh:exec\`."
  - - "\`context.command\`"
    - "The command. Required for \`ssh:exec\`."
  - - "\`context.host\`, \`context.port\`"
    - "Destination of the port forward. Required for \`ssh:direct-tcpip\`."
  - - "\`context.socket_path\`"
    - "Path of the Unix socket. Required for \`ssh:direct-streamlocal\`."
`} />

**Default policy:** the workspace owner may use every channel type, and admins may use them on any workspace. Running a shell or command as `root` needs sudo.

A policy can narrow this, for example limit port forwarding to some ports:

```rego
package ssh

import rego.v1

# only forward to web ports
deny if {
    input.action == "ssh:direct-tcpip"
    not input.context.port in {"80", "443", "8080"}
}
```

## Sessions

### `session:record`

<CallerBadge services="SSH Proxy, API Server" />

Decides what to record for a new session. It is not an access check: whether the session may start is decided by the SSH contracts above or by `workspace:connect` and `workspace:exec`. The SSH Proxy asks for SSH sessions, the API Server for web terminals and commands run through the API. See [Session Recording](/architecture/session/recording).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Description
rows:
  - - "\`resource.id\`, \`resource.attributes.owner\`, \`resource.attributes.blueprint\`"
    - "Workspace name, owner, and blueprint name."
  - - "\`context.session_type\`"
    - "\`shell\`, \`exec\`, \`tcpip\`, or \`sftp\`. Required."
  - - "\`context.session_source\`"
    - "\`ssh-proxy\` or \`api-server\`. Required."
  - - "Obligation \`record\`"
    - "\`none\`, or a comma-separated list of what to record, see below."
`} />

<StandardInlineTable data={`
columns:
  - header: Token
    width: 220px
  - header: Records
rows:
  - - "\`shell\`, \`exec\`, \`sftp\`"
    - "The session's data."
  - - "\`direct-tcpip\`"
    - "Port forwards, as a packet capture."
  - - "\`vscode-terminals\`"
    - "Each VS Code terminal carried by a port forward, as its own terminal recording. Without \`direct-tcpip\`, only the terminals are recorded."
  - - "\`vscode-input\`"
    - "The keystrokes in those terminals too. Implies \`vscode-terminals\`."
`} />

Every token not listed is off. A workspace's recording override, when one is set, replaces the obligation.

**Default policy:** a session is recorded when the user has the matching role (`record-shell`, `record-exec`, `record-tcpip`, `record-sftp`), or when it matches a rule in the policy for an organization and blueprint. Recording a port forward also records its VS Code terminals and their keystrokes. Nothing is recorded otherwise.

### `session:list`

<CallerBadge services="API Server" />

Decides who may list sessions, and narrows the list with obligations. `resource.attributes.owner` is set when the list is for one user, and `resource.id` when it is for one workspace.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Description
rows:
  - - "Obligation \`username\`"
    - "Only sessions of this user are listed."
  - - "Obligation \`org\`"
    - "Only sessions of users in this organization are listed."
  - - "Obligation \`roles\`"
    - "JSON array of role names. Only sessions of users with at least one of these roles are listed."
`} />

Each obligation is optional; when several are set, a session must match all of them.

**Default policy:** users list their own sessions; `<group>-admins` the sessions of their groups; org-admins those of their organization; admins all.

### `session:recording:read`

<CallerBadge services="API Server" />

Decides who may list, download and replay recordings. It is separate from `session:list`: seeing a session doesn't mean seeing what was recorded. The resource and the `username`, `org` and `roles` obligations are the same as for `session:list`.

**Default policy:** admins read all recordings, org-admins those of their organization, `<group>-admins` those of the users they manage and their own, and users with the `session-recorder` role their own. Other users can't read recordings, not even their own.

### `session:recording:override`

<CallerBadge services="API Server" />

Decides who may read, set and clear a workspace's recording override, which replaces the `record` obligation for all later sessions to that workspace. The resource is the workspace; there is no context and no obligation.

**Default policy:** an override can switch recording off, so it's allowed only to admins, to org-admins and `<group>-admins` for the workspaces they manage, to org-admins for their own, and to users with the `session-recorder` role for their own. The workspace owner alone may not.
