---
sidebar_position: 1
title: Announcements
---

# Announcements

An announcement is a message to the users of the Console, for example about planned maintenance. It can go to everyone or to some organizations and roles, for a limited time, in English and Czech, and by email too. How users read announcements is in [Announcements](/user-guide/console-tour#announcements) of the Console tour.

Select **Announcements** under **Administration** in the sidebar. Administrators see every announcement. In 26.11.3, organization administrators don't get the entry; see [Organization administrators](#organization-administrators).

![The Announcements page](../img/announcements.light.webp "The Announcements page with the maintenance window of brightline-logistics")

## The list

<StandardInlineTable data={`
columns:
  - header: Column
    width: 180px
  - header: Shows
rows:
  - - "**Name**"
    - "The announcement's name, a label for administrators. Users never see it."
  - - "**Languages**"
    - "The languages it has a text in, such as *EN* and *CS*."
  - - "**Organizations**"
    - "The organizations it goes to, or *Global* for every organization."
  - - "**Roles**"
    - "The roles it goes to within them, or *Every role*."
  - - "**Active**"
    - "*Active* or *Inactive*. Users see only active announcements."
  - - "**Starts**, **Ends**"
    - "The first and last day it is shown, or *Not set*."
  - - "**Reads**"
    - "How many users have read it."
  - - "**Created by**, **Created**"
    - "Who created it, and when."
`} />

Select the heading of **Name**, **Active**, **Starts**, **Ends**, **Created by** or **Created** to sort by it. Until you sort, the newest announcements come first. The filter bar works as on the workspace list; see [Filtering](/user-guide/workspaces/#filtering) and [Saved filters](/user-guide/workspaces/#saved-filters). Its fields are `name`, `createdBy`, `orgs`, `roles`, `active`, `emailEnabled`, `startsAt`, `endsAt`, `createdAt` and `updatedAt`. For example, `active=true` shows the announcements users can see and `orgs=brightline-logistics` those of one organization.

Select a row to open the announcement in the editor.

## Creating an announcement

Select **Add** above the list.

![Adding an announcement](../img/announcement-add.light.webp "The Add announcement form with Name, Starts at and Ends at")

- **Name**: a label for administrators, for example *Maintenance window December*. Users never see it.
- **Starts at**, **Ends at**: optional, the first and last day to show it. Leave either empty for no limit. The end can't be before the start.

Select **Create**. The Console says *Announcement created successfully.* and opens the editor. The new announcement is **Active** off, so nobody sees it yet. Its text is the name, in the language you use the Console in; replace it in the editor, and add other languages and the roles there.

## The editor

The editor sets who sees the announcement, when, and what it says. The top of the page shows:

- **Organizations**: the organizations it goes to, or **All organizations**.
- **Access mode**: **Read/write**, or **Read only** with a lock when you may see the announcement but not change it.
- **Created by**, **Reads** and **Updated**: who created it, how many users have read it, and when it was last saved.

![The announcement editor](../img/announcement-editor.light.webp "The editor of the maintenance window, for brightline-logistics, with the English text")

<StandardInlineTable data={`
columns:
  - header: Tab
    width: 140px
  - header: Sets
rows:
  - - "**General**"
    - "**Name**; **Active**, which shows the announcement to its users, or hides it without deleting it; **Send by email**, see [By email](/user-guide/administration/platform/announcements#by-email); and **Starts at** and **Ends at**, the first and last day to show it. A note says when it starts, or warns that the end date has passed. An inactive announcement isn't shown, whatever its dates."
  - - "**Roles**"
    - "**Organizations**: the organizations that see it; **All organizations** sends it to everyone. **Roles**: only the users with one of these roles in the chosen organizations see it; empty means every role. Choose organizations first; the list offers their roles."
  - - "**Content**"
    - "The text in each language, **English (US)** and **Čeština (CZ)**, in Markdown. Select a language to edit its text."
`} />

The dates are whole days in UTC: an announcement starts at midnight UTC of its first day and ends at midnight UTC after its last day.

Write the text in Markdown: headings, lists, links, code and quotes. At least one language needs a text. Users see the text in the language of their Console, or the first one there is when their language has none.

Above the editor, the buttons are:

<StandardInlineTable data={`
columns:
  - header: Button
    width: 140px
  - header: What it does
rows:
  - - "**Save**"
    - "Saves the announcement: *Announcement updated successfully.* Also Ctrl+S (⌘S on a Mac)."
  - - "**Preview**"
    - "Shows the text as users will see it. The arrows switch between the languages. Also Ctrl+Alt+P (⌘⌥P on a Mac)."
  - - "**Cancel**"
    - "Goes back to the list. Unsaved changes are lost."
  - - "**Delete**"
    - "Deletes the announcement. See [Deleting an announcement](/user-guide/administration/platform/announcements#deleting-an-announcement)."
`} />

![The preview](../img/announcement-preview.light.webp "The preview of the maintenance window in English")

The `?` help of the editor lists placeholders such as `{{.Username}}`. In 26.11.3, the Console shows them as written; they aren't filled in.

### Who sees it, and when

A user sees an announcement when all of these hold:

- It is **Active**.
- Its **Organizations** include the user's organization, or it goes to all organizations.
- Its **Roles** are empty, or the user has one of them.
- Today is between **Starts at** and **Ends at**, where they are set.

The announcement then opens in a dialog the next time the user loads the Console, until they move past it. From then on, it counts as read and the **Reads** column goes up. How users read it again is in [Announcements](/user-guide/console-tour#announcements).

A change to the text doesn't show it again to users who have already read it. For news, create a new announcement.

### By email

With **Send by email** on, k8shell also emails the announcement on its first day, the **Starts at** day or the day it was created. It goes to the users it applies to who have **Receive announcements by email** on; see [The Settings tab](/user-guide/account/profile#the-settings-tab). Each user gets it once, in the language of their Console. A user whose language the announcement has no text in gets no email.

Emails need a mail server in the chart values, [identity.smtp](/configuration/helm-charts/service-values#identitysmtp). They start at 9:00 UTC by default; [identity.announcementEmail](/configuration/helm-charts/service-values#identityannouncementemail) sets the hour, the time zone and the subject in each language.

## Deleting an announcement

Select **Delete** in the editor and confirm with **Delete**. To delete several, select their checkboxes in the list, then **Delete announcements**, and confirm. A deleted announcement disappears for its users, together with the record of who has read it. It can't be undone.

To hide an announcement only for a while, switch **Active** off instead.

When an organization is deleted, it is removed from the announcements that go to it. An announcement that went to that organization only then goes to every organization. Before you delete an organization, delete its announcements or switch them off; see [Deleting an organization](/user-guide/administration/organizations#deleting-an-organization).

## Organization administrators

By default, the policies let organization administrators create, change and delete the announcements that go to their organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "Create, change and delete announcements"
    - "Every announcement"
    - "Those that go to their organization"
  - - "Create global announcements"
    - "Yes"
    - "No"
`} />

In 26.11.3, the Console doesn't show **Announcements** to organization administrators: it offers the page only to those allowed global announcements ([k8shell#51](https://github.com/k8shell-io/k8shell/issues/51)). Organization administrators can manage their announcements through the API.

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [Announcement](/architecture/authz/domain-admin#license-audit-announcement-node) in the administration domain.
