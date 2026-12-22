---
title: Clusters
see_also:
  - label: Machines
    href: /configuration/clusters/machines
  - label: Clusters (architecture)
    href: /architecture/clusters/
  - label: Clusters (User Guide)
    href: /user-guide/clusters/
---

# Clusters

Clusters give users Kubernetes clusters of their own, in which they are `cluster-admin`: for what a namespace can't hold, such as operators, CRDs, cluster-wide RBAC or ingress controllers, in development and testing as much as in courses and workshops. Each cluster has a control plane in the k8shell cluster and worker nodes on **machines** its organization brings, outside the k8shell cluster. The feature is off until you configure it.

How it works is in [Clusters](/architecture/clusters/) in the architecture part; how users work with clusters is in the [User Guide](/user-guide/clusters/).

## Prerequisites

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: Why
rows:
  - - "[Kamaji](https://kamaji.clastix.io/)"
    - "Runs each cluster's control plane as pods in the k8shell cluster, with a DataStore for their state (for example Kamaji's default etcd). Without it, the Provisioner turns clusters off with a warning."
  - - "Authorization (\`authz.enabled\`)"
    - "Who may create and use clusters is decided by the [policies](/architecture/authz/domain-workspace#cluster). The chart refuses clusters without it."
  - - "One or more machines"
    - "Hosts outside the k8shell cluster that run the worker nodes, with the k8shell host agent, registered in the Console. See [Machines](/configuration/clusters/machines)."
  - - "The Provisioner's database"
    - "The Provisioner keeps the registered machines and the organizations' plans in its PostgreSQL schema. Without it, there are no machines and no plans."
  - - "[Sveltos](https://projectsveltos.github.io/sveltos/) (optional)"
    - "Installs add-ons, such as an ingress controller or a storage class, into new clusters. Without it, plans can't have add-ons."
  - - "[cert-manager](https://cert-manager.io/) with an issuer for the host agents"
    - "The Provisioner and the agents authenticate each other with mutual TLS; the issuer signs the agents' certificates when they enrol. See [Certificates](#certificates)."
`} />

## Network

<StandardInlineTable data={`
columns:
  - header: From
    width: 170px
  - header: To
    width: 230px
  - header: For
rows:
  - - "The Provisioner"
    - "Each machine's agent address (for example port 9443)"
    - "Enrolling the agents, creating, repairing and deleting workers."
  - - "The machines"
    - "\`controlPlane.address\`, the NodePorts in \`controlPlane.nodePortRange\`"
    - "The workers' kubelets reach their API server and konnectivity server."
  - - "The k8shell cluster"
    - "Each machine's worker block, routed to the machine"
    - "Owners' workspaces reach their clusters' ingress and nodes. Optional; without it, clusters get no ingress address and no node access."
  - - "The machines"
    - "\`workspaces.apiServerURL\`, and the registry of the workspace images"
    - "[Workspaces in clusters](/configuration/clusters/workspaces) reach the API Server and pull their images. Only when workspaces in clusters are on."
`} />

Keep all of it on private networks, for example a VPN between the k8shell cluster and the machines. The agent only ever answers the Provisioner; the machines never connect to it. The clusters aren't meant to be reachable from the internet: users reach their apps through k8shell, see [Apps in the cluster](/user-guide/clusters/using#apps-in-the-cluster).

Workspaces with broad egress, such as the `system` network class or a blueprint's `allowEgressToCIDRs`, never reach the worker blocks: the Provisioner excludes them from those policies, also for workspaces that already run. Only the owner's workspaces reach a cluster's workers.

## Certificates

The host agents accept only the Provisioner's client certificate, and the Provisioner accepts only agents with a certificate for their machine, from the same CA. With [cert-manager](https://cert-manager.io/), a CA of its own does it:

<StandardInlineTable data={`
columns:
  - header: What
    width: 210px
  - header: Requirements
rows:
  - - "The agents' issuer (\`agentIssuer\`)"
    - "A cert-manager \`ClusterIssuer\`, or an \`Issuer\` in the release namespace, of a CA of its own. When an agent enrols or renews, the Provisioner creates a \`CertificateRequest\` for it in the release namespace; the chart gives it the rights to. cert-manager's default approver approves it; with approver-policy, allow requests for this issuer."
  - - "The Provisioner's client certificate (\`agentSecret\`)"
    - "A Secret in the release namespace, \`hostagent-client\` by default, with \`tls.crt\`, \`tls.key\` and the issuer's CA as \`ca.crt\`. Its first DNS SAN, or else its common name, is the client name the agents accept, for example \`provisioner.k8shell-system\`."
