---
sidebar_position: 2
title: Organizations
see_also:
  - label: Tenant Isolation
    href: /architecture/overview/security#tenant-isolation--organizations
  - label: User Management
    href: /architecture/identity/user-management
  - label: Administration Policies
    href: /architecture/authz/domain-admin
---

# Organizations

Every user belongs to one organization. An organization has its own roles, environment variables, onboarding rules, node pools and quota, and its workspaces run in its own namespace. See [Tenant isolation](/architecture/overview/security#tenant-isolation--organizations) for what an organization separates.

Select **Organizations** under **Administration** in the sidebar. Administrators see every organization. Organization administrators go straight to the page of their own.

![The Organizations page](./img/organizations.light.webp "The Organizations page with three organizations, their admins, users, node pools and quota")

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 180px
  - header: Shows
rows:
  - - "**Name**, **Description**"
    - "The organization's name and description."
  - - "**Admins**"
    - "The users of the organization with the role \`org-admin\`."
  - - "**Users**"
    - "The number of users."
  - - "**Nodes**"
    - "The node pools the organization's workspaces run on. **None** in orange: its users can't create workspaces. Select the cell to open the **Nodes** tab."
  - - "**Quota (requests)**"
    - "How much of the quota is in use, for example *CPU 40%* and *WS 25%* for running workspaces. Orange from 80%, red at 100%. Hover over a chip for the amounts. *No quota* when the organization has none. Select the cell to open the **Quota** tab."
  - - "**Created**"
    - "When the organization was created."
`} />

**Quota: requests** above the list switches the quota column to the CPU and memory limits, **Quota: limits** back. The browser remembers the choice.

Select the heading of **Name**, **Description**, **Users** or **Created** to sort by it. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields are `name`, `description`, `userCount`, `adminUsernames` and `createdAt`. For example, `userCount=0` shows the empty organizations.

Select a row to open the organization's page.

## Creating an organization

Only administrators create organizations. Select **Add** above the list.

![Adding an organization](./img/organization-add.light.webp "The Add organization form with Name and Description")

- **Name**: lowercase letters, digits and dashes, starting and ending with a letter or digit, at most 40 characters. The name is part of the organization's namespace and can't be changed later.
- **Description**: optional.

Select **Save**. k8shell sets up the organization's namespace at once; if that fails, the organization isn't created. The organization's page opens.

A new organization has no users, roles or node pools. Before its users can work, set it up in this order:

:::NumberedList
* **Nodes**: choose the node pools its workspaces may use. Without them, its users can't create workspaces.
* **Roles**: add a role, and name it in the blueprints and plans its users need.
* **Users**: add [local users](/user-guide/administration/users#adding-a-user), or add [onboarding rules](/user-guide/administration/users/onboarding) that let users of an identity provider in, with that role.
:::

Organizations can also come from the chart values. When an installation has organizations turned off, **Add** stays disabled and says why. See [Organizations and Quotas](/configuration/basic-configuration/organizations#creating-organizations). Your license may limit the number of organizations; see [Licensing](/licensing).

## An organization's page

The page has the tabs **General**, **Roles**, **Env**, **Onboard rules**, **Nodes** and **Quota**.

### General

Change the **Description** and select **Save changes**. The **Name** can't be changed.

The column on the right shows when the organization was **Created**, and under **Lists** opens the lists filtered to this organization: **Users**, **Workspaces**, **Plans**, **Clusters** and **Machines**, those you may open.

![An organization's General tab](./img/organization-details.light.webp "The General tab of brightline-logistics with its description, the Danger zone and the lists")

Administrators also see the **Danger zone**, where they delete the organization; see [Deleting an organization](/user-guide/administration/organizations#deleting-an-organization).

### Roles

A role of an organization is given to its users. Blueprints, plans and announcements name the roles whose users may use or see them; see [Roles](/user-guide/administration/workspaces/blueprints#roles) of a blueprint. Users also need roles that allow creating workspaces at all; see [Roles](/configuration/basic-configuration/adding-users#roles). **Roles** lists the organization's roles with the **Blueprints** that name them and the number of **Users** who hold them. Administrators also see the global roles, such as `local-standalone`, `org-admin` and `admin`; `admin` and `org-admin` come last, on a grey background.

![An organization's Roles tab](./img/organization-roles.light.webp "The Roles tab of brightline-logistics with the role tester and the global roles")

To add a role, select **Add**, enter a **Name** and a **Description**, and select **Save**. The role's page opens. The name of an organization role may be that of a global role, such as `clusters`: blueprints, plans and announcements match roles by name, so both count as the same role.

Select a role to open it. Change its **Description** and select **Save changes**; the **Name** can't be changed. **Roles** above the form goes back to the list. Global roles can't be changed here.

The column on the right shows when the role was **Created**, how many **Users** hold it, and what its users get: the **Blueprints they may use**, the **Plans they may create clusters from** and the **Announcements they see**, each named by this role or by all users. Select one to open it. To change what a role gives, change the roles of the blueprint, plan or announcement.

![A role's page](./img/organization-role.light.webp "The role tester of brightline-logistics with the blueprints, plans and announcements its users get")

To delete roles, select their checkboxes and then **Delete roles**. A role that a user still holds can't be deleted; remove it from the users first. Global roles have no checkbox.

Users get roles on their **Roles** tab, see [Roles](/user-guide/administration/users#roles), or from the [onboarding rule](/user-guide/administration/users/onboarding) that lets them in. More about roles in [Roles](/architecture/identity/user-management#roles).

### Env

**Env** lists the environment variables every workspace of the organization gets, with **Key**, **Value**, **Type**, **Created** and **Updated**. The value of a **Secret** variable is hidden.

![Adding an organization variable](./img/organization-env-add.light.webp "The Add environment variable form with Key, Value and Secret")

- **Add environment variable** opens a form with **Key**, **Value** and **Secret**. The key starts with a letter or `_`, contains letters, digits and `_`, and is saved in capitals. Select **Add**.
- Select a variable to change its **Value** or **Secret**, and select **Save**. Leave **Value** empty to keep the current value. The key can't be changed.
- To delete variables, select their checkboxes and then **Delete environment variables**.

Users see these variables on their own **Env** tab with the **Source** **Organization**, and can override one with a personal variable of the same key. A personal variable wins over the organization's, which wins over the blueprint's. A change applies to workspaces created afterwards. See [Precedence](/user-guide/workspaces/working/environment#precedence) and [Secrets](/user-guide/workspaces/working/environment#secrets).

### Onboard rules

**Onboard rules** decides who may sign in with an identity provider and lands in this organization, with which roles. See [Onboarding Rules](/user-guide/administration/users/onboarding).

### Nodes

**Nodes** decides on which nodes the organization's workspaces run. Your installation groups its nodes into node pools by node labels, for example `k8shell.io/pool`. For each label key, the tab lists the values found on the cluster's nodes.

![An organization's Nodes tab](./img/organization-nodes.light.webp "The Nodes tab of brightline-logistics with the node pools it may use")

<StandardInlineTable data={`
columns:
  - header: Column
    width: 180px
  - header: Shows
rows:
  - - "**Selector value**"
    - "A value of the label key. Checked: the organization's workspaces may run on nodes with this value."
  - - "**Nodes**"
    - "How many nodes carry the value, how many are ready and how many take new workspaces, then their CPU, memory and GPUs. *currently unusable* in orange: no node takes new workspaces, for example because the organization has a value that no node carries any more."
`} />

*No nodes carry this label* under a key means that no node has a value of it.

Check the values the organization may use and select **Save**; **Reset** undoes unsaved changes.

- Several values of one key: a workspace may run on any of them.
- Several keys: a workspace runs only on nodes that match all of them.
- Without any value, or with values no node carries, the organization's users can't create workspaces. Creating one fails with a message that names the organization and its nodes.

Changes apply to workspaces created afterwards. Running workspaces stay where they are. Only administrators change the node pools; organization administrators see the values their organization has. When your installation has node pools turned off, the tab says so. See [Node pools](/configuration/basic-configuration/organizations#node-pools).

### Quota

A quota caps what the organization's running workspaces may use together. Stopped workspaces don't count, and neither do workspaces injected into other workloads.

![An organization's Quota tab](./img/organization-quota.light.webp "The Quota tab of brightline-logistics with CPU, memory, GPU and workspace limits")

<StandardInlineTable data={`
columns:
  - header: Field
    width: 200px
  - header: Limits
rows:
  - - "**CPU requests**, **CPU limits**"
    - "The sum of the CPU requests and limits of the workspaces, in cores, for example \`16\` or \`500m\`."
  - - "**Memory requests**, **Memory limits**"
    - "The sum of their memory requests and limits, for example \`64Gi\` or \`512Mi\`."
  - - "**GPUs**"
    - "The number of GPUs. A GPU slice counts as one."
  - - "**Running workspaces**"
    - "The number of running workspaces."
`} />

Leave a field empty for no limit. Select **Apply changes** to save, or **Restore values** to undo your changes. **Remove quota** removes the whole quota after you confirm with **Remove**; applying with every field empty does the same. When the organization has no quota, the tab says *This organization has no quota: its workspaces are not limited.*

A limited field shows how much is in use, for example *4 of 16 cores · 25%*, with a bar along its bottom edge. The bar turns orange from 80% and red at 100%. Usage can be above 100% after the quota was lowered.

What users see:

- A workspace that doesn't fit what is left is refused when it's created or started. The message says *The workspace doesn't fit what is left of the organization's quota.* and, for each resource that is short, how much the workspace needs and how much is in use.
- Lowering the quota doesn't stop running workspaces.

Only administrators change the quota; organization administrators see it and its usage. When your installation has quotas turned off, the tab says so. How k8shell enforces the quota is in [Quotas](/configuration/basic-configuration/organizations#quotas).

## Deleting an organization

Only administrators delete organizations. On the **General** tab, select **Delete organization** in the **Danger zone**.

![Deleting an organization](./img/organization-delete.light.webp "The Delete organization dialog with Preserve workspaces and the choice to delete or move the users")

Choose what happens to the users:

- **Delete all users in this organization**: each user is deleted as in [Deleting a user](/user-guide/administration/users#deleting-a-user).
- **Move all users to another organization**: choose the **Organization**. Each user is moved as in [Moving a user to another organization](/user-guide/administration/users#moving-a-user-to-another-organization), and loses the roles of this organization.

Their workspaces are deleted, unless you check **Preserve workspaces**. Select **Delete organization** to confirm.

k8shell then deletes the organization with its roles, environment variables and onboarding rules, and removes it from announcements. Its namespace is deleted once it holds no workspaces. This runs in the background and can take a moment. It can't be undone.

- The onboarding rules of the organization go too, including the **Reject** rules of deleted users. A catch-all rule of another organization can let them in again.
- An organization that still has blueprints of its own isn't deleted, but its users are deleted or moved all the same. Delete or move its blueprints before you delete the organization.
- An announcement that went only to this organization then goes to every organization. Delete its announcements or switch them off first; see [Deleting an announcement](/user-guide/administration/platform/announcements#deleting-an-announcement).
- In an installation with organizations turned off, the only organization can't be deleted.

## Organization administrators

By default, organization administrators manage their own organization, but not its share of the cluster:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "Create and delete organizations"
    - "Yes"
    - "No"
  - - "Change the description"
    - "Every organization"
    - "Their own"
  - - "Add, change and delete roles"
    - "Every organization"
    - "Their own; global roles aren't shown"
  - - "Change environment variables and onboarding rules"
    - "Every organization"
    - "Their own"
  - - "Change node pools and quota"
    - "Every organization"
    - "No; they see their own"
`} />

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for every action, [Organization](/architecture/authz/domain-admin#organization) and [Role](/architecture/authz/domain-admin#role) in the administration domain.
