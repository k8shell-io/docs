---
sidebar_position: 10
title: GPUs
---

# GPUs

Workspaces can use NVIDIA GPUs: whole GPUs, or slices of a GPU's memory and compute. A blueprint requests them, and the Provisioner maps the request to the extended resources, tolerations and node selector of your cluster's GPU stack. GPU support is off until you configure it.

## Prerequisites

k8shell doesn't install a GPU stack. The cluster needs GPU nodes with the NVIDIA driver and container runtime, and a device plugin that offers the GPUs as extended resources:

<StandardInlineTable data={`
columns:
  - header: Device plugin
    width: 220px
  - header: What workspaces can use
rows:
  - - "[HAMi](https://github.com/Project-HAMi/HAMi)"
    - "Whole GPUs and slices of memory and compute. The chart's defaults match HAMi."
  - - "NVIDIA device plugin"
    - "Whole GPUs only. Turn slices off, see below."
`} />

k8shell sets neither `runtimeClassName` nor `schedulerName` on a GPU workspace: HAMi's webhook sets them. Without HAMi, the NVIDIA runtime must be the nodes' default runtime, or the blueprint sets `runtimeClassName`.

## Enabling GPU support

:::NumberedList
* **Set the resource names.** `provisioner.gpu.resources` names the extended resources your device plugin offers: `count` for GPUs, `memory` for GPU memory in MiB, and `cores` for the compute share in percent.
* **Set tolerations and node selector.** `tolerations` are added to the pod of every workspace with a GPU, for example to allow the taint of your GPU nodes. `nodeSelector` is added to its node selection.
* **Enable.** Set `provisioner.gpu.enabled: true` and upgrade the release.
:::

```yaml
provisioner:
  gpu:
    enabled: true
    resources:
      count: nvidia.com/gpu
      memory: nvidia.com/gpumem    # empty: blueprints may not set gpu.memory
      cores: nvidia.com/gpucores   # empty: blueprints may not set gpu.cores
    tolerations:
      - key: nvidia.com/gpu
        operator: Exists
        effect: NoSchedule
    nodeSelector: {}
```

These are the chart's defaults, apart from `enabled`. With the NVIDIA device plugin and no HAMi, set `memory: ""` and `cores: ""`.

The organization's node selector applies as well: a GPU workspace runs on a node that matches both. When both set the same key, the organization's value wins. So the GPU nodes must be in a [node pool](/configuration/basic-configuration/organizations#node-pools) the organization may use, for example:

```bash
kubectl label node gpu-node-1 k8shell.io/pool=gpu
```

An organization's [quota](/configuration/basic-configuration/organizations#quotas) can limit its GPUs with `gpus`, counted in the `count` resource.

## Requesting GPUs in a blueprint

A blueprint requests GPUs under `resources.gpu`, for the workspace container only:

```yaml
blueprints:
  # two whole GPUs
  - name: cuda-train
    template: base
    image: registry.example.com/ml/cuda-dev:latest
    resources:
      cpu: "8"
      memory: 32Gi
      gpu:
        count: 2

  # a slice of one GPU: 8 GiB of its memory and 25% of its compute
  - name: cuda-dev
    template: base
    image: registry.example.com/ml/cuda-dev:latest
    resources:
      cpu: "2"
      memory: 8Gi
      gpu:
        count: 1
        memory: 8192
        cores: 25
```

<StandardInlineTable data={`
columns:
  - header: Field
    width: 160px
  - header: Description
rows:
  - - "\`gpu.count\`"
    - "Number of GPUs, 1 to 16. Without \`memory\` and \`cores\`, the workspace gets whole GPUs."
  - - "\`gpu.memory\`"
    - "GPU memory per GPU in MiB, for a slice."
  - - "\`gpu.cores\`"
    - "Compute share per GPU in percent, 1 to 100."
`} />

The Provisioner sets these as limits of the workspace container; Kubernetes takes the requests from the limits, and [overcommit](/architecture/provisioner/blueprint#resources) doesn't apply to GPUs. The blueprint editor in the Console has the same fields.

The Provisioner refuses a blueprint with `resources.gpu` when GPU support is off, one with `memory` or `cores` when that resource name is empty, a GPU on the Podman sidecar (`podman.resources.gpu`), and a GPU with [Kata Containers](/architecture/workspace/podman-sidecar#kata-containers). It checks this when the blueprint is stored and again when a workspace starts, because the configuration may have changed since.

## GPU usage

<StandardInlineTable data={`
columns:
  - header: Where
    width: 220px
  - header: What it shows
rows:
  - - "\`kbox info\` in the workspace"
    - "Per GPU: the model, the memory used and available to the workspace (its own slice with HAMi), the utilization, temperature and power of the whole card, and the workspace's compute limit."
  - - "The workspace's performance view in the Console"
    - "The utilization, memory, temperature and power of the workspace's GPUs."
  - - "An organization's **Nodes** tab"
    - "For each node pool, its GPU models and memory sizes, with the number of cards and of slices."
  - - "**Performance → Node usage** in the Console"
    - "Per node, its GPUs and what workspaces were given of them; with GPU metrics, also their memory use and utilization. Also the workspaces waiting for resources."
`} />

In the workspace, `k8shelld` reads the GPU usage with `nvidia-smi`, which the NVIDIA container runtime mounts into the container. With HAMi, `nvidia-smi` reports the workspace's slice of memory.

The Provisioner finds the GPUs of a node in HAMi's node annotation, in the labels of NVIDIA GPU feature discovery (`nvidia.com/gpu.product`, `nvidia.com/gpu.count`, `nvidia.com/gpu.memory`), or, without either, in the node's allocatable `count` resource, which gives no model.

### Node usage and GPU metrics

The usage page is off by default. Turn it on, and its GPU metrics from HAMi's vGPU monitor:

```yaml
provisioner:
  nodeUsage:
    enabled: true
    gpuMetrics:
      enabled: true
      namespace: hami-system
      service: hami-device-plugin-monitor
      port: 0          # 0: the port of the service's EndpointSlice
      path: /metrics
```

The Provisioner finds each GPU node's monitor pod through the service's EndpointSlices and reads its metrics directly, so it must be able to reach those pods. The chart gives it the right to list EndpointSlices in `namespace`. The node usage page needs cluster-wide rights to read nodes, see [Permissions](/installation/permissions#features-that-need-cluster-wide-permissions). Administrators see every node on the page; org-admins see the nodes their organization may use.

All `provisioner.gpu` and `provisioner.nodeUsage` values are listed in the [values reference](/configuration/helm-charts/service-values#provisioner).
