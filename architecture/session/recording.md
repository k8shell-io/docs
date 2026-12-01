---
sidebar_position: 2
title: Session Recording
see_also:
  - label: "Sessions and Recordings"
    href: /user-guide/account/sessions
  - label: "Sessions (Administration)"
    href: /user-guide/administration/workspaces/sessions
---

# Session Recording

The Session Service can record the content of sessions for audit and replay: terminal sessions, commands, port forwards and file transfers, over SSH and in the Console's web terminal. Recording is off by default and is decided per session.

## What is recorded

Which channels of a session are recorded is decided by the [`session:record` policy](/architecture/authz/domain-ssh#sessionrecord) when the session starts, by default from the user's `record-<type>` roles. A workspace's recording override, set by an administrator, replaces the policy's decision for all later sessions to that workspace. The SSH Proxy records SSH sessions; the API Server records the Console's web terminal.

<StandardInlineTable data={`
columns:
  - header: Type
    width: 150px
  - header: Channel
    width: 200px
  - header: Format
    width: 120px
  - header: Content
rows:
  - - "\`shell\`"
    - "Interactive shell"
    - "asciinema"
    - "Terminal output, input and resize events."
  - - "\`exec\`"
    - "Command"
    - "asciinema"
    - "The command's output."
  - - "\`tcpip\`"
    - "Port forward"
    - "pcap-ng"
    - "The forwarded traffic as a packet capture. All forwards of a session to the same destination share one capture file."
  - - "\`sftp\`"
    - "File transfer"
    - "pcap-ng"
    - "The SFTP protocol traffic."
  - - "\`vscode_terminal\`"
    - "VS Code terminal in a port forward"
    - "asciinema"
    - "Each integrated terminal of a VS Code remote session, as its own recording linked to the port forward, optionally with keystrokes. Without \`direct-tcpip\` in the policy's decision, only the terminals are recorded and no packet capture is kept."
`} />

[asciinema](https://docs.asciinema.org/manual/asciicast/v2/) recordings (`.cast`) can be replayed in the Console or with the asciinema player. pcap-ng captures (`.pcapng`) open in tools such as Wireshark.

## How recordings are written

Each recorded channel is a gRPC stream from the SSH Proxy or API Server to the Session Service: a header with the session, channel and user, then the data as it flows, and the end of the stream when the channel closes. The Session Service writes the data to a file as it arrives and indexes the recording in its [database](session-store.md#recording-index).

## Storage

Recording files are written to the Session Service's recording storage, which the Helm chart backs with a persistent volume (`session.recording.persistentVolumeClaim`). All Session Service replicas must share it. Files are organized by day and session:

```
<storage>/
  <yyyy>/<mm>/<dd>/
    <session_id>/
      <recording_id>.cast         # asciinema (.cast.gz with gzip)
      <recording_id>.pcapng       # pcap-ng
      <recording_id>.json         # metadata
```

Next to each recording, a `.json` file holds its metadata (session, user, type, times, destination), so the files can be understood, and the index rebuilt, without the database. With `session.recording.gzip`, asciinema recordings are compressed; pcap-ng files never are.

## Reading recordings

Users with the [`session:recording:read` permission](/architecture/authz/domain-ssh#sessionrecordingread) list, download and replay the recordings of a session in the Console or through the API. For terminal recordings, the Session Service also extracts the commands typed and their output, so a session can be reviewed command by command. Recordings of a terminal still running can be read while they are written, unless they are compressed.

## Retention

The Session Service can delete recordings, their files and index rows, a set time after they ended. The Helm chart doesn't configure this yet, so recordings are kept until they are removed by hand.

See [session.recording](/configuration/helm-charts/service-values#sessionrecording) in the k8shell chart reference for the chart values.
