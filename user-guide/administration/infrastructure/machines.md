---
sidebar_position: 4
title: Machines
see_also:
  - label: Configuring Machines
    href: /configuration/basic-configuration/machines
  - label: Clusters (Administration)
    href: /user-guide/administration/infrastructure/clusters
---

# Machines

Machines are the hosts your organization brings for its [clusters](/user-guide/administration/infrastructure/clusters): their nodes run there. k8shell doesn't create machines. You prepare them, register them here, and their host agent enrols with a one-time token. Select **Machines** under **Infrastructure** in the sidebar. The entry is there when your installation has clusters turned on. Administrators see every organization's machines, organization administrators those of their own organization.

![The Machines list](../img/machines.light.webp "The Machines list under Infrastructure")

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 150px
  - header: Shows
rows:
  - - "**Machine**"
    - "The machine's name."
  - - "**Organization**"
    - "The organization whose clusters it runs. Administrators only: organization administrators see only their own organization's machines."
  - - "**State**"
    - "See [States](#states)."
  - - "**Agent address**"
    - "Where k8shell reaches the machine's host agent."
  - - "**Version**"
    - "The version of the host agent."
  - - "**Last seen**"
    - "When the agent last answered."
  - - "**Clusters**"
    - "How many clusters have nodes on it."
  - - "**CPU**, **Memory**, **Disk**"
    - "How much of the machine's own is in use, as its agent last reported it. As a percentage; hover over it for the amounts. A dash when the agent doesn't answer."
`} />

The filter bar works as on the workspace lists; see [Filtering](/user-guide/workspaces/#filtering). Its fields are `name`, `id`, `organization`, `state`, `description`, `address`, `version`, `cpus`, `created` and `last_seen`. For example, `state=unreachable` shows the machines that need attention.

## States

<StandardInlineTable data={`
columns:
  - header: State
    width: 170px
  - header: Means
rows:
  - - "**Waiting for agent**"
    - "Registered, but its host agent hasn't enrolled yet. The machine's page says why, for example that the token has expired."
  - - "**Ready**"
    - "Enrolled, and its agent answers. New clusters can be placed on it."
  - - "**Unreachable**"
    - "Its agent doesn't answer: the machine or its network is down, or the agent's certificate has expired. Its clusters' nodes may still run, but k8shell can't manage them."
`} />

## Registering a machine

Prepare the machine and install the host agent first; see [Machines](/configuration/basic-configuration/machines) in the configuration guide. Then select **Register** and fill in:

<StandardInlineTable data={`
columns:
  - header: Field
    width: 150px
  - header: Description
rows:
  - - "**Organization**"
    - "The organization whose clusters the machine is for. Organization administrators register machines for their own organization only."
  - - "**Name**"
    - "Lowercase letters, digits and dashes, unique in the organization. It can't be changed later."
  - - "**Agent address**"
    - "Where k8shell reaches the host agent, as \`host:port\`: the agent's \`listen\` address. Each address can be registered once."
  - - "**Description**"
    - "Optional, for example where the machine is or who looks after it."
`} />

![Registering a machine](../img/machine-register.light.webp "Registering a machine")

After **Register**, the Console shows the machine's enrolment token, with the commands to save it on the machine. The token is shown only once and is valid for 24 hours. Copy it, and follow the steps: once the agent has the token, the machine turns **Ready** within about a minute and shows its cores, memory and system.

![The enrolment token](../img/machine-token.light.webp "The enrolment token, shown once")

If the token is lost or has expired before the agent enrolled, select **New enrolment token** on the machine's page. The old token stops working.

## The machine's page

Select a row to open the machine's page. It shows the machine's fields, the system its agent reports, and when the agent enrolled and when its certificate expires. While clusters run on it, it also shows how many workers and clusters it runs, and how much of its cores, memory and disk is allocated to them. On a machine that [shares](/configuration/basic-configuration/machines#sharing-cores-memory-and-disk) them, the gauges count against the shared amounts: the usable amount times the ratio. Hover over a gauge to see both. All machines side by side, with what their clusters use now, are on [Machine usage](/user-guide/administration/monitoring/machine-usage). k8shell renews the agent's certificate by itself, a while before it expires; if that fails, the page says so.

![A machine's page](../img/machine-detail.light.webp "A ready machine")

## Changing a machine

Select **Edit** on the machine's page to change its agent address or description. The name stays. The agent stays enrolled: if the address changes, make the agent listen on the new one (`listen` in `/etc/k8shell/hostagent.yaml`) or change the route to it.

## Deleting machines

Select the checkboxes of rows and **Delete machines**, or **Delete** on a machine's page. First delete the clusters that have nodes on the machine: as long as it runs nodes, it can't be deleted. A machine that is **Unreachable**, for example because it's gone for good, holds its clusters' deletion for 10 minutes only; once they're deleted, you can delete the machine even though it last reported nodes. If it comes back later, register and enrol it again: the nodes left on it are then removed.

Deleting a machine releases its host agent: the agent deletes its certificate and waits for a new enrolment token, so you can register the machine again. Nothing else on the machine changes. If k8shell can't reach the agent, the machine is deleted all the same and the Console tells you: then remove the agent's state directory on the machine, `/var/lib/k8shell/hostagent` by default, before registering it again.

## Who may do what

<StandardInlineTable data={`
columns:
  - header: Role
    width: 230px
  - header: Machines
rows:
  - - "Administrators"
    - "See, register, change and delete every organization's machines."
  - - "Organization administrators"
    - "The same for their organization's machines."
  - - "Other users"
    - "Don't see machines. Their clusters run on their organization's machines."
`} />

These are the default [authorization policies](/architecture/authz/domain-workspace#machine); your installation can change them.
