---
sidebar_position: 7
title: Logs
see_also:
  - label: Process Management
    href: /architecture/workspace/process-management
  - label: Init and Bootstrap
    href: /architecture/workspace/init-bootstrap
---

# Logs

**Show logs**, among the icons at the right of a workspace's [status bar](/user-guide/workspaces/workspace-home#the-status-bar), opens the workspace's logs at the side of the page. The pane has two tabs: **Kubernetes** for how the workspace started, **Daemon** for what `k8shelld` does in it.

## The Kubernetes tab

The **Kubernetes** tab shows the provisioning progress of the workspace's most recent creation or start: the pod being scheduled, the image being pulled, the containers starting, and warnings on the way, one per line with its time. It is the place to look when a workspace stays in **Starting** or **Warning**, or ends in **Failing**. See [Event classification](/architecture/provisioner/provisioning-flow#event-classification) for the events.

## The Daemon tab

![The Daemon tab](../img/logs-daemon.light.webp "The log of k8shelld in the Daemon tab")

The **Daemon** tab shows the log of `k8shelld`, the service that runs the workspace's shells, apps and file transfers from inside. New entries appear as they are written; scroll up for older ones.

The chips **DBG**, **INF**, **WRN** and **ERR** show only the entries of the selected levels: debug, info, warning and error. With no chip selected, all entries are shown.

If the live stream breaks, the Console says *Lost connection to the live log stream*.

Inside the workspace, `kbox logs` shows the same log.

## Searching and wrapping

Both tabs have the same toolbar:

- **Search** shows only the lines that contain the text.
- **Wrap lines** breaks long lines to fit the pane; **Unwrap lines** goes back to one line per entry.
