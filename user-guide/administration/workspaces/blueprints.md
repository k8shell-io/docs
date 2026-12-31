---
sidebar_position: 0.5
title: Blueprints
see_also:
  - label: Blueprint
    href: /architecture/overview/blueprint
  - label: Blueprint Manager
    href: /architecture/provisioner/blueprint-manager
  - label: Blueprint Reference
    href: /architecture/provisioner/blueprint
---

# Blueprints

A blueprint describes the workspaces created from it: their image, resources, network, storage, environment variables and apps. Each blueprint names the roles whose users may create workspaces from it; see [Blueprint](/architecture/overview/blueprint) for the concept.

Select **Blueprints** under **Administration** in the sidebar. Administrators see every blueprint. Organization administrators see the blueprints of their organization and the global ones.

![The Blueprints page](../img/blueprints.light.webp "The Blueprints page with the global blueprints and those of brightline-logistics and kestrel-analytics")

## Global and organization blueprints

<StandardInlineTable data={`
columns:
  - header: Kind
    width: 180px
  - header: Where it comes from
rows:
  - - "Global"
    - "The chart values, for every organization. The chart installs the template \`base\` and the samples \`ubuntu\`, \`alpine\` and \`docker\`. Read-only in the Console, except for its roles, which each organization sets for itself. See [Adding Blueprints](/configuration/basic-configuration/adding-blueprints)."
  - - "Organization"
    - "Created in the Console or through the API, for one organization. Only its users can use it."
`} />

