---
sidebar_position: 2
title: Python SDK
sidebar_label: Python
---

# Python SDK

[k8shell-py](https://github.com/k8shell-io/k8shell-py) creates [workspaces](/architecture/overview/workspace), runs commands in them and moves files, from Python 3.11 or later.

```bash
pip install k8shell
```

## Quick start

The examples expect the address and the token in `K8SHELL_URL` and `K8SHELL_TOKEN`; see [Before you start](/sdk/#before-you-start).

```python
from k8shell import Client

with Client() as k8:
    with k8.workspaces.create(blueprint="python") as ws:  # waits until it runs
        ws.files.write("main.py", "print('hello from the sandbox')")
        result = ws.exec("python3 main.py", timeout=60)
        print(result.exit_code, result.stdout)
    # the workspace is deleted here
```

## Workspaces

```python
ws = k8.workspaces.create(blueprint="python")  # keep it: no with statement
ws = k8.workspaces.create(repo="acme/shop", ref="main")
ws = k8.workspaces.get("jane-1a2b3c4")
for ws in k8.workspaces.list():
    print(ws.name, ws.status)

ws.stop()
ws.start()
ws.delete()
```

- A user has one workspace per blueprint (or repository and ref). Creating it again raises
  `ConflictError` when it runs, and starts it when it is stopped.
- `with` deletes only a workspace that `create` made, never one that existed before.
- A new workspace that doesn't start within `timeout` seconds (600 by default) is deleted, unless
  you pass `keep_on_error=True`.
- An async `create` that is cancelled deletes its workspace too, which can take a few seconds
  while the workspace is still starting.
- `on_event` is called with each event of the start, to show its progress.
- `ws.info` has all details, as they were last read; `ws.refresh()` reads them again.

## Commands

```python
ws.exec("ls -la | head -5", cwd="/etc")  # a string is run by the shell
ws.exec(["git", "commit", "-m", "It's done"])  # a list needs no quoting
ws.exec("python3 -", stdin="print(1 + 1)", env={"DEBUG": "1"})
ws.exec("make test", timeout=900, check=True)  # raises CommandError when it fails
ws.exec("make", on_stdout=print, on_stderr=print)  # output while it runs
ws.exec("cat logo.png", text=False).stdout  # bytes
```

A command that fails returns its `exit_code`; one that takes longer than `timeout` seconds (60 by
default, at most 3600) is stopped and has `timed_out` set.

To read the output as it comes, and stop the command when you have seen enough:

```python
with ws.exec_stream("tail -f app.log", timeout=3600) as output:
    for part in output:
        print(part.stream, part.data, end="")
        if "ready" in part.data:
            break
```

## Files

```python
ws.files.write("data/input.csv", csv_text)  # str or bytes, up to 20 MB
ws.files.read("out.png")  # bytes
ws.files.read_text("report.md")
```

Relative paths start at the user's home directory.

## Async

`AsyncClient` has the same methods, for asyncio:

```python
from k8shell import AsyncClient

async with AsyncClient() as k8:
    async with await k8.workspaces.create(blueprint="python") as ws:
        result = await ws.exec("python3 --version")

        async with ws.exec_stream("make") as output:
            async for part in output:
                print(part.data, end="")
```

## Errors

Every error the SDK raises itself is a `K8shellError`:

<StandardInlineTable data={`
columns:
  - header: Error
    width: 300px
  - header: When
rows:
  - - "\`APIError\`"
    - "The API refused a request or failed: \`status\`, \`message\`, \`code\`"
  - - "\`AuthenticationError\`, \`PermissionDeniedError\`, \`NotFoundError\`, \`ConflictError\`"
    - "The same, for 401, 403, 404 and 409"
  - - "\`WorkspaceFailedError\`"
    - "The workspace could not be started"
  - - "\`WaitTimeoutError\`"
    - "It didn't run in time"
  - - "\`CommandError\`"
    - "A command with \`check=True\` failed: \`result\`"
  - - "\`ConnectionLostError\`"
    - "The connection broke while a command ran"
`} />

Errors of the network itself are [httpx](https://www.python-httpx.org/exceptions/) exceptions.

## The rest of the API

`request` calls any endpoint; `k8shell.types` describes the objects:

```python
from k8shell.types import UserProfile

me: UserProfile = k8.request("GET", "/me/profile")
```

For your own certificates or a proxy, pass an httpx client:

```python
Client(http_client=httpx.Client(verify=ssl_context, proxy="http://proxy:3128"))
```
