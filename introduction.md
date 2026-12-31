---
sidebar_position: 2
title: Introduction
---

import Link from '@docusaurus/Link';

# Introduction

k8shell is built around one idea: AI agents and developers do their work in Kubernetes, in workspaces next to the services they work on. A workspace is a Linux environment in a pod of its own or inside a running service. It is created on demand from a [blueprint](architecture/overview/blueprint.md) and opened over SSH, in the browser-based Console or through the API.

For an agent, the workspace is a [sandbox](architecture/overview/agent-sandbox.md). Blueprints and policies set which hosts it can reach and what it may do there. A [gateway](architecture/gateway/index.md) outside the workspace adds the credentials to its requests, so the agent can use them but not read them. A person can open the same workspace at any time to check the work or take over. A [k8shell MCP server](/roadmap#ai-agent-support), which will let agents create workspaces themselves, is planned.

For a developer, the workspace has direct access to the databases, backends and internal services an app uses in test or production. It can run [inside a running service](architecture/provisioner/workload-injection.md) and reload the code on every change, or in a [cluster](architecture/clusters/index.md) of the developer's own.

:::info Prefer learning by doing?
Follow the [Quick Start](/installation/quickstart) to get a working installation up in minutes and explore k8shell hands-on.
:::

## How the docs are organized

**Introduction** — covers licensing, support, releases, the roadmap and how k8shell compares to alternatives.

<div className="service-grid">
  <Link className="service-card" to="/licensing">Licensing</Link>
  <Link className="service-card" to="/support">Support</Link>
  <Link className="service-card" to="/releases">Releases</Link>
  <Link className="service-card" to="/roadmap">Roadmap</Link>
  <Link className="service-card" to="/comparison">Comparison</Link>
</div>

**Overview** — explains how k8shell works: the architecture, core services, security model, and workspace lifecycle. Start here to understand the platform before going deeper.

<div className="service-grid">
  <Link className="service-card" to="/architecture/overview">Overview</Link>
  <Link className="service-card" to="/architecture/overview/security">Security</Link>
  <Link className="service-card" to="/architecture/overview/blueprint">Blueprint</Link>
  <Link className="service-card" to="/architecture/overview/workspace">Workspace</Link>
  <Link className="service-card" to="/architecture/overview/user-string">User String</Link>
</div>

**Services** — documentation for each k8shell service and how they interact:

<div className="service-grid">
  <Link className="service-card" to="/architecture/ssh-proxy">SSH Proxy</Link>
  <Link className="service-card" to="/architecture/identity">Identity</Link>
  <Link className="service-card" to="/architecture/authz">Authz</Link>
  <Link className="service-card" to="/architecture/provisioner">Provisioner</Link>
  <Link className="service-card" to="/architecture/workspace">Workspace</Link>
  <Link className="service-card" to="/architecture/api-server">API Server</Link>
  <Link className="service-card" to="/architecture/session">Session</Link>
  <Link className="service-card" to="/architecture/ssh-shield">SSH Shield</Link>
  <Link className="service-card" to="/architecture/worktrace">Worktrace</Link>
</div>

**Installation** — step-by-step guides for deploying k8shell. 

<div className="service-grid">
  <Link className="service-card" to="/installation/">Installation</Link>
  <Link className="service-card" to="/installation/quickstart">Quick Start</Link>
</div>

**Configuration** — Guides for configuring k8shell, its workspaces and clusters, and the Helm chart reference.

<div className="service-grid">
  <Link className="service-card" to="/configuration/basic-configuration">Basic Configuration</Link>
  <Link className="service-card" to="/configuration/workspaces">Workspaces</Link>
  <Link className="service-card" to="/configuration/clusters/">Clusters</Link>
  <Link className="service-card" to="/configuration/helm-charts">Helm Charts</Link>
</div>

**User Guide** — How to work with k8shell workspaces and clusters via the Console and SSH, and how to administer k8shell.

<div className="service-grid">
  <Link className="service-card" to="/user-guide/console-tour">Console</Link>
  <Link className="service-card" to="/user-guide/workspaces/">Workspaces</Link>
  <Link className="service-card" to="/user-guide/workspaces/connecting/">Connecting</Link>
  <Link className="service-card" to="/user-guide/clusters/">Clusters</Link>
  <Link className="service-card" to="/user-guide/administration/overview">Administration</Link>
</div>

**CLI** — the command-line tools: kbox inside a workspace, and the k8shell CLI on your own machine.

<div className="service-grid">
  <Link className="service-card" to="/cli/">Overview</Link>
  <Link className="service-card" to="/cli/kbox-cli/">kbox</Link>
  <Link className="service-card" to="/cli/k8shell-cli/">k8shell CLI</Link>
</div>

**SDKs** — client libraries for programs and AI agents: create workspaces, run commands and move files.

<div className="service-grid">
  <Link className="service-card" to="/sdk/">Overview</Link>
  <Link className="service-card" to="/sdk/python">Python</Link>
  <Link className="service-card" to="/sdk/typescript">TypeScript</Link>
  <Link className="service-card" to="/sdk/go">Go</Link>
</div>


