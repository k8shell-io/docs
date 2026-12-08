---
sidebar_position: 2
title: Introduction
---

import Link from '@docusaurus/Link';

# Introduction

k8shell is a platform built around a simple idea: developer workspaces run in Kubernetes. Developers can have direct access to backends, databases, and internal services - the same resources available to apps in test or production. 

For AI agents, k8shell workspaces provide a natural isolation boundary. Agents run with no credentials on disk, no access to the host filesystem, and workspace configuration restricted by OPA policy rules. With the planned [k8shell MCP server](/roadmap#ai-agent-support), AI agents will be able to spawn workspaces on demand and perform their tasks in a fully isolated, auditable environment — with access scoped to exactly what the workspace allows.

A workspace is provisioned on demand and accessible over SSH, a browser-based Console, or API. 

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

**Configuration** — Helm Charts reference and guides for configuring k8shell. 

<div className="service-grid">
  <Link className="service-card" to="/configuration/helm-charts">Helm Charts</Link>
  <Link className="service-card" to="/configuration/basic-configuration">Basic Configuration</Link>
  <Link className="service-card" to="/configuration/basic-configuration/cluster-hosts">Cluster Hosts</Link>
  <Link className="service-card" to="/configuration/basic-configuration/clusters">Clusters</Link>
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


