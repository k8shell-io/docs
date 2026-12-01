---
sidebar_position: 4
title: Sessions and Recordings
see_also:
  - label: Session Service
    href: /architecture/session/
  - label: Session Recording
    href: /architecture/session/recording
  - label: Session Store
    href: /architecture/session/session-store
---

# Sessions and Recordings

Each connection to a workspace is a session: an SSH connection, with everything it does, or a web terminal in the Console. Select **Sessions** in the sidebar to see yours, open and past. **Sessions** on a workspace's page opens the same list, filtered to that workspace; see [The tabs](/user-guide/workspaces/workspace-home#the-tabs).

![The Sessions page](./img/sessions.light.webp "The Sessions page with SSH and web terminal sessions")

## The list

- **Session ID**: a green dot marks a session that's still open, a gray one a session that has ended.
- **Workspace** and **Blueprint**: the workspace the session went to, and its blueprint.
- **Client**: the SSH client's version string, for example `SSH-2.0-OpenSSH_9.6`, or `webshell` for the web terminal.
- **Client IP**: the address the session came from.
- **Started**, **Duration** and **Bytes in/out**: when the session began, how long it lasted, and how much data it moved.
- **Operations**: what the session did, as short codes.

<StandardInlineTable data={`
columns:
  - header: Code
    width: 90px
  - header: Operation
rows:
  - - "\`sh\`"
    - "Interactive shell"
  - - "\`pt\`"
    - "Terminal (PTY)"
  - - "\`ex\`"
    - "Command, as in \`ssh host command\`"
  - - "\`pf\`"
    - "Port forward"
  - - "\`sf\`, \`sc\`"
    - "File transfer with SFTP or scp"
  - - "\`af\`"
    - "Agent forwarding"
`} />

The newest session comes first. Select the heading of **Session ID**, **Workspace**, **Blueprint** or **Started** to sort by it.

The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Besides the columns, it offers `status`, `active` or `ended`, and `endTime`. For example, `status=active` shows your open sessions and `startTime>now-7d` those of the past week.

You see only your own sessions. Your administrators see the sessions of the users they manage; see [Sessions](/user-guide/administration/workspaces/sessions) under Administration and [session:list](/architecture/authz/domain-ssh#sessionlist).

## Recordings

Your installation can record sessions: what a shell showed, the output of commands, port-forward traffic and file transfers. Recording is off by default. Your administrator's policy turns it on, for example through roles they give you or for a blueprint, and can override it for one workspace. The session itself doesn't tell you it's recorded. See [session:record](/architecture/authz/domain-ssh#sessionrecord) and [What is recorded](/architecture/session/recording#what-is-recorded).

By default, administrators, organization administrators and group administrators can watch the recordings of the users they manage. You can watch your own only if you have the `session-recorder` role; otherwise the list shows no recordings, not even yours. See [session:recording:read](/architecture/authz/domain-ssh#sessionrecordingread).

If you may watch recordings, the **Operations** of a recorded session start with colored chips. Select one to open it:

<StandardInlineTable data={`
columns:
  - header: Chip
    width: 90px
  - header: Opens
rows:
  - - "**sh**"
    - "The shell recording. A session with several terminals, such as a web terminal opened more than once, has a picker to switch between them."
  - - "**ex**"
    - "The commands run in the session, with their count when there are several."
  - - "**pf**"
    - "A port forward and the VS Code terminals carried by it."
  - - "**vs**"
    - "VS Code terminals recorded without the port-forward traffic."
`} />

### Playing a shell recording

![A shell recording](./img/session-recording.light.webp "Replaying a recorded shell session")

The details of the session are at the top, with the **Recording size**. The badge says what you see:

- **REPLAY**: the recording plays from the start. Use the play button, the timeline and **Playback speed**, from 0.5× to 4×.
- **LIVE**: the session is still open and you watch it as it happens, read-only. **Replay from start** switches to the replay; **Watch live** switches back.
- **TEXT**: the session had no terminal, so its output is shown as text.

The toolbar's **Commands** button lists the commands typed in the session, with their output and exit codes. Select **Go to this point in the recording** next to a command to jump there; **Player** brings the player back. **Download recording (asciinema .cast)** saves the recording as a `.cast` file, which the [asciinema player](https://docs.asciinema.org/) also plays.

A recording that is stored compressed can be played only once it ends; until then the viewer says so.

### Commands and port forwards

**ex** opens the list of commands run in the session, each with its output. **Show all** expands a long output, and **Download** saves it.

**pf** opens the VS Code terminals of a port forward, picked from **Terminals:**, and plays them like a shell. **Download capture (pcapng)** saves the forwarded traffic for tools such as Wireshark, once the session's capture is finished.

## How long recordings are kept

Your administrator decides how long recordings are kept. Unless they set a limit, recordings stay until someone removes them. See [Retention](/architecture/session/recording#retention).