A blueprint builds on another one, its template, and sets only what is different. A **template** is a blueprint that exists only to be built on: users never see it when they create a workspace. Templates can be global, such as `base`, or belong to an organization. An organization blueprint can build on the global templates and on those of its own organization. See [Inheritance](/architecture/overview/blueprint#inheritance).

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 160px
  - header: Shows
rows:
  - - "**Name**"
    - "The blueprint's name. Two organizations can each have a blueprint of the same name."
  - - "**Org**"
    - "The organization the blueprint belongs to, or *global*."
  - - "**Description**"
    - "The blueprint's description."
  - - "**Roles**"
    - "The roles whose users may use it, or *All users*. *Admins only* means it names none. For a global blueprint, the roles of your organization; administrators see *Varies by organization* when several organizations gave it different roles. Select it to open the blueprint's **Roles** tab."
  - - "**Created**, **Updated**"
    - "When the blueprint was created and last saved."
`} />

The list doesn't show which blueprints are templates; open one and look at **Template blueprint** on its **General** tab.

Select the heading of **Name**, **Org**, **Created** or **Updated** to sort by it. The list is sorted by name at first. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields are `name`, `org`, `global`, `created`, `updated` and `revision`. For example, `global=false` shows only organization blueprints and `org=brightline-logistics` those of one organization.

Select a row to open the blueprint.

## Adding a blueprint

Select **Add** above the list.

![Adding a blueprint](../img/blueprint-add.light.webp "The Add blueprint form with Name, Organization, Template and Description")

- **Name**: at most 40 characters. It can't be changed later, and it can't be the name of a global blueprint.
- **Organization**: the organization the blueprint belongs to. Organization administrators can choose only their own.
- **Template**: the template it builds on, for example `base`. The list offers the global templates and those of the chosen organization. Choose one: without a template, the new blueprint has no image and isn't saved.
- **Description**: optional, shown to users when they create a workspace.

Select **Save**. k8shell validates the blueprint and stores it; it says *Blueprint created.* and opens the blueprint's page, where you set the rest. The new blueprint has everything from its template until you change it.

A new blueprint is ready at once, but it names no roles yet: only administrators and organization administrators can use it. Give it roles on its **Roles** tab; see [Roles](/user-guide/administration/workspaces/blueprints#roles).

## A blueprint's page

The top of the page shows:

- **Organization**: the organization, or *global*.
- **Access mode**: **Read/write**, or **Read only** with a lock for a global blueprint.
- **Revision**: a short code of the merged blueprint, including what it inherits. It changes whenever the blueprint or one of its templates changes. *n/a* means the blueprint no longer resolves, for example because its template was deleted.
- **Inheritance**: the chain of templates, from the first one to this blueprint. Select a template to open it. With unsaved changes, the Console asks first: **Discard and open** drops them.

![A blueprint's page](../img/blueprint-general.light.webp "The General tab of the blueprint jupyter of brightline-logistics, inheriting from base")

The buttons below:

<StandardInlineTable data={`
columns:
  - header: Button
    width: 140px
  - header: What it does
rows:
  - - "**Save**"
    - "Validates the blueprint and saves it. Also Ctrl+S (⌘S on a Mac)."
  - - "**Validate**"
    - "Checks the blueprint without saving it: *Blueprint is valid.*, or the number of errors."
  - - "**YAML**, **Form**"
    - "Switch between the tabs and a YAML editor."
  - - "**Preview**"
    - "Shows the whole blueprint as YAML, with what it inherits. Select it again to go back."
  - - "**Cancel**"
    - "Goes back to the list. Unsaved changes are lost."
  - - "**Delete**"
    - "Deletes the blueprint. See [Deleting a blueprint](/user-guide/administration/workspaces/blueprints#deleting-a-blueprint)."
`} />

Global blueprints can be viewed, validated and previewed. **Save** saves only the roles organizations give them on the **Roles** tab, and **Delete** stays disabled. Change the rest in the chart values.

### The tabs

Each tab edits a part of the blueprint. Fields in silver are inherited from a template. When you change one, this blueprint sets its own value; the revert icon (**Revert to original value**) restores the inherited one.

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 140px
  - header: Sets
rows:
  - - "**General**"
    - "**Template**, **Description**, **Image**, **Image pull policy**, **Template blueprint** (a template only for other blueprints), **Runtime class**, **Hostname**, **Subdomain** and **Splash**, the message users see when they open the workspace."
  - - "**Roles**"
    - "Who may create workspaces from it. See [Roles](/user-guide/administration/workspaces/blueprints#roles)."
  - - "**Schedule**"
    - "When workspaces may run, and when they stop and are terminated. See [Schedule](/architecture/provisioner/blueprint#schedule)."
  - - "**k8shelld**"
    - "The image and settings of the agent in the workspace. See [k8shelld](/architecture/provisioner/blueprint#k8shelld)."
  - - "**Security**"
    - "The workspace container's security context, as YAML; the tab lists the rules it must follow. **Credentials**: whether the user's stored credentials stay out of the workspace (**Proxy**, the default) or its tools get them (**Helpers**); see [Workspaces and the Gateway](/architecture/gateway/workspaces)."
  - - "**Resources**"
    - "CPU and memory limits, overcommit ratios and GPUs. See [Resources](/architecture/provisioner/blueprint#resources)."
  - - "**Network**"
    - "The network policy class, internet access, allowed egress and the web proxy. See [Network](/architecture/provisioner/blueprint#network)."
  - - "**Storages**"
    - "The volumes mounted into the workspace. **Add storage** adds one. See [Storage](/architecture/provisioner/blueprint#storage)."
  - - "**Env**"
    - "Environment variables of every workspace from this blueprint. Organization and personal variables win over them; see [Precedence](/user-guide/workspaces/working/environment#precedence)."
  - - "**Podman**, **Files**, **Init Scripts**, **Apps**"
    - "Not editable as a form yet. Use the YAML editor."
`} />

