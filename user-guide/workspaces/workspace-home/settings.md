---
sidebar_position: 6
title: Workspace Settings
see_also:
  - label: Blueprint Reference
    href: /architecture/provisioner/blueprint
  - label: Workspace Policies
    href: /architecture/authz/domain-workspace
---

# Workspace Settings

A workspace's settings are on five tabs of its page. **Resources**, **Network** and **Schedule** show settings that come from the workspace's blueprint, and let you change them on the running workspace. **Security** controls session recording and threat detection, and **Blueprint** shows the blueprint the workspace was created from.

By default, only administrators and organization administrators may change the resources, network and schedule; see [Another user's workspace page](/user-guide/administration/workspaces/#another-users-workspace-page) and the [default policy](/architecture/authz/domain-workspace#default-policy). Everybody else sees them read-only, and each tab says *You don't have permission to change them.* or *You don't have permission to change it.*

A change applies to this workspace only. Provisioning the workspace again, for example by creating it again from a stopped state, goes back to the blueprint's values; see [Stop and Start](/architecture/provisioner/provisioning-flow#stop-and-start). The three tabs don't exist for injected workspaces, which use the resources and network of their workload.

## The Resources tab

![The Resources tab](../img/settings-resources.light.webp "The Resources tab, read-only for a user without the permission to change it")

- **CPU:** the CPU limit, for example `500m` or `2`.
- **Memory:** the memory limit, for example `512Mi` or `2Gi`.

Change a value and select **Apply changes**. The workspace may restart to apply the new limits. If the values can't be applied, for example because they exceed a limit, the Console shows the reason.

**Restore values** asks *Restore values from blueprint?* and, after **Restore**, sets the limits back to the blueprint's.

If your installation has live resize turned off, the tab says so: new limits then take effect only when the workspace is provisioned again. See the blueprint's [Resources](/architecture/provisioner/blueprint#resources).

## The Network tab

![The Network tab](../img/settings-network.light.webp "The Network tab with the network policy, the egress rules, internet access and the web proxy")

### Network policy

**Network policy class** decides which other workspaces this one can reach, and be reached from. The text below the field explains the chosen class:

<StandardInlineTable data={`
columns:
  - header: Class
    width: 150px
  - header: Reach
rows:
  - - "**Workspace**"
    - "Workspaces created from the same blueprint, whoever created them. The default."
  - - "**User**"
    - "The same user's workspaces."
  - - "**Organization**"
    - "All workspaces of the organization."
  - - "**Isolated**"
    - "No other workspace."
  - - "**System**"
    - "Every other workspace and private address."
`} />

### Egress rules

Every class except **System** keeps the workspace off private networks. To allow more, fill in:

- **Allow egress to CIDRs:** address ranges, separated by commas, for example `192.168.1.0/24`.
- **Allow egress to pods:** label selectors, one per line, for example `app=foo, tier=backend`.

The fields show the rules in force. Clear a field to remove its rules. See [Network policy](/architecture/workspace/access#network-policy).

### Internet access

**Internet access** decides what the workspace can reach on the internet:

- **Open:** any address. The default.
- **Blocked:** nothing.
- **Listed domains only:** the **Allowed domains** you enter, one per line, for example `pypi.org`. `*.example.com` covers every name below `example.com`, but not `example.com` itself. With the other two, the field is disabled.

A change takes effect at once, and cuts open connections that are no longer allowed. If an authorization policy set the internet access, it can't be changed here. See [Internet access](/architecture/workspace/access#internet-access).

### Web proxy

A workspace can publish one port through the web proxy, so that people with the allowed roles can reach it; see [Sharing an app](/user-guide/workspaces/workspace-home/applications#sharing-an-app).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: What it sets
rows:
  - - "**Web proxy allowed roles**"
    - "The roles whose members may reach the published port, besides you."
  - - "**Workspace port**"
    - "The published port. Empty means only you can reach the workspace's ports."
  - - "**Web proxy alias**"
    - "A memorable name for the published port, unique in the organization. The organization's name is added to it."
`} />

An alias uses lowercase letters and digits, joined by single hyphens, and isn't only digits. The alias, `--` and the organization's name together fit in 63 characters. If another workspace of the organization already uses the alias, the field says *This alias is already used in this organization.*, and a workspace whose blueprint asks for a taken alias starts without it and says *Alias from blueprint not applied*.

When the workspace publishes a port, the tab shows its address, with **Open app** and **Copy URL**: the alias address if there is one, otherwise the port address.

### Applying changes

**Apply changes** and **Restore values** work as on the **Resources** tab.

## The Schedule tab

A blueprint can give workspaces a schedule: when they expire, and how long after that they are stopped and then deleted. See [Schedules](/architecture/provisioner/provisioning-flow#schedules).

![The Schedule tab](../img/settings-schedule.light.webp "The Schedule tab of a workspace without a schedule")

<StandardInlineTable data={`
columns:
  - header: Field
    width: 220px
  - header: Meaning
rows:
  - - "**Expires at**"
    - "When the workspace expires. **No expiry** means never."
  - - "**Stop grace period**"
    - "How long after expiring the workspace is stopped, for example \`15m\`."
  - - "**Terminate grace period**"
    - "How long after stopping the workspace is deleted, for example \`7d\`."
  - - "**Stops at**, **Terminates at**"
    - "Under **Effective times**: when that happens, and how much time is left."
`} />

You're warned before your workspace expires. A workspace stopped by its schedule can be started again only by someone with the permission to force it.

With the permission, change the fields and select **Apply**, or **Revert to blueprint** to go back to the blueprint's schedule. No restart is needed, and the change survives stopping and starting the workspace. The schedule can be changed only while the workspace is running. If your installation doesn't support changing schedules, applying says *Changing the schedule is not available yet.*

## The Security tab

![The Security tab](../img/settings-security.light.webp "The Security tab, for users who may override session recording and threat detection")

The **Security** tab appears only for people who may override the installation's security policies for this workspace. By default those are administrators, organization administrators and group administrators, never the owner alone. See [threat:list, threat:detection:override](/architecture/authz/domain-workspace#threatlist-threatdetectionoverride).

- **Session recording:** which of the workspace's sessions are recorded. **Policy default** keeps the policy's decision; **Override the policy** replaces it with the kinds you select, such as **Interactive shells (SSH and web terminal)** or **SFTP sessions**, or with **Recording disabled**. See [Session Recording](/architecture/session/recording#what-is-recorded).
- **Threat detection:** which threat categories [Worktrace](/architecture/worktrace/) watches on the workspace. **Override the policy** offers **All categories**, single categories such as **Cryptomining**, or **Threat detection disabled**. A policy change shows up only after the workspace is provisioned again.

Select **Apply** to save an override. Each section shows who set the override and when; going back to **Policy default** removes it.

## The Blueprint tab

![The Blueprint tab](../img/settings-blueprint.light.webp "The Blueprint tab with the jump-to-section chips")

The **Blueprint** tab shows the fully resolved blueprint the workspace was provisioned from, as read-only YAML: its blueprint, the templates it builds on and, for a workspace from a repository, the `.k8shell` file, merged into one. See [Blueprint](/architecture/overview/blueprint).

- The chips above the YAML, such as **General**, **Resources** or **Apps**, jump to their section.
- **Copy YAML to clipboard** copies all of it.
- **Rev:** shows the blueprint's revision. When the blueprint has changed since, the chip has a `*`; select it to see **Blueprint changes since provisioning**, the differences between the two.
- A warning icon means that the workspace's settings differ from its blueprint, for example after a change on the **Resources** tab. Select it to see which fields differ and how.

To apply a changed blueprint, the workspace has to be created again.
