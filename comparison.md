---
sidebar_position: 6
title: Comparison
toc_max_heading_level: 3
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { useEffect, useState } from 'react';
import { useHistory } from '@docusaurus/router';

export function TabFromHash() {
  const history = useHistory();
  useEffect(() => {
    const open = () => {
      const m = window.location.hash.match(/^#(agents|environments)(-|$)/);
      if (!m) return;
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') !== m[1]) {
        params.set('tab', m[1]);
        history.replace({ search: params.toString(), hash: window.location.hash });
      }
      setTimeout(() => {
        const id = window.location.hash.slice(1);
        if (id === m[1]) {
          const tabs = document.querySelector('.comparison-page [role=tablist]');
          if (tabs) window.scrollTo({ top: tabs.getBoundingClientRect().top + window.scrollY - 80 });
        } else {
          document.getElementById(id)?.scrollIntoView();
        }
      }, 50);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [history]);
  return null;
}

export const quadrantViews = [
  {
    key: 'governance',
    label: 'Hosting and governance',
    x: { title: 'Where it runs', ticks: ['Hosted only', 'Your cloud, vendor-run', 'Runners in your cluster', 'Fully self-hosted'] },
    y: { title: 'Governance', ticks: ['0', '1', '2', '3', '4', '5'] },
    quads: ['HOSTED, GOVERNED', 'SELF-HOSTED, GOVERNED', 'HOSTED SANDBOXES', 'SELF-HOSTED BUILDING BLOCKS'],
    rows: 'Runs in your own Kubernetes cluster and Hosted service; governance counts five rows: Policy on what may be requested (roles beyond API keys, and a policy or templates), Audit log, Session recording and replay, Runtime threat detection.',
    yHead: 'Governance (of 5)',
    pts: [
      { n: 'k8shell', x: 3, y: 5, xv: 'Yes, no hosted service', yv: 'Roles, OPA policy, audit log, recording, threat detection' },
      { n: 'E2B', x: 1, y: 0, xv: 'No; your cloud on Enterprise, run by E2B', yv: 'Project API keys; lifecycle events only' },
      { n: 'Daytona', x: 2, y: 2, xv: 'Runners only', yv: 'Custom roles, audit log' },
      { n: 'Modal', x: 0, y: 2, xv: 'No, hosted', yv: 'RBAC, audit log without commands' },
      { n: 'Agent Sandbox', x: 3, y: 3, xv: 'Yes', yv: 'RBAC, templates, Kubernetes audit' },
      { n: 'Coder', x: 3, y: 3, xv: 'Yes', yv: 'RBAC, templates, audit log' },
    ],
  },
  {
    key: 'inference',
    label: 'Local inference',
    x: { title: 'Where the GPU runs', ticks: ['No GPUs', "Vendor's cloud", 'Your infrastructure'] },
    y: { title: 'GPU features', ticks: ['0', '1', '2', '3'] },
    quads: ['GPUS AS A SERVICE', 'LOCAL INFERENCE', 'LITTLE OR NO GPU', 'GPUS IN YOUR INFRASTRUCTURE'],
    rows: 'GPUs and Where models run; GPU features counts GPUs, Shared GPUs and GPU usage per sandbox.',
    yHead: 'GPU features (of 3)',
    pts: [
      { n: 'k8shell', x: 2, y: 3, xv: 'Your cluster', yv: 'GPUs, slices, usage per sandbox' },
      { n: 'E2B', x: 0, y: 0, xv: 'No GPUs', yv: 'None' },
      { n: 'Daytona', x: 1, y: 1, xv: "Daytona's cloud", yv: 'Up to 8 GPUs' },
      { n: 'Modal', x: 1, y: 1, xv: "Modal's cloud", yv: 'Up to 8 GPUs' },
      { n: 'Agent Sandbox', x: 2, y: 1, xv: 'Your cluster', yv: 'Through the pod spec' },
      { n: 'Coder', x: 2, y: 1, xv: 'Your own network', yv: 'Per template' },
    ],
  },
  {
    key: 'network',
    label: 'Network and secrets',
    x: { title: 'Egress control', ticks: ['Internet always on', 'Internet can be off', 'Off, or domain allowlist'] },
    y: { title: 'Secrets kept out', ticks: ['None', 'Some', 'Added by a proxy'] },
    quads: ['SECRETS OUT, NETWORK OPEN', 'LOCKED DOWN', 'OPEN', 'NETWORK CONTROLLED'],
    rows: 'Internet egress can be turned off and Domain allowlist; Secrets kept out of the sandbox.',
    yHead: 'Secrets kept out',
    pts: [
      { n: 'k8shell', x: 2, y: 2, xv: 'Yes; domain allowlist with Cilium', yv: 'Yes, by the gateway' },
      { n: 'E2B', x: 2, y: 2, xv: 'Yes; domain allowlist', yv: 'Yes, by proxy' },
      { n: 'Daytona', x: 2, y: 2, xv: 'Yes; domain allowlist', yv: 'Yes, HTTPS headers' },
      { n: 'Modal', x: 2, y: 2, xv: 'Yes; domain allowlist', yv: 'Yes, HTTPS headers' },
      { n: 'Agent Sandbox', x: 1, y: 0, xv: 'Yes, by policy; domains with your own Cilium policy', yv: 'No' },
      { n: 'Coder', x: 2, y: 1, xv: 'Yes; domain allowlist', yv: 'LLM keys' },
    ],
  },
  {
    key: 'speed',
    label: 'Speed and automation',
    x: { title: 'Start and snapshots', ticks: ['Neither', 'One of the two', 'Fast start and snapshots'] },
    y: { title: 'Automation', ticks: ['0', '1', '2', '3', '4', '5'] },
    quads: ['SCRIPTABLE', 'FAST AND SCRIPTABLE', 'INTERACTIVE FIRST', 'FAST, FEWER TOOLS'],
    rows: 'Start time (under a second, warm pools or prebuilt workspaces) and Snapshots and pause (on GKE only counts as no); automation counts API, SDKs, CLI, Run a command through the API, and an MCP server at any stage.',
    yHead: 'Automation (of 5)',
    pts: [
      { n: 'k8shell', x: 0, y: 4, xv: 'Seconds; no snapshots', yv: 'REST, SDKs, CLI, command API' },
      { n: 'E2B', x: 1, y: 4, xv: 'From a snapshot; snapshots', yv: 'REST, SDKs, CLI, command API' },
      { n: 'Daytona', x: 2, y: 5, xv: 'Under 90 ms; snapshots', yv: 'REST, SDKs, CLI, command API, MCP' },
      { n: 'Modal', x: 2, y: 5, xv: 'Under 1 s; snapshots', yv: 'API and SDKs, CLI, command API, MCP alpha' },
      { n: 'Agent Sandbox', x: 1, y: 3, xv: 'Warm pools; snapshots on GKE only', yv: 'Kubernetes API, SDKs, command API' },
      { n: 'Coder', x: 1, y: 3, xv: 'Prebuilt workspaces', yv: 'REST, CLI, MCP experimental' },
    ],
  },
  {
    key: 'isolation',
    label: 'Isolation and people',
    x: { title: 'Isolation boundary', ticks: ['Container', 'Container or VM', 'gVisor or VM'] },
    y: { title: 'Ways a person joins', ticks: ['0', '1', '2', '3'] },
    quads: ['SHARED WITH PEOPLE', 'ISOLATED AND SHARED', 'BASIC', 'ISOLATED, FOR MACHINES'],
    rows: 'Isolation boundary; A person joins the sandbox, counting SSH, IDEs and the browser, or a terminal through a CLI.',
    yHead: 'Ways to join (of 3)',
    pts: [
      { n: 'k8shell', x: 1, y: 3, xv: 'Container, or Kata VM', yv: 'SSH, IDEs, browser' },
      { n: 'E2B', x: 2, y: 1, xv: 'Firecracker microVM', yv: 'CLI terminal' },
      { n: 'Daytona', x: 1, y: 3, xv: 'Container or VM', yv: 'SSH, IDEs, browser' },
      { n: 'Modal', x: 2, y: 1, xv: 'gVisor or microVM', yv: 'CLI shell' },
      { n: 'Agent Sandbox', x: 2, y: 1, xv: 'gVisor or Kata', yv: 'kubectl' },
      { n: 'Coder', x: 1, y: 3, xv: 'Per template', yv: 'SSH, IDEs, browser' },
    ],
  },
];

export function SandboxQuadrant() {
  const [vi, setVi] = useState(0);
  const v = quadrantViews[vi];
  const W = 760, H = 430, L = 70, R = 30, T = 20, B = 70;
  const pw = W - L - R, ph = H - T - B;
  const nx = v.x.ticks.length, ny = v.y.ticks.length;
  const X = i => L + ((i + 0.5) / nx) * pw;
  const Y = i => T + ph - ((i + 0.5) / (ny + 0.6)) * ph;
  const mid = n => Math.floor((n - 1) / 2) + 0.5;
  const groups = [];
  v.pts.forEach(p => {
    const g = groups.find(g => g.x === p.x && g.y === p.y);
    if (g) g.pts.push(p); else groups.push({ x: p.x, y: p.y, pts: [p] });
  });
  const mono = 'var(--ifm-font-family-monospace)';
  const q = { fill: 'var(--k8d-sub)', fontSize: 10, fontFamily: mono, letterSpacing: '0.06em' };
  const axisText = { fill: 'var(--k8d-text)', fontSize: 11, fontFamily: mono };
  const head = { fill: 'var(--k8d-head)', fontSize: 12, fontFamily: mono, fontWeight: 700 };
  const ylabels = v.y.ticks.every((t, i) => t === String(i));
  return (
    <div className="sandbox-quadrant">
      <div className="sq-chips" role="group" aria-label="Chart view">
        {quadrantViews.map((w, i) => (
          <button key={w.key} type="button" className={'sq-chip' + (i === vi ? ' sq-chip--active' : '')}
            aria-pressed={i === vi} onClick={() => setVi(i)}>{w.label}</button>
        ))}
      </div>
      <div className="k8d-figure">
        <svg className="k8d" viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`Agent sandbox platforms: ${v.label}`}>
          <title>{`Agent sandbox platforms: ${v.x.title} and ${v.y.title}`}</title>
          <rect x={L} y={T} width={pw} height={ph} fill="none" stroke="var(--k8d-rule)" />
          <line x1={X(mid(nx))} y1={T} x2={X(mid(nx))} y2={T + ph} stroke="var(--k8d-group)" strokeDasharray="4 4" />
          <line x1={L} y1={Y(mid(ny))} x2={L + pw} y2={Y(mid(ny))} stroke="var(--k8d-group)" strokeDasharray="4 4" />
          <text x={L + 10} y={T + 18} style={q}>{v.quads[0]}</text>
          <text x={L + pw - 10} y={T + 18} textAnchor="end" style={q}>{v.quads[1]}</text>
          <text x={L + 10} y={T + ph - 10} style={q}>{v.quads[2]}</text>
          <text x={L + pw - 10} y={T + ph - 10} textAnchor="end" style={q}>{v.quads[3]}</text>
          {v.x.ticks.map((t, i) => <text key={t} x={X(i)} y={T + ph + 20} textAnchor="middle" style={axisText}>{t}</text>)}
          {ylabels
            ? v.y.ticks.map((t, i) => <text key={t} x={L - 10} y={Y(i) + 4} textAnchor="end" style={axisText}>{t}</text>)
            : v.y.ticks.map((t, i) => <text key={t} transform={`translate(${L - 10} ${Y(i)}) rotate(-90)`} textAnchor="middle" style={axisText}>{t}</text>)}
          <text x={L + pw / 2} y={H - 14} textAnchor="middle" style={head}>{v.x.title + ' →'}</text>
          <text transform={`translate(${ylabels ? 22 : 18} ${T + ph / 2}) rotate(-90)`} textAnchor="middle" style={head}>{v.yHead + ' →'}</text>
          {groups.map(g => {
            const cx = X(g.x), cy = Y(g.y);
            const left = g.x === nx - 1;
            const own = g.pts.some(p => p.n === 'k8shell');
            return (
              <g key={g.pts.map(p => p.n).join()}>
                <title>{g.pts.map(p => `${p.n}: ${p.xv}. ${p.yv}.`).join('\n')}</title>
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                <circle cx={cx} cy={cy} r={6} fill={own ? 'var(--k8d-core)' : 'var(--k8d-box)'} stroke="var(--k8d-core)" strokeWidth={2} />
                {g.pts.map((p, i) => (
                  <text key={p.n} x={left ? cx - 14 : cx + 14} y={cy + 4 + (i - (g.pts.length - 1) / 2) * 15}
                    textAnchor={left ? 'end' : 'start'}
                    style={{ fill: 'var(--k8d-text)', fontSize: 12, fontFamily: mono, fontWeight: p.n === 'k8shell' ? 700 : 400 }}>{p.n}</text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="sq-rows">From the feature tables: {v.rows}</p>
      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <colgroup><col style={{ width: '150px' }} /><col /><col /></colgroup>
          <thead><tr><th>Product</th><th>{v.x.title}</th><th>{v.yHead}</th></tr></thead>
          <tbody>
            {v.pts.map(p => (
              <tr key={p.n}>
                <td>{p.n}</td>
                <td>{p.xv}</td>
                <td>{ylabels ? `${p.y}: ${p.yv}` : p.yv}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

# Comparison with other solutions

k8shell sits between two kinds of product, compared in the two tabs below:

- **Agent sandboxes:** isolated machines for AI agents, such as E2B or Modal.
- **Developer environments:** workspaces for people, such as Codespaces or Coder.

A few products appear in both. Coder and Ona started as developer environments and now build most
of their new features for agents. k8shell serves both with one model: a workspace is a workspace,
whether a developer or an agent uses it, under the same policies, audit and network rules.

## How we compare

- Every cell comes from the product's own public documentation; each tab lists the sources.
- Rows where other products are ahead of k8shell stay in the tables.
- A dash (–) means we found nothing about it in the product's documentation.

Products in this space change every month. This page was last reviewed on **22 December 2026**,
its rows on egress and secrets on **31 December 2026**.
If something is out of date, please tell us through [support](/support).

<TabFromHash />

<style>{`
  .comparison-page .comparison-table { font-size: 0.85rem; table-layout: fixed; }
  .comparison-page .comparison-table th,
  .comparison-page .comparison-table td { padding-left: 0.5rem; padding-right: 0.5rem; }
  .comparison-page .comparison-table th { font-size: 0.72rem; letter-spacing: 0.03em; }
  .comparison-page h2#agents, .comparison-page h2#environments { display: none; }
  .sq-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0.5rem 0 0.25rem; }
  .sq-chip { font: inherit; font-size: 0.85rem; padding: 0.25rem 0.85rem; border-radius: 999px; cursor: pointer;
    border: 1px solid var(--ifm-color-emphasis-300); background: transparent; color: var(--ifm-font-color-base); }
  .sq-chip:hover { border-color: var(--ifm-color-primary); }
  .sq-chip--active, .sq-chip--active:hover { background: var(--ifm-color-primary); border-color: var(--ifm-color-primary); color: var(--ifm-color-white); }
  .cmp-notes { font-size: 0.8rem; line-height: 1.45; color: var(--ifm-color-emphasis-700); }
  .cmp-notes p { margin: 0 0 0.3rem; }
  .cmp-notes { margin-bottom: 2rem; }
  .sq-rows { font-size: 0.85rem; color: var(--ifm-color-emphasis-700); }
`}</style>

<div className="comparison-page">

<Tabs queryString="tab">
<TabItem value="agents" label="Agent Sandboxing" default>

## Agent Sandboxing {#agents}

An AI coding agent runs commands it wrote itself, often based on text it read on the internet. A
prompt injection in a README or an issue is enough to make it run something nobody asked for. A
sandbox for agents limits what such a command can do:

- **Isolation:** the agent's code can't reach the host or other tenants.
- **Network control:** it reaches only what the task needs.
- **No secrets to steal:** credentials stay outside the sandbox.
- **Policy:** administrators decide what an agent may request.
- **Audit:** every command can be traced and replayed.
- **Human in the loop:** a person can join, watch and take over.
- **Automation:** an API creates, uses and removes sandboxes.

This tab compares k8shell with the platforms built for this job.

### k8shell for agents {#agents-k8shell}

In k8shell an agent's sandbox is a workspace, the same as a developer's: it runs in your own
Kubernetes cluster, next to the services the agent works on, and follows the same rules.
[Agent Sandbox](/architecture/overview/agent-sandbox) shows how the parts work together.

What k8shell provides:

- **Self-hosted:** the whole platform runs in your own Kubernetes cluster.
- **Policy:** an [OPA policy](/architecture/authz/) decides every action.
- **Audit:** [sessions are recorded](/architecture/session/recording) and can be replayed.
- **Threat detection:** [Worktrace](/architecture/worktrace/) watches workspaces in the kernel.
- **Network:** [internet access](/architecture/workspace/access#internet-access) can be on, off or limited to listed domains.
- **Credentials:** a [gateway](/architecture/gateway/) adds them to requests outside the workspace.
- **Automation:** the API [runs commands](/user-guide/workspaces/connecting/api-exec) and returns their output and exit code.
- **Human in the loop:** plain SSH or the Console to watch the agent or take over.
- **Placement:** in a running workload, or in a [cluster of its own](/architecture/clusters/).
- **Start time:** workspaces start in seconds, without warm pools or snapshots.
- **Isolation:** containers by default; VM for Kata Containers.

### Sandbox platforms {#agents-platforms}

**E2B** is a hosted service that runs each sandbox as a Firecracker microVM. Egress can be limited
by domain or CIDR, and its egress proxy can add secrets to outgoing requests. The runtime is open
source (Apache-2.0); the self-hosted package runs on a single machine, and installations in your own
cloud account are on the Enterprise plan, operated by E2B. Sandboxes have no GPUs.

**Daytona** moved from developer environments to agent sandboxes in 2025, and its code has been
closed since June 2026. Sandboxes are containers or VMs, reached over SSH, a web terminal, VNC or an
IDE. Its runners can run in your Kubernetes cluster; the control plane stays with Daytona.

**Modal Sandboxes** are part of Modal's serverless platform and run only in Modal's cloud. A
sandbox runs in gVisor or a microVM, with optional GPUs, snapshots and outbound rules. Modal's audit
log doesn't cover the commands run in a sandbox.

**Agent Sandbox** ([kubernetes-sigs/agent-sandbox](https://github.com/kubernetes-sigs/agent-sandbox))
is an open-source Kubernetes project: a `Sandbox` resource, a controller, warm pools and SDKs,
with gVisor or Kata for isolation. It is a building block rather than a platform: access is
controlled by Kubernetes RBAC alone, and identity, audit and access for people are left to you.

**Coder** is a self-hosted developer platform that now also runs agents. Coder Agents runs the
agent's loop on the Coder server and its tools in a workspace; AI Gateway holds the LLM keys and logs
prompts and tool calls; an agent firewall, now being replaced, limits the domains an agent may reach.
AI Gateway and the agent firewall need paid tiers.

#### Other sandbox platforms

**Vercel Sandbox** and **Cloudflare Sandbox** are hosted microVM sandboxes whose egress proxies can
add credentials to requests. **Northflank** and **Runloop** offer sandboxes in your own cloud account,
and **AWS Lambda MicroVMs** offers microVMs in AWS. **OpenKruise Agents** is another
Kubernetes-native project, with egress rules and credential injection.

#### Sandboxes in agent tools

Claude Code and the Codex CLI can sandbox their own commands on the developer's machine, and
Docker Sandboxes runs an agent in a local microVM. They protect a laptop from its agent; they
can also run inside a k8shell workspace, which adds the cluster's isolation, policy and audit.

#### Managed coding agents

GitHub Copilot's cloud agent, Codex cloud, Claude Code on the web and Devin bring their own
sandbox. Several of them can now run on your own machines while their control plane stays with
the vendor, which leaves isolation and network control to you. A k8shell workspace can be that
machine.

### Positioning {#agents-positioning}

Four views place the products on two axes each, scored from the rows of the
[feature tables](#agents-features); choose a view above the chart. Products with the same score
share a point, and hovering a point shows its details.

<SandboxQuadrant />

### Sandbox features {#agents-features}

#### Isolation and network

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: E2B
  - header: Daytona
  - header: Modal
  - header: Agent Sandbox
  - header: Coder
rows:
  - - "Runs in your own Kubernetes cluster"
    - "Yes"
    - "No ¹"
    - "Runners only ²"
    - "No"
    - "Yes"
    - "Yes"
  - - "Hosted service"
    - "No"
    - "Yes"
    - "Yes"
    - "Yes"
    - "No"
    - "No"
  - - "Isolation boundary"
    - "Container, or Kata VM"
    - "Firecracker microVM"
    - "Container or VM"
    - "gVisor or microVM"
    - "gVisor or Kata"
    - "Per template ³"
  - - "Internet egress can be turned off"
    - "Yes ¹³"
    - "Yes"
    - "Yes"
    - "Yes"
    - "Yes, by policy"
    - "Yes ⁴"
  - - "Domain allowlist"
    - "Yes, with Cilium ¹³"
    - "Yes"
    - "Yes"
    - "Yes"
    - "Your own Cilium policy ¹⁴"
    - "Yes ⁴"
  - - "Reaching private services"
    - "CIDR and pod rules"
    - "SOCKS5 proxy"
    - "VPN client"
    - "Static egress IPs"
    - "Per template"
    - "Your own network"
  - - "Injection into a running workload"
    - "Yes"
    - "No"
    - "No"
    - "No"
    - "No"
    - "No"
`} />

#### Secrets, policy and audit

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: E2B
  - header: Daytona
  - header: Modal
  - header: Agent Sandbox
  - header: Coder
rows:
  - - "Secrets kept out of the sandbox"
    - "Yes, by gateway ⁵"
    - "Yes, by proxy"
    - "Yes, HTTPS headers"
    - "Yes, HTTPS headers"
    - "No"
    - "LLM keys ⁶"
  - - "Policy on what may be requested"
    - "OPA, every action"
    - "Project API keys"
    - "Custom roles"
    - "RBAC"
    - "RBAC, templates"
    - "RBAC, templates"
  - - "Audit log"
    - "Yes"
    - "Events, 7 days"
    - "Yes"
    - "Yes, without commands ⁷"
    - "Kubernetes audit only"
    - "Yes"
  - - "Session recording and replay"
    - "Yes"
    - "No"
    - "No"
    - "No"
    - "No"
    - "No ⁶"
  - - "Runtime threat detection"
    - "Yes, optional"
    - "–"
    - "–"
    - "–"
    - "Planned"
    - "–"
`} />

#### Access and automation

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: E2B
  - header: Daytona
  - header: Modal
  - header: Agent Sandbox
  - header: Coder
rows:
  - - "A person joins the sandbox"
    - "SSH, IDEs, browser"
    - "CLI terminal"
    - "SSH, IDEs, browser"
    - "CLI shell"
    - "kubectl"
    - "SSH, IDEs, browser"
  - - "API"
    - "REST"
    - "REST"
    - "REST"
    - "Through the SDKs"
    - "Kubernetes API"
    - "REST"
  - - "SDKs"
    - "Go, Python, TypeScript"
    - "Python, TypeScript"
    - "5 languages ¹²"
    - "Go, Python, TypeScript"
    - "Go, Python, TypeScript"
    - "–"
  - - "CLI"
    - "Yes"
    - "Yes"
    - "Yes"
    - "Yes"
    - "No"
    - "Yes"
  - - "Run a command through the API"
    - "Yes"
    - "Yes"
    - "Yes"
    - "Yes"
    - "Yes"
    - "–"
  - - "MCP server"
    - "Planned"
    - "No ⁹"
    - "Yes"
    - "Alpha"
    - "Planned"
    - "Yes ¹⁰"
  - - "Start time"
    - "Seconds"
    - "From a snapshot"
    - "Under 90 ms ⁸"
    - "Under 1 s ⁸"
    - "Warm pools"
    - "Prebuilt workspaces"
  - - "Snapshots and pause"
    - "No; disk persists"
    - "Yes, with memory"
    - "Yes; VM memory"
    - "Yes ¹¹"
    - "On GKE only"
    - "–"
`} />

#### Local inference {#agents-inference}

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: E2B
  - header: Daytona
  - header: Modal
  - header: Agent Sandbox
  - header: Coder
rows:
  - - "GPUs"
    - "Whole or sliced"
    - "No"
    - "Up to 8"
    - "Up to 8"
    - "Through the pod spec"
    - "Per template"
  - - "Where models run"
    - "Your cluster"
    - "No GPUs"
    - "Daytona's cloud"
    - "Modal's cloud"
    - "Your cluster"
    - "Your own network"
  - - "Shared GPUs"
    - "Yes, slices"
    - "No"
    - "–"
    - "–"
    - "–"
    - "–"
  - - "GPU usage per sandbox"
    - "Yes"
    - "No"
    - "–"
    - "–"
    - "–"
    - "–"
  - - "GPUs with VM isolation"
    - "No, not with Kata"
    - "No"
    - "No, containers"
    - "No, gVisor"
    - "gVisor on GKE"
    - "Per template"
`} />

#### Platform {#agents-platform}

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: E2B
  - header: Daytona
  - header: Modal
  - header: Agent Sandbox
  - header: Coder
rows:
  - - "License"
    - "Commercial, free tier"
    - "Apache-2.0"
    - "Proprietary"
    - "Proprietary"
    - "Apache-2.0"
    - "AGPL-3.0, Premium"
`} />

---

<div className="cmp-notes">

¹ E2B runs in your AWS, GCP or Azure account on its Enterprise plan, operated by E2B. Its
self-hosted package runs on a single machine.

² Daytona's runners run in your Kubernetes cluster through its Helm charts; the control plane,
dashboard and database stay with Daytona.

³ The template decides where a workspace runs. Coder's sandboxed agents with gVisor or Kata are in
early access.

⁴ Coder's agent firewall, on the Premium and AI tiers, is being replaced by sandboxed agents.

⁵ The gateway covers git, container registries and the Kubernetes API, and with Cilium any HTTPS API
(bearer token, basic authentication or a custom header). Workspaces in users' own clusters have no
gateway and use credential helpers, whose credentials the workspace's processes can see.

⁶ Coder's AI Gateway keeps the LLM keys and records prompts and tool calls, not terminal sessions.

⁷ Modal's audit log covers workspace actions; commands run in a sandbox are not audited.

⁸ The vendor's own figure.

⁹ E2B archived its MCP server for sandboxes in April 2026; its MCP gateway runs other MCP servers inside a sandbox.

¹⁰ Coder marks its MCP server as experimental.

¹¹ Modal's memory snapshots are in alpha.

¹² Daytona has SDKs for Go, Java, Python, Ruby and TypeScript.

¹³ For workspaces with a pod of their own; an injected workspace uses the network of its workload.
Without Cilium, internet access can be turned off, but DNS queries still leave the cluster.

¹⁴ Agent Sandbox applies Kubernetes network policies, which can't match domains; its documentation
shows an example with a separate Cilium policy.

– Not found in the product's documentation.

</div>

#### Sources {#agents-sources}

- **E2B:** [documentation](https://docs.e2b.dev), [runtime](https://github.com/e2b-dev/runtime), [pricing](https://e2b.dev/pricing), [GPUs](https://docs.e2b.dev/faq/gpu-support)
- **Daytona:** [documentation](https://www.daytona.io/docs), [repository](https://github.com/daytonaio/daytona), [pricing](https://www.daytona.io/pricing), [GPU sandboxes](https://www.daytona.io/docs/en/gpu-sandboxes)
- **Modal:** [sandboxes](https://modal.com/docs/guide/sandbox), [security and isolation](https://modal.com/docs/guide/sandbox-security-and-isolation), [audit logs](https://modal.com/docs/guide/audit-logs), [GPUs](https://modal.com/docs/guide/gpu)
- **Agent Sandbox:** [repository](https://github.com/kubernetes-sigs/agent-sandbox), [threat model](https://github.com/kubernetes-sigs/agent-sandbox/blob/main/docs/security/threat_model.md), [Cilium egress example](https://agent-sandbox.sigs.k8s.io/docs/use-cases/examples/demo-cilium-egress/)
- **Coder:** [AI features](https://coder.com/docs/ai-coder), [pricing](https://coder.com/pricing)

</TabItem>
<TabItem value="environments" label="Developer Environments">

## Developer Environments {#environments}

Cloud development environments (CDEs) give developers a ready workspace on a server instead of a
laptop. They differ in where that server runs, how developers reach it, and how much control the
platform team keeps. This tab compares k8shell with the CDEs teams most often look at.

### k8shell for developers {#environments-k8shell}

k8shell is built on Kubernetes rather than for it: a workspace is a pod in your cluster, in its
organization's namespace.

What k8shell provides:

- **Injection:** [develop a service in place](/architecture/provisioner/workload-injection), inside its running pod.
- **Access:** plain SSH from any IDE or terminal, or the Console in a browser.
- **Policy:** an [OPA policy](/architecture/authz/) decides every action.
- **Audit:** sessions are [recorded and replayed](/architecture/session/recording).
- **Credentials:** added by a [gateway](/architecture/gateway/), kept out of the workspace.
- **Clusters:** developers get Kubernetes [clusters of their own](/architecture/clusters/) on demand.

Good to know:

- **DevContainers:** not supported yet; they are on the [roadmap](/roadmap).
- **Prebuilds:** no prebuilt workspaces or warm pools.
- **Sign-in:** GitHub, Google and local users; no generic OIDC or SAML provider yet.
- **Hosting:** self-hosted only; there is no hosted service.

### Developer platforms {#environments-platforms}

**GitHub Codespaces** is GitHub's hosted CDE, configured with dev containers and opened in VS Code
or JetBrains IDEs. It runs only in GitHub's cloud. GitHub's coding agent runs in GitHub Actions,
not in Codespaces.

**Ona**, formerly Gitpod, now centers on agents. Since its hosted service closed in October 2026,
it is offered as an Enterprise product: Ona runs the control plane, and environments run as VMs in
your AWS or GCP account. OpenAI announced in June 2026 that it is acquiring Ona.

**Coder** is a self-hosted platform that provisions workspaces from Terraform templates, on
Kubernetes, VMs or anything else Terraform can create. Kubernetes is one of many backends. Coder
now invests mostly in agents; see the [Agent Sandboxing](/comparison?tab=agents) tab.

**ContainerSSH** is an open-source SSH server that starts a container for each connection, on
Docker, Podman or Kubernetes. It is an SSH gateway rather than a workspace platform; it can
record whole sessions for replay.

**DevPod**, an open-source client for dev containers on any backend, is no longer maintained by its
authors; its last release was in 2025.

### Environment features {#environments-features}

#### Platform {#environments-platform}

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: Codespaces
  - header: Ona
  - header: Coder
  - header: ContainerSSH
rows:
  - - "Where it runs"
    - "Your cluster"
    - "GitHub's cloud"
    - "Your AWS or GCP ¹"
    - "Your infrastructure"
    - "Your infrastructure"
  - - "Role of Kubernetes"
    - "Workspaces are pods"
    - "Not used"
    - "Not used, VMs"
    - "One backend of many"
    - "One backend of many"
  - - "Injection into a running workload"
    - "Yes"
    - "No"
    - "No"
    - "No ²"
    - "Exec into an existing pod ³"
  - - "GPUs"
    - "Yes"
    - "No, retired in 2025"
    - "Yes, on AWS"
    - "Per template"
    - "Through the pod spec"
  - - "License"
    - "Commercial, free tier"
    - "Proprietary"
    - "Proprietary"
    - "AGPL-3.0, Premium"
    - "Apache-2.0"
`} />

#### Access

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: Codespaces
  - header: Ona
  - header: Coder
  - header: ContainerSSH
rows:
  - - "SSH"
    - "Plain ssh"
    - "Through the GitHub CLI ⁴"
    - "Through the Ona CLI"
    - "Through the Coder CLI"
    - "Plain ssh"
  - - "Desktop IDEs"
    - "Any IDE over SSH"
    - "VS Code, JetBrains"
    - "VS Code, JetBrains"
    - "VS Code, JetBrains"
    - "Any IDE over SSH"
  - - "In the browser"
    - "VS Code, web terminal ⁶"
    - "VS Code"
    - "VS Code"
    - "VS Code, web terminal"
    - "No"
  - - "DevContainers"
    - "Planned"
    - "Yes"
    - "Yes"
    - "Yes"
    - "No"
  - - "Prebuilt workspaces"
    - "No"
    - "Yes"
    - "Yes"
    - "Yes, Premium"
    - "No"
  - - "Sign-in"
    - "GitHub, Google, local ⁵"
    - "GitHub; SAML with Enterprise"
    - "OIDC, Enterprise"
    - "OIDC, GitHub"
    - "OAuth2, OIDC, webhook"
`} />

#### Security and governance

<StandardInlineTable data={`
columns:
  - header: Feature
    width: 150px
  - header: k8shell
  - header: Codespaces
  - header: Ona
  - header: Coder
  - header: ContainerSSH
rows:
  - - "Policy"
    - "OPA, every action"
    - "Organization policies"
    - "Organization policies"
    - "Templates, RBAC"
    - "Configuration webhook"
  - - "Credentials"
    - "Brokered"
    - "Repo token; env secrets"
    - "Env or file secrets"
    - "Brokered"
    - "No broker"
  - - "Audit log"
    - "Yes"
    - "Yes"
    - "Yes, Enterprise"
    - "Yes, Premium"
    - "Yes"
  - - "Session recording and replay"
    - "Yes"
    - "No"
    - "No"
    - "No"
    - "Yes"
  - - "Runtime threat detection"
    - "Yes, optional"
    - "–"
    - "–"
    - "–"
    - "–"
`} />

---

<div className="cmp-notes">

¹ Ona runs the control plane; the runners and environments run in your cloud account.

² Coder's external workspaces, in early access, connect existing machines, not running pods.

³ Since version 0.6, ContainerSSH can exec into an existing pod. It doesn't manage the pod, and its
documentation warns that it can't guarantee isolation between users there.

⁴ Codespaces needs an SSH server in the dev container.

⁵ Other providers can be added through k8shell's [identity provider interface](/architecture/identity/providers).

⁶ VS Code in the browser runs as an [app of the workspace](/user-guide/workspaces/connecting/vscode#vs-code-in-the-browser) when the blueprint defines one.

– Not found in the product's documentation.

</div>

#### Sources {#environments-sources}

- **Codespaces:** [documentation](https://docs.github.com/en/codespaces), [GPU retirement](https://github.blog/changelog/2025-08-01-upcoming-deprecation-of-gpu-machine-type-in-codespaces)
- **Ona:** [documentation](https://ona.com/docs), [audit logs](https://ona.com/docs/ona/audit-logs)
- **Coder:** [documentation](https://coder.com/docs), [pricing](https://coder.com/pricing)
- **ContainerSSH:** [documentation](https://containerssh.io/v0.6/), [repository](https://github.com/ContainerSSH/ContainerSSH)
- **DevPod:** [repository](https://github.com/loft-sh/devpod)

</TabItem>
</Tabs>

</div>