`} />

For example, with a CA from an existing `ClusterIssuer` `root-ca`:

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: hostagent-ca
  namespace: cert-manager              # cert-manager's own namespace
spec:
  isCA: true
  commonName: k8shell host agent CA
  secretName: hostagent-ca
  privateKey: {algorithm: ECDSA, size: 256}
  issuerRef: {kind: ClusterIssuer, name: root-ca}
---
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: hostagent-ca
spec:
  ca: {secretName: hostagent-ca}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: hostagent-client
  namespace: k8shell-system            # the release namespace
spec:
  commonName: provisioner.k8shell-system
  usages: [client auth, digital signature]
  secretName: hostagent-client
  issuerRef: {kind: ClusterIssuer, name: hostagent-ca}
```

The agents' certificates are valid for `agentIssuer.duration`, `2160h` (90 days) by default, and renewed when a third is left; see [Certificates](/configuration/clusters/machines#certificates). The Provisioner reads its client certificate again when the Secret changes, so its renewals need no restart.

## Enabling clusters

:::NumberedList
* **Prepare the certificates.** Create the agents' issuer and the Provisioner's client certificate; see [Certificates](#certificates).
* **Configure the chart.** Set `provisioner.clusters`, at least `agentIssuer`, `controlPlane` and `images`, and the global `plans`, as in the example below.
* **Grant the roles.** The chart creates the role `clusters`, for creating and using clusters, and the roles `cluster-standalone` and `cluster-inject`, for workspaces in them. Give them to the users who may have clusters; see [Roles](/user-guide/administration/users#roles).
* **Upgrade the release.** **Clusters** appears in the Console for those users, and **Clusters**, **Plans** and **Machines** under **Infrastructure** for administrators.
* **Make plans available.** In each organization, set the roles that may use the global plans, or add plans of its own, under **Infrastructure → Plans**. A plan without roles is offered to nobody. See [Who may use a plan](/configuration/clusters/plans#who-may-use-a-plan).
* **Add machines.** Prepare each machine and its agent, register it and let it enrol; see [Machines](/configuration/clusters/machines).
:::

```yaml
provisioner:
  clusters:
    enabled: true
    maxPerUser: 1
    agentSecret: hostagent-client
    agentIssuer:
      kind: ClusterIssuer
      name: hostagent-ca
      duration: 2160h                  # the agents' certificates
    controlPlane:
      address: 10.10.0.21              # a k8shell node the machines reach
      nodePortRange: 31600-31699       # two ports per cluster
    images:
      v1.35.11: registry.example.com/k8shell/cluster-node:v1.35.11
    plans:                             # global, in every organization
      - name: small
        description: Two workers, 2 cores and 4 GiB each
        kubernetesVersion: v1.35.11
        workers: 2
        cpus: 2
        memory: 4Gi
        disk: 10Gi
        addons: [base]
      - name: tiny
        description: One worker, 1 core and 2 GiB
        kubernetesVersion: v1.35.11
        workers: 1
        cpus: 1
        memory: 2Gi
        disk: 5Gi
```

The Provisioner checks the configuration at startup and refuses to start with a list of what's wrong, for example a NodePort range outside 30000-32767 or a plan whose Kubernetes version has no image.

## Placement

A cluster's nodes run on the machines of its organization: an organization's machines serve only its own clusters, registered by its organization administrators or by administrators. A new cluster goes to a machine that is **Ready**, isn't [cordoned](/configuration/clusters/machines#maintenance) and has room for all of the plan's nodes: free cores, memory and disk, counted with the machine's [sharing ratios](/configuration/clusters/machines#sharing-cores-memory-and-disk) when it shares them. Of those, it takes the one with the fewest cores left afterwards (best fit), so that larger plans still find a machine. All of a cluster's nodes run on the same machine. If no machine has room for the plan, creating the cluster fails and names the reason per machine.

## Self-healing

The Provisioner checks every cluster every `reconcileInterval` (default `30s`). A node that stays stopped, or not ready, for `workerRestartAfter` (default `5m`) is restarted; if it still isn't healthy `workerReplaceAfter` later (default `5m`), it's replaced by a new node with an empty disk. A node that failed outright is replaced at once. Tell your users that a replaced node loses its data; see [When a node fails](/user-guide/clusters/using#when-a-node-fails).

## In this section

- [Plans and Add-ons](/configuration/clusters/plans): the plans users create clusters from, the add-ons installed into them, and ingress.
- [Machines](/configuration/clusters/machines): the hosts the clusters' nodes run on, and their host agent.
- [Workspaces in Clusters](/configuration/clusters/workspaces): workspaces in users' clusters, injected or standalone.
- [Many Small Clusters](/configuration/clusters/many-small-clusters): the limits to check for a course or a workshop.
