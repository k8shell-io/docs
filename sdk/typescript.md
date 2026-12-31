---
sidebar_position: 3
title: TypeScript SDK
sidebar_label: TypeScript
---

# TypeScript SDK

[k8shell-js](https://github.com/k8shell-io/k8shell-js) creates [workspaces](/architecture/overview/workspace), runs commands in them and moves files, from TypeScript and JavaScript. It is an ES module without dependencies and needs Node.js 22 or later.

```bash
npm install @k8shell/sdk
```

## Quick start

The examples expect the address and the token in `K8SHELL_URL` and `K8SHELL_TOKEN`; see [Before you start](/sdk/#before-you-start).

```ts
import { Client } from "@k8shell/sdk";

const k8 = new Client();
{
  await using ws = await k8.workspaces.create({ blueprint: "python" }); // waits until it runs
  await ws.files.write("main.py", "print('hello from the sandbox')");
  const result = await ws.exec("python3 main.py", { timeoutSeconds: 60 });
  console.log(result.exitCode, result.stdout);
} // the workspace is deleted here
```

`await using` needs TypeScript 5.2 or Node.js 24. Without it, delete the workspace yourself:

```js
const ws = await k8.workspaces.create({ blueprint: "python" });
try {
  // ...
} finally {
  await ws.delete();
}
```

Keep the token on a server: in a browser, everyone who opens the page could read it.

## Workspaces

```ts
await k8.workspaces.create({ repo: "acme/shop", ref: "main" });
const ws = await k8.workspaces.get("jane-1a2b3c4");
for (const { name, status } of await k8.workspaces.list()) console.log(name, status);

await ws.stop();
await ws.start();
await ws.delete();
```

- A user has one workspace per blueprint (or repository and ref). Creating it again throws a
  `ConflictError` when it runs, and starts it when it is stopped.
- `await using` deletes only a workspace that `create` made, never one that existed before.
- A new workspace that doesn't start within `timeoutSeconds` (600 by default), or whose `signal` is
  aborted, is deleted, unless you pass `keepOnError: true`. This can take a few seconds while it is
  still starting.
- `onEvent` is called with each event of the start, to show its progress.
- `ws.info` has all details, as they were last read; `ws.refresh()` reads them again.

## Commands

```ts
await ws.exec("ls -la | head -5", { cwd: "/etc" }); // a string is run by the shell
await ws.exec(["git", "commit", "-m", "It's done"]); // a list needs no quoting
await ws.exec("python3 -", { stdin: "print(1 + 1)", env: { DEBUG: "1" } });
await ws.exec("make test", { timeoutSeconds: 900, check: true }); // throws when it fails
await ws.exec("make", { onStdout: (text) => process.stdout.write(text) }); // while it runs
(await ws.exec("cat logo.png", { text: false })).stdout; // Uint8Array
```

A command that fails returns its `exitCode`; one that takes longer than `timeoutSeconds` (60 by
default, at most 3600) is stopped and has `timedOut` set. Aborting its `signal` stops it too.

To read the output as it comes, and stop the command when you have seen enough:

```ts
const output = ws.execStream("tail -f app.log", { timeoutSeconds: 3600 });
for await (const part of output) {
  process.stdout.write(part.data);
  if (part.data.includes("ready")) break;
}
```

When the command has ended by itself, `output.result` has its result.

## Files

```ts
await ws.files.write("data.csv", csvText); // string or Uint8Array, up to 20 MB
await ws.files.read("out.png"); // Uint8Array
await ws.files.readText("report.md");
```

Relative paths start at the user's home directory.

## Errors

Every error the SDK throws itself is a `K8shellError`:

<StandardInlineTable data={`
columns:
  - header: Error
    width: 300px
  - header: When
rows:
  - - "\`APIError\`"
    - "The API refused a request or failed: \`status\`, \`detail\`, \`code\`"
  - - "\`AuthenticationError\`, \`PermissionDeniedError\`, \`NotFoundError\`, \`ConflictError\`"
    - "The same, for 401, 403, 404 and 409"
  - - "\`WorkspaceFailedError\`"
    - "The workspace could not be started"
  - - "\`WaitTimeoutError\`"
    - "It didn't run in time"
  - - "\`CommandError\`"
    - "A command with \`check: true\` failed: \`result\`"
  - - "\`ConnectionError\`"
    - "The API could not be reached or didn't answer in time"
  - - "\`ConnectionLostError\`"
    - "The connection broke while a command ran"
`} />

An aborted `signal` throws its own reason.

## The rest of the API

`request` calls any endpoint; `types` describes the objects:

```ts
import { Client, type types } from "@k8shell/sdk";

const me = await k8.request<types.UserProfile>("GET", "/me/profile");
```

For your own certificates or a proxy, pass your own `fetch` to `Client`.