Any value can be a CEL expression, evaluated when a workspace is created, such as `!cel "'/home/' + user.username"`. On this page, `?` opens a short reference along with the [keyboard shortcuts](/user-guide/console-tour#keyboard-shortcuts). The full one is in [CEL evaluation](/architecture/provisioner/blueprint-manager#cel-evaluation). All fields are in the [blueprint reference](/architecture/provisioner/blueprint).

### The YAML editor

**YAML** opens this blueprint's own fields as YAML: what it sets itself, not what it inherits. A comment marks each tab's part, and the chips above the editor jump to it. Edit the YAML and select **Save**, or **Form** to go back to the tabs; the Console validates the YAML first and stays in the editor if it isn't valid.

![The YAML editor](../img/blueprint-yaml.light.webp "The YAML editor with the own fields of the blueprint jupyter")

**Preview** shows the merged blueprint, read-only. Fields with a blue marker are set by this blueprint, fields in silver are inherited.

![The preview](../img/blueprint-preview.light.webp "The preview of jupyter with its own fields marked blue and the fields inherited from base in silver")

### Validation

**Validate** and **Save** check the merged blueprint, as the Provisioner does before it creates a workspace. Errors appear on their fields, a tab with errors shows their number, and errors without a field appear above the tabs. In the YAML editor, they appear on their lines. A blueprint with errors isn't saved. What is checked is in [Validation](/architecture/provisioner/blueprint-manager#validation).

If someone else saved the blueprint, or one of its templates, since you opened it, **Save** doesn't overwrite their change. The page shows **Blueprint changed**; select **Reload** to load the current version. Your edits stay visible until then, so you can apply them again.

## Changing a blueprint

A saved change applies at once to workspaces created afterwards. Running workspaces keep the blueprint they were created from:

- The [workspace list](/user-guide/workspaces/#the-list) marks them with a `*` next to the name, and their **Blueprint** tab shows what changed; see [The Blueprint tab](/user-guide/workspaces/workspace-home/settings#the-blueprint-tab).
- To apply the change, the user creates the workspace again.
- To find them, filter the **Workspaces** list under **Administration** with `blueprint_outdated=true`, for example together with `blueprint=jupyter`; see [Filtering](/user-guide/administration/workspaces/#filtering).

A change of a template changes every blueprint built on it, in every organization when the template is global.

## Roles

Users create workspaces only from the blueprints that name one of their roles. The blueprint's **Roles** tab sets them:

![A blueprint's roles](../img/blueprint-roles.light.webp "The Roles tab of the blueprint jupyter of brightline-logistics with the role tester")

- **Roles that may use it** lists the organization's roles whose users may use the blueprint. **All users** lets every user of the organization use it.
- With no role, only administrators and organization administrators can use it. They may use every blueprint they see, whatever its roles.
- The roles are saved with the blueprint by **Save**, and appear in its YAML as `roles`. They aren't inherited: a blueprint built on a template doesn't get the template's roles, and a change of roles doesn't change the **Revision**.
- A role the organization doesn't have is marked *not found* and lets nobody use the blueprint.

A global blueprint names no roles itself: each organization gives it its own. Its **Roles** tab lists the organizations, each with **Roles of** the organization; organization administrators see only their own. **Remove all roles** in a row clears them. **Save** saves every row you changed. A global blueprint's roles start empty in every organization, so only administrators and organization administrators can use it until its organization's roles are set.

![A global blueprint's roles](../img/blueprint-roles-global.light.webp "The Roles tab of the global blueprint ubuntu with the organizations, none of which has given it roles yet")

A role is matched by name. An organization role with the same name as a global role, such as `clusters`, counts as the same role for blueprints, plans and announcements.

A change of roles applies at once to workspaces created afterwards; running workspaces keep running. Templates can name roles too, but users never see them when they create a workspace. How users choose a blueprint is in [Creating a Workspace](/user-guide/workspaces/create#from-blueprint). What a role gives its users is shown on its page; see [Roles](/user-guide/administration/organizations#roles).

## Deleting a blueprint

Select **Delete** on the blueprint's page and confirm with **Delete**. To delete several, select their checkboxes in the list, then **Delete blueprints**, and confirm. Global blueprints aren't deleted.

- Workspaces created from the blueprint keep running.
- Blueprints built on a deleted template no longer resolve. Before you delete a template, change the blueprints that build on it.

It can't be undone. An organization that still has blueprints of its own isn't deleted, but its users are; delete or move its blueprints first, see [Deleting an organization](/user-guide/administration/organizations#deleting-an-organization).

## Organization administrators

By default, organization administrators manage the blueprints of their own organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See blueprints"
    - "Every organization and the global ones"
    - "Their own and the global ones"
  - - "Add, change and delete organization blueprints"
    - "Every organization"
    - "Their own"
  - - "Set the roles of a global blueprint"
    - "Every organization"
    - "Their own"
  - - "Change global blueprints"
    - "No; in the chart values"
    - "No"
`} />

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [Blueprint](/architecture/authz/domain-workspace#blueprintsread-blueprintswrite) in the workspace domain.
