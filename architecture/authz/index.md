---
sidebar_label: Authz
title: Authorization Service
see_also:
  - label: "Overview (Administration)"
    href: /user-guide/administration/overview
  - label: "Decisions (Administration)"
    href: /user-guide/administration/monitoring/decisions
---

# Authorization Service

The Authorization service is the central policy decision point of the platform. It uses [Open Policy Agent (OPA)](https://www.openpolicyagent.org/) to evaluate access decisions against declarative policies written in Rego, so the authorization logic lives in one place instead of in each service. Services send the subject, the action, the resource and the request context; Authz returns whether the action is allowed, and **obligations**: extra instructions the caller must apply, such as which sessions to record or which blueprint patches to apply.

The diagram below shows a high-level architecture of the Authz service and its integration points.

![Authz architecture](diagram:drawings/authz-architecture.diagram.yaml)

The following list outlines the main interactions of the Authz service.

:::NumberedList
* **SSH Access Control.** The SSH Proxy asks Authz which sign-in methods a user may use, which SSH channels and requests are allowed, and which sessions must be recorded. See [SSH and Sessions](./domain-ssh.md).
* **API Authorization.** The API Server checks every request against the policies. For the Console, it evaluates many actions in one call (`BatchEvaluate`) to find out what the user may do and which buttons to show; these capability checks are not audited.
* **Identity.** Identity asks Authz which sign-in methods a user may use in the Console, and before issuing tokens. See [Users and Tokens](./domain-user.md).
* **Provisioning.** The Provisioner asks Authz before provisioning a workspace and applies the blueprint patches and settings the policy returns as obligations. See [Workspaces](./domain-workspace.md).
* **Policies.** Authz loads every `*.rego` file in its policy directory and recompiles them when a file changes, without a restart; if a file fails to compile, the previous policies stay in effect. The Helm chart mounts its default policies, or your own from the ConfigMap named in `authz.policiesConfigMap`. See [Policy Domains](./policy-domains.md).
* **User Lookup.** Policies can look up a user's current record in Identity, for example to check whether the caller administers the group of a workspace's owner, or whether the owner has sudo. Lookups time out after 2 seconds by default.
* **Audit Trail.** Every decision is recorded in PostgreSQL with the subject, action, resource and result, and kept for 30 days by default (`authz.audit.retention`). Records are written in the background, so auditing never slows down decisions; repeated identical decisions within 30 seconds are recorded once. Administrators query the trail in the Console.
* **Cache.** User lookups are cached in NATS for 30 seconds by default (`authz.enrichment.user.cacheTTL`).
:::

:::tip Talk
For the design behind the Authorization service, see the talk [One Policy Engine, Many Protocols: Unifying Authorization Across SSH, gRPC, and Kubernetes with OPA](https://talks.k8shell.io/slides?talk=talk-k8shell-authz) from KCD Porto 2026 ([PDF](https://talks.k8shell.io/pdf/talk-k8shell-authz-1p.pdf)).
:::
