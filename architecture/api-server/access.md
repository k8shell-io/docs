---
sidebar_position: 2
---

# Access

The API Server is exposed through a Kubernetes Ingress (class `ingress.className`) with two host names: the Console's host (`frontend.host`, for example `app.k8shell.dev`) for the API, and its wildcard subdomain for apps and ports published by workspaces.

```
app.k8shell.dev          → API Server (platform API)
*.app.k8shell.dev        → API Server (workspace web proxy)
```

The API Server handles four kinds of traffic.

## Plain HTTP

Request-response calls used by the Console, the CLI and automation, for every platform operation: users, organizations, workspaces, blueprints, sessions, recordings and more. The [API](api.md) page lists the groups; the full reference is the OpenAPI description served at `GET /api/v1/openapi`. Every request is authenticated before dispatch, see [Authentication](./authentication.md).

## WebSocket

WebSocket connections power the Console's terminal and file manager. Each has its own endpoint and subprotocol, and all messages are binary frames serialized with **Protocol Buffers**, which avoids the overhead of JSON for the frequent, small messages terminal I/O generates.

<StandardInlineTable data={`
columns:
  - header: Component
    width: 140px
  - header: Endpoint
    width: 290px
  - header: How it works
rows:
  - - "Terminal"
    - "\`/api/v1/workspaces/{name}/interactive/webshell\`, subprotocol \`webshell-v1\`"
    - "Streams terminal input and output between the browser and a shell started by \`k8shelld\`, and forwards resize events so the terminal matches the browser window."
  - - "File manager"
    - "\`/api/v1/workspaces/{name}/interactive/webfiles\`, subprotocol \`webfiles-v1\`"
    - "Runs an SFTP server in the workspace through \`k8shelld\` and serves browsing, upload and download over it, without a separate transfer protocol."
`} />

Opening either is authorized by the [`workspace:connect` policy](/architecture/authz/domain-workspace#workspaceconnect-workspacefiles-workspaceapp), with the type `webshell` or `webfiles`.

### Session persistence across page reloads

Terminal sessions are identified by a session ID that is kept in the user's browser session, per workspace and browser tab. When a WebSocket connection is closed — for example on a page reload — the underlying PTY session in the workspace is not terminated immediately. Instead, k8shelld keeps it alive in a detached state. When the browser reconnects, the API Server looks up the stored session ID and re-attaches to it, so the shell and any running processes survive the reload. The Console can also list the terminal sessions of a workspace that the browser opened and can rejoin (`GET .../interactive/sessions`); it never sees other users' or devices' sessions. This relies on the [detach/attach mechanism](/architecture/workspace/process-management#session-detach-and-attach) provided by k8shelld.  

## Web proxy

Traffic on the wildcard subdomain is handled by the API Server's web proxy. It exposes [workspace apps](/architecture/workspace/apps) and any other HTTP service running in a workspace through a stable, authenticated URL, without any ingress configuration per workspace. The host name says where to go:

```
https://8080--alice-1a7fd88.app.k8shell.dev    → port 8080 of workspace alice-1a7fd88
https://docs--acme.app.k8shell.dev              → the published port of the workspace with the alias "docs" in organization acme
```

The alias form exists when the workspace's blueprint sets a [web proxy alias](/architecture/workspace/access#web-proxy).

**Who may connect.** The workspace's owner may reach any port. Other users may reach only the port the workspace publishes (`network.webProxy.port`), and only if they hold one of its allowed roles (`network.webProxy.allowedRoles`). For WebSocket connections this is checked again every 30 seconds, so removing a role closes them. Personal access tokens also need the `workspace:connect:proxy` scope. A request that can't be served redirects to the Console's connection error page.

**How it connects.** For each upstream connection, the proxy opens a `k8shelld` port-forward stream to the workspace, the same mechanism as SSH `direct-tcpip` forwarding, so nothing in the workspace is exposed outside the pod.

<StandardInlineTable data={`
columns:
  - header: Traffic type
    width: 80px
  - header: Protocol
    width: 80px
  - header: Purpose
    width: 210px
rows:
  - - "HTTP"
    - "HTTP/1.1"
    - "Keeps the upstream connection alive across multiple requests from the same browser session."
  - - "WebSocket"
    - "WebSocket upgrade"
    - "Satisfies upstream CSRF/origin checks in apps such as code-server or Jupyter."
  - - "Streaming (SSE/chunked)"
    - "HTTP/1.1"
    - "Delivers server-sent events and chunked output to the browser as soon as the upstream writes them."
`} />

## Credential proxies

The API Server forwards git, registry and Kubernetes requests of workspaces with the user's stored credentials, which stay in Identity:

- **Git**: git's smart HTTP protocol under `/git/<host>/<repository>`.
- **Registry**: the container registry API under `/registry/<host>/v2/<repository>/...`.
- **Kubernetes**: the API of the cluster k8shell runs in, under `/kubernetes/<namespace>/...`.

They accept requests only from the pod address of one of the token owner's running workspaces, so workspaces reach them through the API Server's Service inside the cluster, not through the Ingress. The git and registry proxies refuse to connect to private, loopback and link-local addresses, except to the networks in [`apiServer.gitProxy.allowedCIDRs`](/configuration/helm-charts/service-values#apiservergitproxy) and [`apiServer.registryProxy.allowedCIDRs`](/configuration/helm-charts/service-values#apiserverregistryproxy).

How workspaces are set up to use them is in [Credential proxies](/architecture/identity/credential-helpers#credential-proxies).
