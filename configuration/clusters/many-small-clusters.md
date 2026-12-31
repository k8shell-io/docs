---
sidebar_position: 4
title: Many Small Clusters
see_also:
  - label: Sharing cores, memory and disk
    href: /configuration/clusters/machines#sharing-cores-memory-and-disk
---

import LoadRequests from './img/load-requests.svg';
import LoadLatency from './img/load-latency.svg';
import LoadCpu from './img/load-cpu.svg';
import ChartHover from './img/_ChartHover';

# Many Small Clusters

For a course or a workshop, with a cluster and a workspace for each of a hundred or more users, let the machines [share their resources](/configuration/clusters/machines#sharing-cores-memory-and-disk), give the plan small [control plane resources](/configuration/clusters/plans#control-plane-resources), and check these limits of the k8shell cluster first. A scale test with 120 clusters ran into each of them:

<StandardInlineTable data={`
columns:
  - header: Limit
    width: 200px
  - header: What to do
rows:
  - - "NodePort range"
    - "Each cluster takes two ports of \`controlPlane.nodePortRange\`: 120 clusters need 240 ports, for example \`31600-31899\`."
  - - "Pods per node"
    - "Each control plane is a pod on the k8shell cluster's nodes, next to the users' workspaces. The kubelet's default of 110 pods per node may be too few: raise its \`max-pods\` (the node's pod network must have the addresses for it)."
  - - "inotify instances"
    - "Each control plane's containers open inotify instances, all counted for root on their node. With \`fs.inotify.max_user_instances\` at 1,024 (the kernel's default is 128), a node with about 60 control planes can't start more API servers: they fail with \`too many open files\`. Raise it to \`8192\` on the nodes that run control planes."
  - - "Kamaji"
    - "Kamaji's controller needs more memory with every control plane: about 1 GiB for 120. Give it a memory limit of 2 GiB, or it is killed for lack of memory and no control plane is created or changed until it is back."
  - - "Connection tracking"
    - "Workspaces reach their clusters' ingress and nodes over the network between the k8shell cluster and the machines. A router, firewall or NAT gateway on that path tracks each connection: with many workspaces opening connections, its table can fill up and it drops new connections, the clusters' health checks included. Size the table for it, or leave routed traffic between the networks untracked."
  - - "Cluster DNS"
    - "Every new connection from a workspace looks up its cluster's \`<id>-ingress\` Service name in the k8shell cluster's DNS. Give the DNS enough replicas and CPU for many workspaces at once."
`} />

The machines' own limits are in [Many clusters on a machine](/configuration/clusters/machines#many-clusters-on-a-machine).

## A test with 120 clusters

The numbers on this page come from a two-hour test with the limits above raised, as for a course of 120 participants. Each one had a cluster and a workspace, and ran a small web shop in the cluster: five services (ingress, frontend, API gateway, orders, catalog) and NATS. A load generator in each workspace used its shop as people do, mostly product listings and page loads with some sign-ins and orders, through the cluster's ingress: about 5 actions a second on a slow wave, with bursts of 30 a second for 1 to 4 minutes, on average once every 15 minutes.

<StandardInlineTable data={`
columns:
  - header: What
    width: 200px
  - header: Size
rows:
  - - "Clusters"
    - "120, plan of 2 nodes with 2 cores, 2 GiB memory and 10 GiB disk each; add-ons local-path, metrics-server and Traefik"
  - - "Machines"
    - "6 with 32 cores and 64 GiB each, 20 clusters (40 nodes) on each, sharing cores 3×, memory 1.4× and disk 2×. See [Choosing the ratios](/configuration/clusters/machines#choosing-the-ratios)."
  - - "k8shell cluster"
    - "The 120 control planes on two nodes with 32 cores and 64 GiB each, next to the installation's own services"
`} />

### Results

<StandardInlineTable data={`
columns:
  - header: Measure
    width: 230px
  - header: Over the two hours
rows:
  - - "Requests"
    - "8,585,708, about 1,190 a second: 885 to 1,448 in a minute. One shop served 46,000 to 100,000."
  - - "Answered"
    - "99.98 %. Of 1,802 failures, 1,150 were refused sign-ins, 610 were \`502\` from an ingress briefly without a backend, 41 were cut-off responses and 1 was a \`500\`."
  - - "Response time"
    - "7 ms median. 95 % of a shop's requests took 11 to 16 ms in the median shop, at most 64 ms in the slowest shop's worst minute."
  - - "Health"
    - "No cluster, node or control plane was ever not ready."
  - - "Machines"
    - "1.3 to 4.7 of 32 cores busy; 41 to 43 GiB memory in use of about 59 GiB, a little over 1 GiB per node with its share of the shop."
  - - "k8shell nodes"
    - "5.5 to 14.4 of 32 cores busy, 74 to 81 % memory, with the installation's own services. Kamaji's controller used 0.94 to 1.05 GiB."
  - - "Console and API"
    - "Listing all 120 clusters took 280 ms in the median minute, at most 584 ms."
`} />

The charts show each minute of the test; hover over one for its values.

<figure>
  <ChartHover><LoadRequests /></ChartHover>
  <figcaption>Requests a second, all 120 shops together. The peaks are minutes in which many shops had a burst at once: up to 29 of the 120.</figcaption>
</figure>

<figure>
  <ChartHover><LoadLatency /></ChartHover>
  <figcaption>Response time in milliseconds. The median shop stays flat through the bursts; in 88 of the 120 minutes, the slowest shop was one in a burst.</figcaption>
</figure>

<figure>
  <ChartHover><LoadCpu /></ChartHover>
  <figcaption>Cores busy, of 32. The machines stay far below their cores: the shops are light, and the ratios are set by memory. The k8shell node's peaks are its control planes and the installation's own work.</figcaption>
</figure>

### What a cluster costs

From the same test, for this plan:

<StandardInlineTable data={`
columns:
  - header: Where
    width: 200px
  - header: At rest
  - header: Running the shop under load
rows:
  - - "Control plane, in the k8shell cluster"
    - "46m CPU and 411 MiB"
    - "About the same: the shop doesn't use the API server"
  - - "Nodes, on the machine"
    - "0.7 GiB memory per node, 1.5 GiB for the cluster"
    - "About 1.1 GiB per node, 2.1 GiB for the cluster; 0.1 to 0.2 cores"
`} />

So 120 such clusters need about 6 cores and 50 GiB for their control planes in the k8shell cluster, plus 2 GiB for Kamaji, and about 250 GiB of memory on the machines under load. Sending 100 creation requests took 77 s; a cluster is ready about 104 s after it is created, when nothing waits. In a first attempt, before the limits above were raised, half of them took more than 24 minutes.

All `provisioner.clusters` values are listed in the [values reference](/configuration/helm-charts/service-values#provisionerclusters).
