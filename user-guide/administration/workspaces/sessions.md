---
sidebar_position: 1
title: Sessions
see_also:
  - label: Session Recording
    href: /architecture/session/recording
  - label: SSH and Session Policies
    href: /architecture/authz/domain-ssh
---

# Sessions

Each connection to a workspace is a session: an SSH connection, or a web terminal in the Console. Select **Sessions** under **Security** in the sidebar to see the sessions of other users, open and past. Administrators see every session. Organization administrators see the sessions of the users of their organization. Your own sessions stay under **Sessions** at the top of the sidebar; see [Sessions and Recordings](/user-guide/account/sessions).

![The Sessions page under Security](../img/admin-sessions.light.webp "The Sessions page under Security, filtered to the user hbenes")

## The list

The columns are those of [your own list](/user-guide/account/sessions#the-list), with these differences:

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Difference
rows:
  - - "**Username**"
    - "Added: the user who opened the session. Select it to open the user's page."
  - - "**Workspace**"
    - "Select it to open the workspace's page under **Administration**; see [Workspaces](/user-guide/administration/workspaces)."
  - - "**Blueprint**"
    - "Select it to open the blueprint; see [Blueprints](/user-guide/administration/workspaces/blueprints)."
`} />

The links appear only when you may open those pages.

A session belongs to the user who opened it. When an administrator opens a terminal in someone else's workspace, the session is listed under the administrator's username, with the owner's workspace.

The newest session comes first. Select the heading of **Username**, **Session ID**, **Workspace**, **Blueprint** or **Started** to sort by it.

### Filtering

The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields are `username`, `sessionId`, `workspace`, `blueprint`, `client`, `clientIp`, `startTime`, `endTime`, `bytesIn`, `bytesOut`, `operations`, `recordingTypes` and `status`. For example:

- `status=active` shows every open session.
- `username=hbenes` shows the sessions of one user.
- `operations=pf` shows the sessions with a port forward.
- `recordingTypes=shell` shows the sessions with a shell recording. The other types are `exec`, `tcpip` and `sftp`.

The list has no organization column or field. To see one organization, filter by its users or workspaces.

**Sessions** on a user's page opens this list filtered to that user; see [A user's page](/user-guide/administration/users#a-users-page). **Sessions** on a workspace's page opens it filtered to that workspace.

## Recordings

When your installation records sessions, the **Operations** of a recorded session start with colored chips. Select one to watch the recording. The chips and the viewer work as for your own sessions; see [Recordings](/user-guide/account/sessions#recordings) and [Playing a shell recording](/user-guide/account/sessions#playing-a-shell-recording).

- **LIVE**: a session that is still open plays as it happens. You watch it read-only; the user isn't told.
- Closing the viewer brings you back to this list.

Administrators, organization administrators and group administrators may watch the recordings of the users they manage, by default. Who is recorded is set by the policy, and for one workspace on its [Security tab](/user-guide/workspaces/workspace-home/settings#the-security-tab). See [What is recorded](/architecture/session/recording#what-is-recorded) and [Retention](/architecture/session/recording#retention).

## Ending a session

The Console can't end a single session. To disconnect a user, lock their account: this ends their SSH sessions, and their Console sign-ins at the next request. See [Locking an account](/user-guide/administration/users#locking-an-account).

## Organization administrators

By default, organization administrators see the sessions of their organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See sessions"
    - "Every user"
    - "Users of their organization"
  - - "Watch recordings"
    - "Every user"
    - "Users of their organization"
  - - "Change the recording of a workspace"
    - "Every workspace"
    - "Their organization, except workspaces of administrators"
`} />

A session counts for the organization its user belongs to now. After a user moves to another organization, their earlier sessions show up there. Sessions that administrators open in a workspace of the organization count for the administrator's own organization.

A group administrator (`<group>-admin`) sees the sessions and recordings of the users with the role `<group>-user` in their organization, and changes the recording of their workspaces. See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [session:list](/architecture/authz/domain-ssh#sessionlist) and [session:recording:read](/architecture/authz/domain-ssh#sessionrecordingread).
