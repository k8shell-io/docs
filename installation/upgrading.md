---
sidebar_position: 5
title: Upgrading
---

# Upgrading

To upgrade k8shell, upgrade its Helm release to the chart of the new version, with the same values:

```bash
helm upgrade k8shell oci://ghcr.io/k8shell-io/charts/k8shell \
  --version <version> --namespace k8shell-system \
  --values k8shell-values.yaml --wait --timeout 10m
```

An installation made with the [Quick Start](quickstart.md) is upgraded by running the script again: it finds the keys and passwords it kept in `~/k8shell-quickstart`, and upgrades the same installation to the newest 2.x version (or `--version`).

Keep the SSH Proxy's host key, the JWT signing key and the database and NATS passwords the same across upgrades. Each release's notes, in [Releases](/releases), list what changes and what to do before upgrading.

## From 26.11.3

- **Roles for creating workspaces.** Creating a workspace needs a role for where and how it runs: `local-standalone` or `local-inject` in the k8shell cluster, `cluster-standalone` or `cluster-inject` in a user's cluster. The chart creates the roles, but existing users don't get them and there is no migration: give them to your users, and add them to your onboarding rules, so that users can go on creating workspaces. `developer` no longer allows anything, and `clusters` no longer allows workspaces in clusters; remove them where they're not needed. Administrators need none of the new roles. The administrator in the chart's default `identity.users` has only the role `admin`.
- **Credentials stay out of workspaces.** The new [Gateway](/architecture/gateway/) adds the users' stored credentials to the workspaces' requests, and workspaces don't get them any more. The credential helpers are removed. git, Docker and Kubernetes clients work as before; tools that read the credentials themselves don't.
  - **Existing workspaces** run without the stored credentials from their next start. Create them again to use them.
  - **Removed from `kbox`:** `kbox passwd`, and `passwd` with it, `kbox credentials` and `kbox cluster kubeconfig`. Users change their password in the Console, and use their clusters with `kbox cluster use`.
  - **Init scripts:** remove `credential.helper k8shell` from git's configuration where a script sets it.
  - **Workspaces in users' clusters** use the Gateway at the path `/credentials/` of your installation's address; check that [your ingress](/configuration/clusters/workspaces#the-path-to-the-gateway) allows long uploads there.
  - **API:** `GET /me/credentials/{service_name}` and the same call under `/users/{username}` are removed, as they returned the stored secret. The Go SDK's `ResolveUserCredential` is removed with them.
  - **Credentials in API answers** have no `secret` field, and neither have the SDKs' credential types.
  - **Changing an address:** a git, registry or HTTP credential gets a new address only together with its secret, in the Console and in the API.
  - **Values:** `provisioner.saToken.cacheTokens` is accepted but does nothing; remove it.
- **Own authorization policies.** With `authz.policiesConfigMap`, add the packages `registry`, `kubernetes` and `http` from the chart's default policies, or the Gateway refuses these requests.

## From 26.11.2 to 26.11.3

- **Workspaces move to organization namespaces.** Standalone workspaces now run in a namespace per organization, `<target namespace>-<organization>`. Workspaces created by an earlier version keep running in the old shared namespace, but are no longer listed or managed, and the Provisioner warns about them at startup; there is no migration. Before upgrading, let users save what they need from their workspaces, and recreate the workspaces after the upgrade.
- **Organization limits without a license.** Without a license, an installation is limited in organizations, users per organization and workspaces per organization. If it already holds more than the limits allow, nothing new can be created after the upgrade until it is back within them or a license is uploaded. Nothing existing is locked or deleted.

## From 26.6.x

The 26.6 releases use an earlier line of the chart (chart version `26.6.x`); 26.11 uses chart version 2. The two differ in ways an upgrade must account for:

- **PostgreSQL and NATS** are installed by the 2.x chart by default. To keep using the existing ones, set `postgresql.mode: external` with `postgresql.host`, and `nats.install: false`.
- **All services are on.** The 2.x chart also runs Authz, the API Server, the Session service and the Console.
- **Organizations.** Every user belongs to an organization declared in `identity.organizations`, and workspaces run in the organizations' namespaces; `provisioner.targetNamespace` may have at most 22 characters.
- **Workspaces** are not migrated, as for 26.11.2 above.

Because of these differences, review your values against the [values reference](/configuration/helm-charts) before upgrading, and try the upgrade on a test cluster first.
