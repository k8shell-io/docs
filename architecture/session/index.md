---
sidebar_label: Session
title: Session Service
see_also:
  - label: "Terminal and Files"
    href: /user-guide/workspaces/workspace-home/terminal-and-files
  - label: "Sessions and Recordings"
    href: /user-guide/account/sessions
---

# Session Service

The Session Service is the central store of user sessions in k8shell. It records every session opened through the SSH Proxy or the Console, tracks its activity, and, when recording is on, stores the session's content for audit and replay.

The diagram below shows the Session Service and its integration points.

![Session architecture](diagram:drawings/session-architecture.diagram.yaml)

The following list outlines the main interactions of the Session Service.

:::NumberedList
* **SSH sessions.** The SSH Proxy creates a session record when a user connects, reports its traffic while it lasts, and ends it on disconnect. When the [recording policy](/architecture/authz/domain-ssh#sessions) asks for it, it streams the session's channels to the Session Service.
* **Console sessions and queries.** The API Server does the same for the Console's web terminal, and queries sessions and recordings for the Console and the API: session lists and searches, the `last` command in workspaces, and the recordings of a session with their content and the commands typed in them.
* **Session store.** Sessions and the index of recordings are stored in PostgreSQL. Sessions whose caller stops reporting, for example because it was killed, are ended automatically after 5 minutes. See [Session Store](session-store.md).
* **Recordings.** Recording files are written to a persistent volume: terminal sessions and commands as [asciinema](https://asciinema.org) recordings, port forwards and SFTP as [pcap-ng](https://pcapng.com/) packet captures, and, optionally, each VS Code terminal carried by a port forward as its own asciinema recording. See [Session Recording](recording.md).
:::
