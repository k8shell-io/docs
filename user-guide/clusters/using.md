---
sidebar_position: 2
title: Using a Cluster
see_also:
  - label: kbox cluster
    href: /cli/kbox-cli/clusters
  - label: Applications
    href: /user-guide/workspaces/workspace-home/applications
---

# Using a Cluster

You work with a cluster from your workspaces: `kubectl`, `helm` and other tools there reach its API server. Apps you run in the cluster open in your browser through k8shell, like a workspace's apps. A workspace can also run in the cluster itself; see [Workspaces in a Cluster](/user-guide/clusters/workspaces).

## kubectl

`kbox cluster use` adds the cluster to your kubeconfig as a context named after the cluster, and switches to it:

```bash
kbox cluster use lab
kubectl get nodes
# NAME              STATUS   ROLES    AGE   VERSION
# tc-3f9a1c2b7e-w1  Ready    <none>   12m   v1.35.11
# tc-3f9a1c2b7e-w2  Ready    <none>   12m   v1.35.11

# back to the workspace's own namespace
kubectl config use-context default
```

:::note
By default, workspaces [keep credentials out](/architecture/gateway/workspaces), and `kbox cluster use` is refused there: the kubeconfig holds admin credentials. Use a workspace whose blueprint has `credentials: helpers`, or [one in the cluster itself](/user-guide/clusters/workspaces). Ask your administrator if you have no such blueprint.
:::

Your other contexts stay. `kbox cluster create --use` does the same right after creating a cluster, and `kbox cluster delete` removes the context again.

The kubeconfig holds the cluster's admin credentials. The **Home** tab of the cluster's page shows the `kbox cluster use` command to copy. To write the kubeconfig to a file instead, use `kbox cluster kubeconfig lab -o lab.yaml`. Keep it private: anyone with it can do anything in the cluster.

The API server's address, for example `https://tc-3f9a1c2b7e.workspaces-acme.svc:31600`, works only inside k8shell: from your workspaces, not from your computer. The worker nodes have no control plane of their own, so `kubectl get nodes` lists only the workers.

## Apps in the cluster

A cluster whose plan has an ingress controller (the class `traefik` in the default add-ons) serves your apps over HTTP. Create an Ingress for your Service:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: traefik
  rules:
    - host: shop
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shop
                port:
                  number: 80
```

Its host appears as an address on the cluster's **Access** tab, and in `kbox cluster show`.

### In the browser

The **Access** tab links each host to an address of the Console's domain:

<StandardInlineTable data={`
columns:
  - header: Ingress host
    width: 200px
  - header: Address in the browser
rows:
  - - "One word, for example \`shop\`"
    - "\`https://shop--tc-3f9a1c2b7e.k8shell.example.com/\`. The cluster sees the host \`shop\`, so the Ingress above serves it."
  - - "None (any host)"
    - "\`https://tc-3f9a1c2b7e.k8shell.example.com/\`."
  - - "A name with dots, or a wildcard"
    - "No link: reach it from your workspaces, see below."
`} />

You have to be signed in to the Console, and only you, the cluster's owner, can open these addresses. Administrators can't.

### From your workspaces

Your workspaces reach the cluster's ingress controller at the address on the **Access** tab. Send the Ingress's host in the `Host` header:

```bash
curl -H "Host: shop" http://tc-3f9a1c2b7e-ingress.workspaces-acme.svc/
```

The tab's copy button gives you this command for each host.

### Node ports

Your workspaces also reach every port of your cluster's nodes, at the nodes' internal IPs on the **Nodes** tab. So a Service of type `NodePort` works from them:

```bash
kubectl get nodes -o wide        # the INTERNAL-IP column
curl http://10.240.8.2:30123/
```

Other users' workspaces can't reach your cluster's nodes, and you can't reach theirs.

If the **Access** tab says it's not available for this cluster, the cluster was created before your installation offered ingress access, or its host doesn't route the nodes' addresses. Create a new cluster to get it.

## Storage

The default add-ons include a storage class, `local-path`, the cluster's default. A volume lives on the disk of the node that its pod runs on, so the pod stays on that node. The node's disk size comes from the plan; when it's full, the node evicts pods, in your cluster only.

## When a node fails

k8shell watches your cluster's nodes and repairs them by itself:

:::NumberedList
* **Restart.** A node that has stopped, or that Kubernetes has reported not ready for a few minutes (five by default), is restarted. Its disk is kept, so its pods and volumes come back.
* **Replace.** If the node still isn't healthy a few minutes after the restart, it's replaced by a new node of the same name. **The new node has a new, empty disk**: the volumes and images of the old node are lost.
:::

While k8shell repairs a node, the cluster is **Degraded** and the node's message says what happens, for example "node not Ready since 09:20 UTC; restarted at 09:25 UTC". Your administrator may also restart the nodes during host maintenance.

So keep what you can't lose outside the cluster: manifests and charts in a git repository, data in your workspace or a database outside the cluster. Re-creating the workloads should be a single `kubectl apply` or `helm install`.
