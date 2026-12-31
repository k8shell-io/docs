---
sidebar_position: 7
title: Commands through the API
see_also:
  - label: API
    href: /architecture/api-server/api
  - label: SDKs
    href: /sdk/
  - label: Shells and Commands
    href: /user-guide/workspaces/connecting/ssh-exec
---

# Commands through the API

Scripts, automation and AI agents can run a command in a workspace with one HTTP request, without SSH. The response holds the output and the exit code.

You can run commands in your own workspaces only. You need a [personal access token](/user-guide/account/access-tokens) with the scope `workspace:exec`; the examples expect it in `K8SHELL_TOKEN`. The workspace must be running. The [SDKs](/sdk/) for Python, TypeScript and Go do the same from a program.

## Running a command

```bash
curl -s https://k8shell.example.com/api/v1/workspaces/hbenes-1ebebb2/exec \
  -H "Authorization: Bearer $K8SHELL_TOKEN" -H "Content-Type: application/json" \
  -d '{"command": "python3 --version && ls | wc -l"}'
```

```json
{
  "sessionId": "ex-4k7q…",
  "exitCode": 0,
  "timedOut": false,
  "durationMs": 41,
  "stdout": "Python 3.13.1\n12\n",
  "stderr": "",
  "stdoutTruncated": false,
  "stderrTruncated": false
}
```

The command runs as your user through your login shell, so shell syntax works. The request succeeds whenever the command ran, whatever its exit code. Each command starts in a new shell: a `cd` or a variable doesn't carry over to the next one.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`command\`"
    - "The command line. Required, at most 128 KiB."
  - - "\`env\`"
    - "Environment variables for the command, as an object of names and values."
  - - "\`workingDir\`"
    - "Directory the command starts in. Relative to your home directory, which is also the default."
  - - "\`stdin\`"
    - "Input for the command. The whole request can be up to 2 MiB."
  - - "\`timeoutSeconds\`"
    - "Stops the command after this time. 60 by default, at most 3600."
  - - "\`encoding\`"
    - "\`text\` (default) or \`base64\`, for \`stdin\` and the output. Use \`base64\` for binary data; in text, bytes that aren't valid UTF-8 are replaced."
`} />

At most 1 MiB of each of `stdout` and `stderr` is returned. What is left out sets `stdoutTruncated` or `stderrTruncated`. Stream the output to get all of it.

## Streaming the output

With `Accept: text/event-stream`, the output arrives as the command writes it, as server-sent events:

```bash
curl -sN https://k8shell.example.com/api/v1/workspaces/hbenes-1ebebb2/exec \
  -H "Authorization: Bearer $K8SHELL_TOKEN" -H "Content-Type: application/json" \
  -H "Accept: text/event-stream" \
  -d '{"command": "for i in 1 2 3; do echo $i; sleep 1; done"}'
```

```text
event:start
data:{"sessionId":"ex-9m2c…"}

event:stdout
data:{"data":"1\n"}

event:exit
data:{"exitCode":0,"timedOut":false,"durationMs":3012}
```

<StandardInlineTable data={`
columns:
  - header: Event
    width: 160px
  - header: Description
rows:
  - - "\`start\`"
    - "The first event, with the ID of the command's session."
  - - "\`stdout\`, \`stderr\`"
    - "A part of the output, in \`data\`."
  - - "\`exit\`"
    - "The last event, with the exit code."
  - - "\`error\`"
    - "The last event instead of \`exit\` when the connection to the workspace was lost, with a message in \`msg\`."
`} />

Lines that start with a colon are keep-alives; ignore them.

## Timeouts and disconnects

A command is stopped when its timeout passes or when you close the connection. Its processes get `SIGTERM`, and `SIGKILL` two seconds later if they still run. After a timeout, `timedOut` is `true`, `exitCode` is `null`, and the output written so far is returned.

To leave a program running after the command has ended, start it in its own session:

```bash
setsid my-server > server.log 2>&1 < /dev/null &
```

## Sessions and recording

Each command is a session: it is listed under **Sessions** with the client `api`. Your administrator may record commands; see [Session Recording](/architecture/session/recording).

## Errors

<StandardInlineTable data={`
columns:
  - header: Status
    width: 160px
  - header: Meaning
rows:
  - - "400"
    - "The request isn't valid, or the working directory doesn't exist."
  - - "403"
    - "The workspace isn't yours, the token lacks the scope, or a policy denies it."
  - - "404"
    - "There is no such workspace."
  - - "409"
    - "The workspace isn't running, or it was started before this feature was installed. Stop and start it."
  - - "413"
    - "The request is larger than 2 MiB."
`} />
