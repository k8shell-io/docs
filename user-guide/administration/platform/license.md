---
sidebar_position: 2
title: License
see_also:
  - label: Security
    href: /architecture/overview/security
---

# License

The license sets how many organizations, users and workspaces the installation may hold. Without a valid license, the free tier applies. What a license grants, and how to get one, is in [Licensing](/licensing).

Open the user menu under your name at the bottom of the sidebar and select **License**. Administrators and organization administrators see the entry.

![The License page](../img/license.light.webp "The License page with the status, the limits and the usage of each organization")

## What the page shows

**Status** shows the state of the license and a sentence that explains it:

<StandardInlineTable data={`
columns:
  - header: State
    width: 220px
  - header: Means
rows:
  - - "**Free tier**"
    - "There is no license. The free tier applies."
  - - "**Licensed**"
    - "The license is valid. Its limits apply."
  - - "**Expired, in grace period**"
    - "The license has expired, but its limits still apply until the grace period ends."
  - - "**Expired**"
    - "The grace period has ended. The free tier applies."
  - - "**Not yet valid**"
    - "The license starts later. The free tier applies until then."
  - - "**Wrong host**"
    - "The license is for other hostnames than the installation's. The free tier applies."
  - - "**Invalid**"
    - "The license doesn't verify. The free tier applies."
`} />

With a license, **Status** also shows:

- **Licensed to**, **License ID**: who the license is for, and its ID.
- **Issued**, **Expires**: when the license was issued and when it expires.
- **Grace period ends**: when the license's limits end, once it has expired.
- **Hosts**: the hostnames the license is bound to, if any.
- **Set**: *Uploaded by* a user, or *From the deployment*, the chart values, and when.

**Limits** lists **Organizations**, **Users per organization** and **Workspaces per organization**: a number, or **Unlimited**. Stopped and injected workspaces count too.

**Usage** shows how many organizations the installation holds and, for each organization, its **Users** and **Workspaces** against the limits. A count over its limit is red, with a warning icon.

A warning above **Status** means that the services that enforce the limits read the license differently, for example for a moment after a new license was applied.

## Warnings

The Console warns before the license stops applying:

- On the License page: from 30 days before the license expires, *The license expires in n days*.
- In the header: a chip for administrators and organization administrators, such as *License expires in n days*, *License expired, n days of grace left*, *License expired*, *License invalid* or *Over license limits*. Select it to open the License page.

Over a limit, the page says so at the top: *This installation holds more than its limits allow.* Nothing is locked or deleted. Running workspaces keep running and users keep signing in, but no new organization, user or workspace can be created until the installation is back within its limits. A create that would go beyond a limit is refused, with a message that names the limit. See [Expiry and limits](/licensing#expiry-and-limits).

## Uploading a license

Only administrators upload a license. Select **Upload license**.

![Uploading a license](../img/license-upload.light.webp "The Upload license form with the License field and Choose file")

:::NumberedList
* Paste the license into **License**, or select **Choose file** and choose the license file.
* Select **Check**. k8shell checks the license without storing it and shows what it would apply: who it is licensed to, when it expires and its limits. Nothing changes yet.
* Select **Apply license**. The Console says *License applied.* and shows the new status.
:::

The new license replaces the current one; the check says so. A license that doesn't verify, is for other hostnames or is past its grace period is refused, with the reason. A license that is not yet valid, or in its grace period, can be applied; the check shows a warning.

A license can also come from the chart values. An uploaded license is kept until the chart's license changes. See [Applying a license](/licensing#applying-a-license).

## Removing the license

Only administrators remove the license. **Remove license** appears when the installation has a license. Select it and confirm with **Remove**. The free tier applies at once; nothing existing is deleted, but nothing new can be created while the installation is over the free tier's limits.

Removing the license doesn't bring back a license from the chart values. The chart's license is imported again only when it changes.

## Organization administrators

By default, organization administrators see the license and the usage of their own organization:

<StandardInlineTable data={`
columns:
  - header: Action
    width: 260px
  - header: Administrators
    width: 160px
  - header: Organization administrators
rows:
  - - "See the status and the limits"
    - "Yes"
    - "Yes"
  - - "See the usage"
    - "Every organization"
    - "Their own organization"
  - - "Upload and remove the license"
    - "Yes"
    - "No"
`} />

See [Administration](/user-guide/administration/overview#what-each-role-sees) and, for the policy, [License](/architecture/authz/domain-admin#license-audit-announcement-node) in the administration domain.
