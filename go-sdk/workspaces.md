---
sidebar_position: 2
title: Workspaces
---

# Workspaces

These methods manage [workspaces](/architecture/overview/workspace) and list SSH sessions. Workspace actions are authorized by the [workspace policy domain](/architecture/authz/domain-workspace#workspace); a personal access token also needs the matching [scope](/architecture/identity/tokens#available-scopes).

### Workspaces

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListWorkspaces(ctx, username string, all bool) ([]models.WorkspaceDetails, error)\`"
    - "\`GET /api/v1/workspaces\`. Without arguments, lists the caller's own workspaces. \`username\` lists that user's workspaces; \`all\` (\`?all=true\`) lists every workspace the caller may see, across users. Needs \`workspace:list\`."
  - - "\`CreateWorkspace(ctx, req WorkspaceCreateRequest) (*WorkspaceCreateResponse, error)\`"
    - "\`POST /api/v1/workspaces\`. Starts provisioning and returns at once (HTTP 202) with the workspace name, job ID and monitor URL. Needs \`workspace:create\`."
  - - "\`GetWorkspace(ctx, name string) (*models.WorkspaceDetails, error)\`"
    - "\`GET /api/v1/workspaces/{name}\`. Returns the workspace's details and status. Needs \`workspace:read\`."
  - - "\`StartWorkspace(ctx, name string) (*WorkspaceCreateResponse, error)\`"
    - "\`POST /api/v1/workspaces/{name}/start\`. Starts a stopped workspace. Like creation, it returns at once with a job ID and monitor URL. Needs \`workspace:delete\`, the action that also covers stopping; with \`workspace:start:force\` the server also starts a workspace whose schedule has expired."
  - - "\`DeleteWorkspace(ctx, name string, deleteData bool) error\`"
    - "\`DELETE /api/v1/workspaces/{name}\`. Stops the workspace and keeps its data. With \`deleteData\` (\`?delete=true\`), the workspace's storage is deleted permanently. Needs \`workspace:delete\`."
  - - "\`Exec(ctx, workspace string, req models.ExecRequest) (*models.ExecResult, error)\`"
    - "\`POST /api/v1/workspaces/{name}/exec\`. [Runs a command](/user-guide/workspaces/connecting/api-exec) in the caller's own workspace and returns its output and exit code; a non-zero exit code is not an error. Cancelling the context stops the command. Needs \`workspace:exec\`."
  - - "\`ExecStream(ctx, workspace string, req models.ExecRequest, stdout, stderr io.Writer) (*models.ExecStatus, error)\`"
    - "The same, but writes the output to \`stdout\` and \`stderr\` as it arrives, without a size limit."
  - - "\`MonitorWorkspace(ctx, monitorURL string) (io.ReadCloser, error)\`"
    - "\`GET /api/v1/jobs/{jobId}\`. Opens the server-sent event stream of a provisioning job, see [Following provisioning](#following-provisioning). Needs \`workspace:read\` on the job's workspace."
`} />

`models.WorkspaceDetails` holds the workspace's name, owner (`Username`), organization, blueprint, repository, status (`Status`, `Message`, `Restarts`, `Created`), CPU and memory, namespace, pod IP and the job ID of its last provisioning.

:::warning
`ComposeBlueprint` calls `POST /api/v1/users/{username}/blueprints/compose`, which the current API Server doesn't have, so it fails with status 404. ([k8shell#40](https://github.com/k8shell-io/k8shell/issues/40))
:::

### Creating a workspace

`WorkspaceCreateRequest` describes the workspace. Its fields are the JSON form of a [user string](/architecture/overview/user-string):

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`Username\`"
    - "Owner of the workspace. Required. Creating a workspace for another user needs a policy that allows it."
  - - "\`Blueprint\`"
    - "Name of the [blueprint](/architecture/overview/blueprint) to create the workspace from. Can't be combined with the repository fields."
  - - "\`RepoName\`"
    - "Repository whose \`.k8shell\` file defines the workspace. Required when any repository field is set."
  - - "\`RepoOwner\`"
    - "Owner of the repository. Defaults to \`Username\`."
  - - "\`RepoRef\`"
    - "Branch, tag or commit. Defaults to the repository's default branch."
`} />

