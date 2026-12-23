---
slug: /
sidebar_position: 1
title: Welcome
hide_title: true
---

<script type="application/ld+json">{JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "k8shell",
      "url": "https://k8shell.io",
      "description": "Kubernetes-native platform for AI agent sandboxes and Kubernetes app development: workspaces over SSH, browser-based Console, or API. Supports blueprint-driven provisioning, pluggable identity providers, session auditing, and multi-tenancy.",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "Linux",
      "softwareVersion": "26.11.3",
      "license": "https://docs.k8shell.io/licensing",
      "sameAs": [
        "https://github.com/k8shell-io",
        "https://discord.com/invite/gjpZumkNgZ"
      ]
    },
    {
      "@type": "Organization",
      "name": "k8shell",
      "url": "https://k8shell.io",
      "logo": "https://k8shell.io/img/k8shell-logo-full.svg",
      "sameAs": [
        "https://github.com/k8shell-io",
        "https://www.linkedin.com/company/k8shell"
      ]
    }
  ]
})}</script>

# Welcome

k8shell is a Kubernetes-native platform for two jobs:

* **Sandboxes for AI agents:** isolated, policy-governed and audited workspaces.
* **Kubernetes app development:** workspaces next to your services, with hot reload.

Agents get a workspace with only the access they need, on your own infrastructure. Developers get one injected next to the microservices they change, or a cluster of their own. Both are reached over SSH, through a browser-based Console, or via API.

See how k8shell compares with [agent sandbox platforms](comparison.md#agents) and with [developer environments](comparison.md#environments).

## 10,000 foot view

* **Workspaces on demand:** Standalone, or injected next to a running service with hot reload.
* **Clusters on demand:** Your own Kubernetes clusters with add-ons, from the Console or kbox.
* **Security:** OPA, TLS, GitHub/Google/password sign-in, eBPF session auditing, zero-trust ready.
* **Access via SSH:** Plain SSH from any IDE, CLI or terminal; no custom protocols or plugins.
* **Browser-based Console:** Web terminal, file transfer, workspace apps and administration.
* **Blueprint-driven provisioning:** Images, resources, GPUs, volumes, networks, schedules.
* **Integration with Kubernetes:** Credential helpers, affinity and resource isolation.
* **Persistence and storage:** Ephemeral or long-lived workspaces on PVCs or object storage.
* **Any language or tool:** Go, Python, Java, Node.js, Rust… anything in a container.
* **Observability:**  Logs, metrics, traces (OpenTelemetry).
* **Scaling & multi-tenancy:** Organizations with their own namespace, quotas and node pools.
* **GPU workspaces:** Whole GPUs or slices, with GPU usage per workspace and per node.
* **Runs anywhere:** amd64 and arm64; full, namespaced-only or namespace-admin installs.
* **Extensible architecture:** REST API (OpenAPI) and personal access tokens for CI/CD.

All of this packaged as a Kubernetes-native platform.

Install it on your cluster with the [Quick Start](installation/quickstart.md), and you’re ready to go.
