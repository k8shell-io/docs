---
sidebar_position: 3
title: Agent Sandbox
see_also:
  - label: "Comparison of Agent Sandboxes"
    href: /comparison?tab=agents
  - label: "SDKs"
    href: /sdk/
  - label: "Commands through the API"
    href: /user-guide/workspaces/connecting/api-exec
  - label: "Blueprints (Administration)"
    href: /user-guide/administration/workspaces/blueprints
---

# Agent Sandbox

An AI agent runs commands it wrote itself, often after reading text from the internet. A sandbox limits what such a command can reach, and shows afterwards what it did. In k8shell the sandbox is a [workspace](./workspace.md), the same as a developer's. What the agent may do is decided outside the workspace, by its blueprint and the authorization policies, so the agent can't change it.

![Agent sandbox](diagram:drawings/agent-sandbox.diagram.yaml)

:::NumberedList
* **Limits.** The Provisioner creates the workspace from a [blueprint](./blueprint.md): its image, resources, network and lifetime. The [authorization policies](../authz/domain-workspace.md#workspaceprovision) can refuse it or tighten its settings. The workspace is a pod of its own, or a lightweight VM with [Kata Containers](../workspace/podman-sidecar.md#kata-containers).
* **Automation.** A program that drives the agent creates the workspace and [runs commands](/user-guide/workspaces/connecting/api-exec) in it through the API or an [SDK](/sdk/), with a [personal access token](/user-guide/account/access-tokens) limited to what it needs.
* **Person.** A person opens the same workspace to check the agent's work or take over: its owner over [SSH](/user-guide/workspaces/connecting/), from an IDE or in the Console, and administrators of the owner in the Console.
* **Internet.** The [network policy](../workspace/access.md#internet-access) allows the whole internet, only the listed domains, or nothing.
* **Credentials.** Requests to git servers, registries, the Kubernetes API and, with Cilium, other HTTPS APIs go through the [Gateway](../gateway/), which checks the policy and adds the user's credential. The agent can use the credential but not read it.
* **Recording.** The Session Service keeps [recordings](../session/recording.md) of terminals and commands, over SSH, in the Console and through the API, for replay.
* **Detection.** [Worktrace](../worktrace/) uses Tetragon's eBPF programs to watch the workspace from the kernel for known attacks, such as container escapes, and can stop it.
:::

## Setting up a sandbox

A workspace is not locked down for agents by default. Administrators prepare a blueprint for agents, and policies for what no blueprint may loosen:

<StandardInlineTable data={`
columns:
  - header: Layer
    width: 130px
  - header: By default
  - header: For an agent
  - header: Set in
    width: 170px
rows:
  - - "Isolation"
    - "Container without privileges"
    - "A VM, with a Kata Containers runtime class"
    - "[Blueprint](/architecture/provisioner/blueprint#platform-blueprint-fields)"
  - - "Internet"
    - "Any public address"
    - "Only the listed domains (needs Cilium), or none"
    - "[Blueprint](/architecture/workspace/access#internet-access) or [policy](/architecture/authz/domain-workspace#limit-internet-access)"
  - - "Other workspaces"
    - "Those of the same blueprint"
    - "None, with the class \`isolated\`"
    - "[Blueprint](/architecture/workspace/access#network-policy-classes)"
  - - "Credentials"
    - "Kept out by the Gateway"
    - "Only the repositories, images and URLs the task needs"
    - "[Policy](/architecture/authz/domain-workspace#git)"
  - - "Lifetime"
    - "Never expires"
    - "Expires at a set time and is then deleted"
    - "[Blueprint](/architecture/provisioner/blueprint#schedule)"
  - - "Recording"
    - "Off"
    - "Terminals and commands"
    - "[Roles or policy](/architecture/authz/domain-ssh#sessionrecord)"
  - - "Threat detection"
    - "Off"
    - "All attack categories; needs Worktrace"
    - "[Roles or policy](/architecture/authz/domain-workspace#threatdetect)"
`} />

An agent works with the rights of the workspace's owner. Give it a [local user](/architecture/identity/user-management#kinds-of-users) of its own, with only the roles and credentials it needs. People who supervise the agent then join its workspaces as [administrators of its group](/architecture/authz/domain-workspace#default-policy).

## Limits

- **Use of credentials:** an agent can do with a credential whatever the credential and the policy allow.
- **Credential hosts:** they stay reachable through the Gateway even when internet access is off.
- **Injected workspaces:** they share the pod and the network of their workload, so use a workspace of its own for an agent.
- **Users' own clusters:** workspaces there use the Gateway for git and clusters only, and their network is the owner's.
- **GPUs:** they can't be used with Kata Containers.
