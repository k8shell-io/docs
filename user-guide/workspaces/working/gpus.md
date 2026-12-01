---
sidebar_position: 5
title: GPUs
see_also:
  - label: Blueprint Resources
    href: /architecture/provisioner/blueprint#resources
  - label: Provisioning Flow
    href: /architecture/provisioner/provisioning-flow
---

# GPUs

A workspace has GPUs when its blueprint asks for them. Your administrator decides which blueprints do, and how much of a GPU each gets. Look for the GPU in the blueprint's description, or in the `resources` section on the [Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab) of a workspace created from it. See [Resources](/architecture/provisioner/blueprint#resources) for the fields.

## Whole GPUs and slices

<StandardInlineTable data={`
columns:
  - header: The blueprint asks for
    width: 220px
  - header: What you get
rows:
  - - "\`gpu.count\` only"
    - "That many whole GPUs, for this workspace alone."
  - - "\`gpu.memory\`, \`gpu.cores\`"
    - "A slice of each GPU: so many MiB of its memory, and a share of its compute in percent. Other workspaces use the rest of the card at the same time."
`} />

With a slice, a program can't use more GPU memory than the slice. Its compute is capped at the share, and it gets less when other workspaces on the card are busy.

## Starting a GPU workspace

A GPU workspace runs only on a node with a free GPU. If none is free, it stays in **Warning** until one is; see [Statuses](/user-guide/workspaces/#statuses). If your organization's GPU quota is used up, creating or starting the workspace is refused. Stop GPU workspaces you don't use, so others can have the GPU. A blueprint's schedule may stop them for you; see [The Schedule tab](/user-guide/workspaces/workspace-home/settings#the-schedule-tab).

## Using the GPU

`nvidia-smi` is in every GPU workspace. CUDA libraries and frameworks such as PyTorch come from the workspace's image.

```bash
# the GPUs of the workspace, their memory and utilization
nvidia-smi

# check that PyTorch sees the GPU, if the image has it
python3 -c 'import torch; print(torch.cuda.is_available())'
```

With a slice, `nvidia-smi` shows your slice's memory as the card's total, and the whole card's utilization, temperature and power.

### kbox info

`kbox info` has a **GPU** section when the workspace has a GPU. With more than one GPU, each line starts with the GPU's number.

```bash
kbox info
# GPU
#   Model:          NVIDIA A40
#   Memory:         1210MiB / 3000MiB (40.33%)
#   Utilization:    37% (whole card)
#   Compute limit:  20% of the card
#   Temperature:    41°C
#   Power:          96W / 300W
```

<StandardInlineTable data={`
columns:
  - header: Line
    width: 160px
  - header: Shows
rows:
  - - "**Memory**"
    - "GPU memory used by the workspace, against the memory it may use: its slice, or the whole card."
  - - "**Utilization**"
    - "How busy the whole card is, including other workspaces on it."
  - - "**Compute limit**"
    - "The workspace's share of the card's compute. Only with a slice."
  - - "**Temperature**, **Power**"
    - "Of the whole card."
`} />

## GPU usage in the Console

{/* screenshot to come (needs a demo GPU workspace on staging); remove this comment to show it:
![The GPU gauge](./img/workspace-gpu.light.webp "The GPU gauge in the status bar of a GPU workspace, with its tooltip")
*/}

The workspace's page shows its GPU in two places:

- The **GPU** gauge in the [status bar](/user-guide/workspaces/workspace-home#the-status-bar): memory used against the memory the workspace may use. Its tooltip lists each card with its memory and the card's utilization.
- The **GPU** tile of the [usage charts](/user-guide/workspaces/workspace-home#usage-charts): the same over the last 12 hours.

## Limits

- Containers you run with Podman can't use the GPU; run GPU programs in the workspace itself. See [Containers](/user-guide/workspaces/working/containers).
- GPU workspaces don't run in Kata VMs.
