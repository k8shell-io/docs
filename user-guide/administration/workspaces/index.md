---
sidebar_position: 1
title: Workspaces
see_also:
  - label: Provisioning Flow
    href: /architecture/provisioner/provisioning-flow
  - label: Workspace Policies
    href: /architecture/authz/domain-workspace
---

# Workspaces

Select **Workspaces** under **Administration** in the sidebar to see the workspaces of other users. Administrators see every workspace. Organization administrators see the workspaces of their organization. Your own workspaces stay under **Workspaces** at the top of the sidebar; see [Workspace List](/user-guide/workspaces/).

The list and a workspace's page work as for your own workspaces. This page describes what is different.

![The administration Workspaces list](../img/admin-workspaces.light.webp "The Workspaces list under Administration, filtered to the organizations brightline-logistics and kestrel-analytics")

## The list

The columns are those of [your own list](/user-guide/workspaces/#the-list), with these differences:

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Difference
rows:
  - - "**Username**"
    - "Added: the user who owns the workspace."
  - - "**Org**"
    - "Added: the organization the workspace belongs to."
  - - "**Last used**"
    - "Hover shows also who connected and from which IP address."
  - - "**Connect**"
    - "Not shown. Open the terminal on the workspace's page."
`} />

Select a row to open the workspace's page. The row of a stopped workspace doesn't open; start it from the list first, see [Acting on workspaces](/user-guide/administration/workspaces#acting-on-workspaces).

**Workspaces** on a user's page opens this list filtered to that user; see [A user's page](/user-guide/administration/users#a-users-page).

### Filtering

The filter bar works as on your own list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). It has two more fields, `username` and `organization`. For example:

- `organization=brightline-logistics` shows the workspaces of one organization.
- `username in hbenes,hivanova` shows those of two users.
- `blueprint_outdated=true` together with `blueprint=jupyter` shows the workspaces whose blueprint has changed since they were created; see [Changing a blueprint](/user-guide/administration/workspaces/blueprints#changing-a-blueprint).

This list remembers its own filter, sort and page, apart from your own list. Select the heading of **Username** or **Org** to sort by it, as with the other columns.

## Acting on workspaces

Select the checkboxes of rows to start, stop or terminate several workspaces at once, also those of other users. The icons and their confirmations are those of your own list; see [Acting on several workspaces](/user-guide/workspaces/#acting-on-several-workspaces). What each action keeps is in [Start, stop and terminate](/user-guide/workspaces/#start-stop-and-terminate).

Terminating a workspace deletes it with all its storage, also when it belongs to someone else. It can't be undone.

A workspace stopped because its schedule ended starts again only with the permission to force it. Administrators have it for every workspace, organization administrators and group administrators for the workspaces they manage. See [Stop and Start](/architecture/provisioner/provisioning-flow#stop-and-start).

## Creating a workspace for a user

Select **Create** above the list.

![Creating a workspace for a user](../img/admin-workspace-create.light.webp "The create form with the Username hbenes and the From blueprint tab")

- **Username**: the user who will own the workspace. Pick one or type the username. When the list is filtered to one user, the form starts with that user.
- **From blueprint**: the blueprints the user's roles grant, not yours.
- **From repository**: only when the user signed in with a provider that has repositories, such as GitHub. Otherwise the tab is disabled and says *This user's identity provider does not support creating workspaces from a repository.*
- **Cluster**: when the user has [clusters](/user-guide/administration/infrastructure/clusters) that workspaces may run in, **local** or one of them. A workspace in a user's cluster always belongs to the cluster's owner; see [Workspaces in a Cluster](/user-guide/clusters/workspaces).

Select **Create**. The workspace belongs to the user, as if they had created it. The rest works as in [Creating a Workspace](/user-guide/workspaces/create), including [Into an existing workload](/user-guide/workspaces/create#into-an-existing-workload). The user needs the role for where and how the workspace runs: `local-standalone` or `local-inject` in this installation, `cluster-standalone` or `cluster-inject` in their cluster. Your own roles don't count, and workspaces of administrators need none of them.

## Another user's workspace page

A workspace's page is described in [Workspace Home](/user-guide/workspaces/workspace-home). On another user's workspace:

![Another user's workspace page](../img/admin-workspace-resources.light.webp "The Resources tab of hbenes' jupyter workspace, editable for an administrator")

- **Terminal**: you have no account in the workspace, so the terminal opens a root shell. The tab asks first: *You don't own this workspace, so connecting will open a root shell instead of a regular user shell.* Select **Connect as root**. When you reconnect to a terminal session of your own, it doesn't ask again.
- The file explorer works as root too. See [Terminal and Files](/user-guide/workspaces/workspace-home/terminal-and-files).
- The terminal can't move to a [terminal window](/user-guide/workspaces/workspace-home/terminal-and-files#terminal-windows).
- **Connection details** offers only **Web terminal**. The SSH and VS Code commands are for the owner.
- **Resources**, **Network** and **Schedule** can be changed. See [Workspace Settings](/user-guide/workspaces/workspace-home/settings).
- **Security** sets session recording and threat detection for this workspace. See [The Security tab](/user-guide/workspaces/workspace-home/settings#the-security-tab).
- **Sessions** next to the tabs opens **Sessions** under **Security**, filtered to this workspace. See [Sessions](/user-guide/administration/workspaces/sessions).

Your terminal is a session of your own; see [Sessions](/user-guide/administration/workspaces/sessions#the-list).

## Organization administrators

By default, organization administrators manage the workspaces of their organization, but not those of administrators:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See workspaces in the list"
    - "Every organization"
    - "Their own organization"
  - - "Open, start, stop and terminate; terminal and files as root"
    - "Every workspace"
    - "Their organization, except workspaces of administrators"
  - - "Create a workspace for a user"
    - "Every user"
    - "Users of their organization, except administrators"
  - - "Change resources, network and schedule; force a start"
    - "Every workspace"
    - "Their organization, except workspaces of administrators"
  - - "Override session recording and threat detection"
    - "Every workspace"
    - "Their organization, except workspaces of administrators"
`} />

The list of an organization administrator also shows the workspaces of administrators in their organization, but they can't open them.

A group administrator (`<group>-admin`) sees the workspaces of the users with the role `<group>-user` in their organization. They open, start, stop, terminate and create them in the same way, force a start and override session recording and threat detection, but don't change resources, network or schedule. See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [workspace:list](/architecture/authz/domain-workspace#workspacelist) and [workspace:update](/architecture/authz/domain-workspace#workspaceupdate).
