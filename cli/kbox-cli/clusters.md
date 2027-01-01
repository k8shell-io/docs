---
sidebar_label: Clusters
sidebar_position: 7
---

# Clusters

`kbox cluster` (or `kbox clusters`) manages your [clusters](/user-guide/clusters/) from a workspace: it lists the plans, creates and deletes clusters, and adds them to your kubeconfig. Like every `kbox` command it talks to `k8shelld`, which calls the k8shell API for you: you can do what the Console lets you do, and need no token.

```
kbox cluster create lab --plan small --use   create, switch kubectl to it
kbox cluster ls                              list your clusters
kbox cluster use lab                         switch kubectl to the cluster "lab"
kubectl config use-context default           back to the workspace's namespace
```

Commands that print a table take `--json` for the API's JSON instead.

## kbox cluster plans

Lists the plans you may create clusters from: those of your organization that one of your roles may use.

```
kbox cluster plans [--json]

NAME    NODES  VCPU  MEMORY  DISK  KUBERNETES  ADDONS  DESCRIPTION
small   2      2     4Gi     10Gi  v1.35.11    base    2 × 2 cores, 4 GiB
tiny    1      1     2Gi     5Gi   v1.35.11    -       1 × 1 core, 2 GiB
```

`VCPU`, `MEMORY` and `DISK` are per node.

## kbox cluster create

Creates a cluster from a plan.

```
kbox cluster create <name> --plan <plan> [--wait] [--use]
                    [--context <name>] [--timeout 10m]
```

<StandardInlineTable data={`
columns:
  - header: Flag
    width: 160px
  - header: Description
rows:
  - - "\`-p\`, \`--plan\`"
    - "The plan, see \`kbox cluster plans\`. Required."
  - - "\`--wait\`"
    - "Wait until all nodes are ready and the add-ons installed."
  - - "\`--use\`"
    - "Wait, then add a kubectl context for the cluster and switch to it."
  - - "\`--context\`"
    - "Name of the context for \`--use\`. Default: the cluster's name."
  - - "\`--timeout\`"
    - "How long \`--wait\` and \`--use\` wait. Default: \`10m\`."
`} />

## kbox cluster ls

Lists your clusters. `*` marks the cluster of the current kubectl context.

```
kbox cluster ls [--json]

NAME   STATE  PLAN   NODES  AGE  CONTEXT
lab    ready  small  2/2    3h   lab *
```

## kbox cluster show

Shows a cluster: its state, plan, API server, ingress, the addresses of its apps, and its nodes.

```
kbox cluster show lab

Name:        lab
ID:          tc-3f9a1c2b7e
State:       ready
Plan:        small (2 × 2 vCPU, 4Gi memory, 10Gi disk)
Kubernetes:  v1.35.11
Add-ons:     base (installed)
API server:  https://tc-3f9a1c2b7e.workspaces-acme.svc:31600
Ingress:     http://tc-3f9a1c2b7e-ingress.workspaces-acme.svc (from your workspaces)
Workers:     every port reachable from your workspaces (addresses below)
Created:     2026-12-08 09:12 (3h ago)
Context:     lab (current)

Access:
  ADDRESS  PATHS  INGRESS       BROWSER
  shop     /      default/shop  https://shop--tc-3f9a1c2b7e.k8shell.example.com/
  From your workspaces: curl -H "Host: <host>" http://tc-3f9a1c2b7e-ingress.workspaces-acme.svc/

Nodes (2/2 ready):
  NAME              HOST    ADDRESS     STATE    READY
  tc-3f9a1c2b7e-w1  host-1  10.240.8.2  running  yes
  tc-3f9a1c2b7e-w2  host-1  10.240.8.3  running  yes
```

`BROWSER` is the address that opens the host in your browser, or `workspaces only` when the host can't be opened there; see [Apps in the cluster](/user-guide/clusters/using#apps-in-the-cluster).

## kbox cluster use

Adds the cluster to your kubeconfig (`~/.kube/config`, or the first file in `KUBECONFIG`) as a context and makes it the current one. Other contexts are kept; the workspace's own is `default`.

```
kbox cluster use <name> [--context <name>]
```

In workspaces that [keep credentials out](/architecture/gateway/workspaces), the default, the context leads through the Gateway and holds no credentials of the cluster. If `kubectl` can't connect after the workspace was restarted, run the command again.

## kbox cluster kubeconfig

Only for workspaces with the blueprint setting `credentials: helpers`. By default, workspaces [keep credentials out](/architecture/gateway/workspaces) and the command is refused; use `kbox cluster use`.

Prints the cluster's admin kubeconfig, or writes it to a file with mode `0600`. It holds the cluster's admin credentials: keep it private. `kbox cluster use` is usually simpler.

```
kbox cluster kubeconfig <name> [-o <file>] [--force]
```

`--force` overwrites an existing file.

## kbox cluster delete

Deletes a cluster with everything in it, and removes its kubectl context. It asks first; `--yes` skips the question, and is required when the command doesn't run in a terminal.

```
kbox cluster delete <name> [--yes] [--wait] [--timeout 10m]
```

`--wait` waits until the cluster is gone.

## Workspaces started before clusters

A workspace gets its access to the k8shell API when it starts. In a workspace that was already running when your installation turned clusters on, `kbox cluster` answers "This workspace's access doesn't include clusters yet". Restart the workspace and try again.
