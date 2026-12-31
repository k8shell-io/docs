---
sidebar_position: 4
title: Go SDK
sidebar_label: Go
---

# Go SDK

[k8shell-go](https://github.com/k8shell-io/k8shell-go) creates [workspaces](/architecture/overview/workspace), runs commands in them and moves files, and manages users, organizations and clusters. It needs Go 1.24 or later and has no dependencies.

```bash
go get github.com/k8shell-io/k8shell-go
```

## Quick start

The example expects the address and the token in `K8SHELL_URL` and `K8SHELL_TOKEN`; see [Before you start](/sdk/#before-you-start).

```go
package main

import (
	"context"
	"fmt"
	"io"
	"log"
	"os"

	k8shell "github.com/k8shell-io/k8shell-go"
)

func main() {
	if err := run(context.Background()); err != nil {
		log.Fatal(err)
	}
}

func run(ctx context.Context) error {
	c := k8shell.New(os.Getenv("K8SHELL_URL"), os.Getenv("K8SHELL_TOKEN"))
	me, err := c.GetProfile(ctx)
	if err != nil {
		return err
	}
	ws, err := c.CreateWorkspace(ctx, k8shell.WorkspaceCreateRequest{
		Username:  me.Username,
		Blueprint: "python",
	})
	if err != nil {
		return err
	}
	defer c.DeleteWorkspace(context.Background(), ws.Workspace, true)

	// the stream of events ends when the workspace runs or has failed
	events, err := c.MonitorWorkspace(ctx, ws.MonitorURL)
	if err != nil {
		return err
	}
	defer events.Close()
	if _, err := io.Copy(io.Discard, events); err != nil {
		return err
	}

	out, err := c.Exec(ctx, ws.Workspace, k8shell.ExecRequest{
		Command: "echo hello from the sandbox",
	})
	if err != nil {
		return err
	}
	fmt.Print(out.Stdout)
	return nil
}
```

## Workspaces

```go
ws, err := c.GetWorkspace(ctx, "jane-1a2b3c4")
list, err := c.ListWorkspaces(ctx, "", false) // your own

err = c.DeleteWorkspace(ctx, "jane-1a2b3c4", false) // stops it, keeps its data
job, err := c.StartWorkspace(ctx, "jane-1a2b3c4")
err = c.DeleteWorkspace(ctx, "jane-1a2b3c4", true) // deletes it with its data
```

- `CreateWorkspace` and `StartWorkspace` return at once; `MonitorWorkspace` follows the start.
- Each line of the stream that begins with `data:` is a `WorkspaceStreamEvent` in JSON.
- A user has one workspace per blueprint (or repository and ref). Creating it again while it runs
  returns an error with status 409.

## Commands

`Exec` returns the output when the command has ended, `ExecStream` writes it while it runs:

```go
out, err := c.Exec(ctx, "jane-1a2b3c4", k8shell.ExecRequest{
	Command:        "go test ./...",
	WorkingDir:     "shop",
	TimeoutSeconds: 600,
})
if err != nil {
	return err
}
if out.ExitCode == nil || *out.ExitCode != 0 { // nil after a timeout
	fmt.Println(out.Stderr)
}

_, err = c.ExecStream(ctx, "jane-1a2b3c4",
	k8shell.ExecRequest{Command: "make"}, os.Stdout, os.Stderr)
```

A command that fails is not an error: check its `ExitCode`. Canceling the context stops the command.

## Files

```go
err := c.WriteFile(ctx, "jane-1a2b3c4", "data/input.csv", data) // up to 20 MB
report, err := c.ReadFile(ctx, "jane-1a2b3c4", "report.md")
```

Relative paths start at the user's home directory.

## Errors

When the API refuses a request or fails, the error is an `*APIError` with the `StatusCode`, the `Message` and, for some errors, a `Code` such as `limit_reached`:

```go
_, err := c.GetWorkspace(ctx, "jane-1a2b3c4")
var apiErr *k8shell.APIError
if errors.As(err, &apiErr) && apiErr.StatusCode == http.StatusNotFound {
	fmt.Println("no such workspace")
}
```

Errors of the network and of a canceled context are returned as they are.

## The rest of the API

The client also has methods for [clusters](/architecture/clusters/), sessions, users, credentials, access tokens, organizations, roles and onboarding rules. The [package documentation](https://pkg.go.dev/github.com/k8shell-io/k8shell-go) describes each one with the permission it needs, and how a program signs a user in through the browser.

`Request` calls any other endpoint:

```go
var features map[string]any
err := c.Request(ctx, http.MethodGet, "/features", nil, &features)
```

Options of the client set your own certificates, or show what it sends:

```go
c := k8shell.New(server, token,
	k8shell.WithRootCAs(pool),
	k8shell.WithDebugWriter(os.Stderr),
)
```
