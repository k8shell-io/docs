---
sidebar_position: 3
title: Licensing
---

# Licensing

k8shell is commercial software. Every installation can be used without a license on the free tier; a license
raises or removes its limits.

## Free tier

Without a valid license, an installation runs the free tier:

<StandardInlineTable data={`
columns:
  - header: Limit
    width: 300px
  - header: Free tier
rows:
  - - "Organizations"
    - "1"
  - - "Users per organization"
    - "3"
  - - "Workspaces per organization"
    - "5"
`} />

Every workspace counts, including stopped workspaces and workspaces injected into existing workloads. All
k8shell features are available on the free tier; only these limits differ.

## Licensed installations

A license raises or removes the free-tier limits. It names the licensee and has an ID, an issue date and an
expiry date. A license can be bound to the hostnames the installation is reached at.

To get a license, [contact us](https://k8shell.io/early-access).

## Applying a license

Administrators manage the license in the Console: open the user menu, choose **License**, then **Upload
license**. Paste the license or choose the license file. The Console checks it first and shows the limits it
would apply; nothing changes until you choose **Apply license**. The same page shows the license status, the
limits and the current usage, and lets you remove the license.

You can also provide the license when you install k8shell with the Helm chart:

```yaml
license:
  token:
    # the license, or secretName / secretKey of an existing Secret
    value: "<license>"
  # hostnames the installation is reached at (default: frontend.host)
  hosts: []
```

The chart's license is imported when the installation has no license yet, or when it was issued later than the
license in use. A license uploaded in the Console is kept until the chart's license changes again. Set
`license.force: true` to import an older license, for example to go back to it. A license bound to
hostnames must cover every host in `license.hosts`.

## Expiry and limits

- **Before expiry:** the Console warns administrators when the license expires soon.
- **After expiry:** the license's limits stay in place for a grace period, 14 days unless the license sets its
  own. Afterwards the free tier applies.
- **At a limit:** creating another organization, user or workspace beyond the limit is refused.
- **Over a limit:** while the installation is over any of its limits, for example after a license expired or
  was removed, nothing new can be created until usage is back within the limits or a license is applied.

Nothing existing is ever locked or deleted because of a license: running workspaces keep running, and users
keep signing in.