With neither a blueprint nor a repository, the server uses the user's implicit blueprint. The response, `WorkspaceCreateResponse`, has:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`Workspace\`"
    - "Name of the workspace."
  - - "\`JobID\`"
    - "ID of the provisioning job."
  - - "\`MonitorURL\`"
    - "Path of the job's event stream, \`/api/v1/jobs/{jobId}\`. Pass it to \`MonitorWorkspace\`."
`} />

The server answers 409 (Conflict) when the workspace already exists or a quota is exceeded, 403 when a policy denies it, and 400 for an invalid request.

### Following provisioning

`MonitorWorkspace` returns the body of a server-sent events stream; the caller reads it and must close it. `monitorURL` can be the path from `MonitorURL` or a full URL. Each event looks like this:

```text
id:3
event:message
data:{"id":3,"type":"status","objectName":"alice-go-dev","status":"Pulling",…}
```

The `data` line is a JSON `models.WorkspaceStreamEvent`. Its `type` is one of:

<StandardInlineTable data={`
columns:
  - header: Type
    width: 160px
  - header: Description
rows:
  - - "\`status\`"
    - "A change of the workspace's status in \`status\`, such as \`Starting\`, \`Pulling\`, \`Running\`, \`Failing\` or \`Error\`, with a description in \`message\`."
  - - "\`event\`"
    - "A Kubernetes event of the workspace pod, in \`message\`."
  - - "\`progress\`"
    - "Progress in percent: \`status\` holds the number (\`50\`, \`100\`), \`message\` a text such as \`50% complete\`."
`} />

The server sends the job's events from the start, then new ones as they arrive, and closes the stream when the job completes. The last `status` event holds the outcome: `Running` when the workspace started, `Error` or another status when it didn't. Jobs are kept for 48 hours by default, see [Job Tracking](/architecture/provisioner/provisioning-flow#job-tracking).

### Example

Create a workspace from a blueprint and print its progress until provisioning ends:

```go
package main

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/k8shell-io/common/pkg/models"
	k8shell "github.com/k8shell-io/k8shell-go"
)

func main() {
	ctx := context.Background()
	c := k8shell.New("https://k8shell.example.com", os.Getenv("K8SHELL_TOKEN"))

	resp, err := c.CreateWorkspace(ctx, k8shell.WorkspaceCreateRequest{
		Username:  "alice",
		Blueprint: "go-dev",
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("creating", resp.Workspace)

	stream, err := c.MonitorWorkspace(ctx, resp.MonitorURL)
	if err != nil {
		log.Fatal(err)
	}
	defer stream.Close()

	var final models.WorkspaceStatusMessage
	sc := bufio.NewScanner(stream)
	for sc.Scan() {
		data, ok := strings.CutPrefix(sc.Text(), "data:")
		if !ok {
			continue // id:, event: and blank lines
		}
		var ev models.WorkspaceStreamEvent
		if err := json.Unmarshal([]byte(data), &ev); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("%-8s %-8s %s\n", ev.Type, ev.Status, ev.Message)
		if ev.Type == models.WorkspaceStreamEventTypeStatus {
			final = ev.Status
		}
	}
	if err := sc.Err(); err != nil {
		log.Fatal(err)
	}
	if final != models.WorkspaceStatusRunning {
		log.Fatalf("workspace %s: %s", resp.Workspace, final)
	}
	fmt.Println(resp.Workspace, "is running")
}
```

`StartWorkspace` returns the same response, so the same loop follows a start. The [k8shell CLI](/cli/k8shell-cli/workspace#streaming-job-events) shows these events with `k8shell workspace job-events`.

### Sessions

<StandardInlineTable data={`
columns:
  - header: Method
    width: 300px
  - header: Description
rows:
  - - "\`ListSessions(ctx, username, workspace string, limit int, all bool) ([]models.SSHSession, error)\`"
    - "\`GET /api/v1/sessions\`. Lists the SSH sessions the caller may see. \`username\` filters by user; \`workspace\` filters by workspace. \`limit\` greater than 0 (\`?last_n=\`) returns only the most recent sessions. \`all\` is sent as \`?all=true\`, but the current API Server ignores it. The server returns at most 50 sessions; the SDK doesn't page. Needs [\`session:list\`](/architecture/authz/domain-ssh#sessions)."
`} />

`models.SSHSession` holds the session ID, user, workspace, blueprint, client and client IP, start and end time (`EndTime` is `nil` while the session is active), bytes in and out, and the SSH operations used.
