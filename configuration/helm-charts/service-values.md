---
sidebar_position: 3
title: Service Values
---

# Service Values

These values configure the k8shell services. Each service has `replicas`, `image.repository` and `image.tag`; the default image is `ghcr.io/k8shell-io/<service>`, and its default tag is the service's version in this release. Fields marked as secret fields take a value or a Secret reference, see [Secret fields](index.md#secret-fields).

### sshProxy

The [SSH Proxy](/architecture/ssh-proxy) accepts the users' SSH connections and forwards them to their workspaces.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/ssh-proxy\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the SSH Proxy's version in this release"
  - - "\`proxyProtocol\`"
    - "Expect the PROXY protocol on SSH connections, to get the client's address from a load balancer that sends it. See [PROXY protocol support](/architecture/ssh-proxy/protocol-support#proxy-protocol-support). Default: \`false\`"
  - - "\`serverKey\`"
    - "The SSH host key, a PEM private key; a [secret field](/configuration/helm-charts#secret-fields). With \`secretName\`, \`secretKey\` defaults to \`server_key\`. Without it, the chart generates a new key at every install and upgrade, and SSH clients report a changed host key. Default: \`{}\`"
`} />

#### sshProxy.writerOptions

What the SSH client sees while its workspace starts.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`showProvisionInfo\`"
    - "Print each provisioning event on a line of its own, instead of the progress indicator. Default: \`false\`"
  - - "\`showPulse\`"
    - "Show an animated progress indicator. Default: \`true\`"
  - - "\`showPercentage\`"
    - "Show the progress in percent, next to the indicator of \`showPulse\`. Default: \`true\`"
  - - "\`showErrors\`"
    - "Show errors meant for the user. Default: \`true\`"
  - - "\`showSystemErrors\`"
    - "Show internal errors. Default: \`true\`"
`} />

#### sshProxy.publishSshFailures

Publishes failed SSH authentication attempts over NATS for [SSH Shield](/architecture/ssh-shield). See [IP protection](/architecture/ssh-proxy/ip-protection).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Publish failures. Default: \`false\`"
  - - "\`subject\`"
    - "NATS subject of the failure events. Must match \`sshShield.sshFailures.subject\`. Default: \`ssh.failures\`"
  - - "\`publicIPOnly\`"
    - "Publish only failures from public IP addresses. Default: \`true\`"
`} />

#### sshProxy.recording

Whether SSH sessions are recorded, per channel type. These are defaults: a [session:record](/architecture/authz/domain-ssh#sessionrecord) policy decision overrides them per session. Nothing is recorded without `session.recording.persistentVolumeClaim.install`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`recordShell\`"
    - "Record interactive shells. Default: \`false\`"
  - - "\`recordExec\`"
    - "Record remote command execution. Default: \`false\`"
  - - "\`recordDirectTCPIP\`"
    - "Record port forwarding (direct-tcpip). Default: \`false\`"
`} />

#### sshProxy.loadBalancer

A Service `ssh-external` of type LoadBalancer for SSH. See [Exposing the SSH Proxy](/configuration/basic-configuration/exposing-ssh-proxy).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Create the Service. Default: \`false\`"
  - - "\`annotations\`"
    - "Annotations of the Service, for example settings of the cloud provider. Default: \`{}\`"
  - - "\`port\`"
    - "The Service's SSH port. Default: \`22\`"
`} />

#### sshProxy.nodePort

A Service `ssh-nodeport` of type NodePort for SSH.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Create the Service. Default: \`false\`"
  - - "\`port\`"
    - "The node port for SSH, 30000 to 32767. Default: \`30022\`"
  - - "\`healthPort\`"
    - "A node port for the HTTP health endpoint \`/healthz\`, for the health checks of an external load balancer. See [Health checks](/architecture/ssh-proxy#health-checks). Default: not set"
`} />

### identity

[Identity](/architecture/identity) authenticates users, issues tokens, and manages users, organizations and roles.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/identity\`"
  - - "\`image.tag\`"
    - "Image tag. Default: Identity's version in this release"
`} />

#### identity.jwtIssuer

The JWTs Identity issues. See [Signing](/architecture/identity/tokens#signing).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`expiry\`"
    - "Lifetime of the issued JWTs. Default: \`60m\`"
  - - "\`privateKey\`"
    - "The PEM private key the JWTs are signed with; a [secret field](/configuration/helm-charts#secret-fields). Without it, the chart generates a new key at every install and upgrade, which invalidates the tokens already issued. Default: \`{}\`"
  - - "\`signingMethod\`"
    - "The signing algorithm, \`es256\` (ECDSA P-256) or \`rs256\` (RSA); a secret field. Required with \`privateKey\`. Without it: \`es256\`. Default: \`{}\`"
`} />

#### identity.kubernetes

Kubernetes service account tokens for workspaces. See [Kubernetes credentials](/architecture/identity/credential-helpers#kubernetes-credentials).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`saToken.enabled\`"
    - "Issue service account tokens on demand, through the TokenRequest API. With \`provisioner.injectNamespaces\`, Identity also gets the rights for it in the inject namespaces. Default: \`true\`"
  - - "\`saToken.ttl\`"
    - "Requested token lifetime. Kubernetes requires at least \`10m\`. Default: \`1h\`"
  - - "\`saToken.audiences\`"
    - "Audiences of the issued tokens. Default: \`[https://kubernetes.default.svc.cluster.local]\`"
`} />

#### identity.passwordLockout

Locks a local user's account after failed password sign-ins. The state is kept in NATS; without NATS, there is no lockout.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`maxAttempts\`"
    - "Consecutive failed attempts before the account is locked. Default: \`5\`"
  - - "\`lockDuration\`"
    - "How long the account stays locked. Default: \`15m\`"
`} />

#### identity.smtp

The SMTP relay for password-reset and announcement email. All fields except `enabled` are [secret fields](index.md#secret-fields).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Send email. Without it, or when the relay can't be reached, a password-reset request still reports success, but no email is sent. Default: \`false\`"
  - - "\`host\`"
    - "Relay host. Default: \`{}\`"
  - - "\`port\`"
    - "Relay port. Default: \`{}\`"
  - - "\`username\`"
    - "Relay user. Default: \`{}\`"
  - - "\`password\`"
    - "Relay password. Default: \`{}\`"
  - - "\`from\`"
    - "Sender address. Default: \`{}\`"
`} />

#### identity.passwordReset

Password reset by email for local users, with `apiServer.localProvider.enabled`. The link in the email points to the Console. The tokens are kept in NATS; without NATS, these settings have no effect.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`tokenTTL\`"
    - "How long a reset link stays valid. Default: \`1h\`"
  - - "\`cooldownDuration\`"
    - "Minimum time between two reset emails for the same user. Default: \`60s\`"
`} />

#### identity.announcementEmail

Emails active announcements that have email enabled to the users they target, if the users opted in to announcements by email. Uses the relay of `identity.smtp`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`interval\`"
    - "How often the sender checks for announcements and recipients. Default: \`15m\`"
  - - "\`sendHour\`"
    - "Hour of the day (0 to 23, in \`timezone\`) from which sending may start on an announcement's first day. Default: \`9\`"
  - - "\`timezone\`"
    - "IANA time zone of \`sendHour\` and of the announcements' days. Default: \`UTC\`"
  - - "\`subjects\`"
    - "Email subject per language, chosen by the user's language setting. Other languages fall back to \`en\`. Default: subjects for \`en\` and \`cs\`"
`} />

#### identity.mailRateLimit

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`dailyRecipientCap\`"
    - "Maximum number of email recipients in a trailing 24 hours, password-reset and announcement email together. Set it when the relay is rate-limited. \`0\`: no cap. Default: \`0\`"
`} />

#### identity.roles

Global roles that Identity creates at startup if missing, besides the built-in `admin` and `org-admin`. Existing roles are left untouched. The defaults are `local-standalone` and `local-inject`, which the default policies allow to create workspaces in the k8shell cluster, standalone or injected into existing workloads, and `git-workspace`, which they allow the repositories and git workspaces of the identity providers. With `provisioner.clusters.enabled`, the chart adds `clusters`, `cluster-standalone` and `cluster-inject`, unless they are declared here. See [Roles](/architecture/identity/user-management#roles).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`name\`"
    - "Required. Role name."
  - - "\`description\`"
    - "Description shown in the Console."
`} />

#### identity.organizations

Organizations that Identity creates at startup if missing; none is built in. The default declares one organization, `default`, with the node selector `kubernetes.io/os: linux`. With `organizations.enabled: false`, exactly one organization must be declared. See [organizations](platform-values.md#organizations).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`name\`"
    - "Required. A lowercase DNS label of at most 40 characters. The organization's workspaces run in the namespace \`<provisioner.targetNamespace>-<name>\`."
  - - "\`description\`"
    - "Description, set when the organization is created."
  - - "\`nodeSelectors\`"
    - "Node labels (key and value) that place the workspaces of the organization's users. The keys must be in \`provisioner.nodeSelectorKeys\`, unless that is empty. Set only while the organization has none, so changes made in the Console are kept. Without any, an administrator must set them before the organization's users can start workspaces."
  - - "\`quota\`"
    - "What the organization's running workspaces may use together: \`requestsCpu\`, \`requestsMemory\`, \`limitsCpu\`, \`limitsMemory\` (Kubernetes quantities), \`gpus\` and \`workspaces\`. Set only while the organization has none. Not allowed with \`organizations.defaultNamespace.quota: false\`."
  - - "\`roles\`"
    - "Roles scoped to this organization (\`name\`, \`description\`). \`admin\` and \`org-admin\` are global and can't be declared here."
`} />

#### identity.users

Local users. Each user also gets an onboarding rule that allows it, with its organization, roles and sudo setting. The default declares one user, `admin`, without an SSH key or password. See [Adding Users](/configuration/basic-configuration/adding-users).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`username\`"
    - "Required. Login name."
  - - "\`uid\`"
    - "Required. Linux user ID in workspaces, at least 1."
  - - "\`gid\`"
    - "Required. Linux group ID in workspaces, at least 1."
  - - "\`fullname\`"
    - "Display name. Default: the username"
  - - "\`email\`"
    - "Email address. Default: \`<username>@k8shell\`"
  - - "\`blueprints\`"
    - "Blueprints the user may use; \`*\` for all. Default: all"
  - - "\`sudo\`"
    - "Sudo in the user's workspaces. Default: \`false\`"
  - - "\`shell\`"
    - "Login shell. Not applied yet: every local user gets \`/bin/bash\` ([k8shell#36](https://github.com/k8shell-io/k8shell/issues/36)). Default: \`/bin/bash\`"
  - - "\`roles\`"
    - "Roles, for example \`admin\` or \`local-standalone\`. Default: none"
  - - "\`organization\`"
    - "Required. One of the organizations of \`identity.organizations\`."
  - - "\`password\`"
    - "A bcrypt hash of the password, for sign-in to the Console with \`apiServer.localProvider.enabled\`. A plain string. See [Install with Helm](/installation/helm-install#example-values). Default: empty"
  - - "\`publicKey\`"
    - "SSH public key. A plain string. Default: empty"
`} />

#### identity.onboardRules

Onboarding rules for users of identity providers, seeded at startup: a rule is inserted only if none exists for the same provider, username pattern and organization, so rules changed in the Console are kept. Users that no rule allows are rejected. See [Onboarding rules](/architecture/identity/user-management#onboarding-rules). Default: `[]`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`idp\`"
    - "Required. The provider, for example \`idp.k8shell.io/github\` or \`idp.k8shell.io/google\`, or \`*\` for any provider."
  - - "\`usernamePattern\`"
    - "Required. One username, a comma-separated list of usernames, or \`*\` for anyone."
  - - "\`org\`"
    - "Required. The organization the user is placed in."
  - - "\`action\`"
    - "Required. \`allow\`, \`reject\` or \`waitlist\`."
  - - "\`roles\`"
    - "Roles the user gets when the rule allows them."
  - - "\`sudo\`"
    - "Sudo the user gets when the rule allows them. Default: \`false\`"
  - - "\`priority\`"
    - "Decides between matching rules of the same kind; lower wins. Default: \`0\`"
  - - "\`note\`"
    - "A comment recorded with the rule."
`} />

#### identity.remoteProviders

Additional identity providers running in the cluster that Identity delegates authentication to. The providers this chart installs (`idpGithub`, `idpGoogle`) are added automatically. Default: none.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`address\`"
    - "Required. The provider's gRPC address, \`host:port\`."
  - - "\`serverName\`"
    - "With \`certManager.enabled\`: the provider's Service name. The chart appends \`.<release namespace>.svc\` and verifies the provider's certificate against it."
`} />

### authz

[Authz](/architecture/authz) evaluates the authorization policies.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install Authz. Default: \`true\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/authz\`"
  - - "\`image.tag\`"
    - "Image tag. Default: Authz's version in this release"
  - - "\`policiesConfigMap\`"
    - "Name of an existing ConfigMap whose keys (\`*.rego\` files) replace the chart's default policies. It must hold the complete policy set; start from the chart's \`files/policies/\`. Empty: the chart's ConfigMap \`authz-policies-default\`. See [Policy Domains](/architecture/authz/policy-domains). Default: empty"
  - - "\`defaultPolicy\`"
    - "Rego policy used when no policy file matches. Default: a policy that denies everything"
  - - "\`enrichment.user.timeout\`"
    - "Timeout of each call to Identity for the user data that policies use. Default: \`2s\`"
  - - "\`enrichment.user.cacheTTL\`"
    - "How long fetched user data is reused. Default: \`30s\`"
`} />

#### authz.audit

The audit trail of policy decisions, written to the database.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`retention\`"
    - "How long audit records are kept. Default: \`720h\`"
  - - "\`bufferSize\`"
    - "Records buffered before they are written. When the buffer is full, new records are dropped and a warning is logged. Default: \`2000\`"
  - - "\`flushInterval\`"
    - "Longest time a record waits in the buffer. Default: \`200ms\`"
  - - "\`dedupWindow\`"
    - "Identical decisions within this window are stored as one record with a count. Default: \`30s\`"
`} />

### provisioner

The [Provisioner](/architecture/provisioner) creates, injects and manages workspaces.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/provisioner\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the Provisioner's version in this release"
  - - "\`k8shelld.image.repository\`"
    - "The k8shelld image of the \`base\` blueprint, the agent in every workspace. See [k8shelld](/architecture/provisioner/blueprint#k8shelld). Default: \`ghcr.io/k8shell-io/k8shelld\`"
  - - "\`k8shelld.image.tag\`"
    - "Image tag. Default: k8shelld's version in this release"
  - - "\`targetNamespace\`"
    - "Required. An existing namespace for the Provisioner's own objects, and the prefix of the organization namespaces (\`<targetNamespace>-<organization>\`). At most 22 characters with \`organizations.enabled\`. Default: empty"
  - - "\`blueprintsConfigMap\`"
    - "Name of an existing ConfigMap of blueprint files that replaces the chart's defaults (the ConfigMap \`blueprint-base-files\` with \`base.yaml\` and, with \`includeBlueprintSamples\`, \`samples.yaml\`). It must define the \`base\` template if any blueprint extends it. See [Adding Blueprints](/configuration/basic-configuration/adding-blueprints). Default: empty"
  - - "\`includeBlueprintSamples\`"
    - "Add the sample blueprints (\`samples.yaml\`) to the base blueprints. Only without \`blueprintsConfigMap\`. Default: \`true\`"
  - - "\`blueprintFilesConfigMaps\`"
    - "ConfigMaps with additional blueprint files, mounted next to the defaults. With \`idpGithub.enabled\`, the ConfigMap \`git-blueprints\` is added. File names and blueprint names must be unique across all of them. Default: \`[]\`"
  - - "\`defaultCustomBlueprint\`"
    - "The blueprint used when a git repository defines no custom blueprint. Empty: \`git-dev\` with \`idpGithub.enabled\`, otherwise \`base\`. Default: empty"
  - - "\`credentials\`"
    - "How workspaces use their user's stored credentials when the blueprint doesn't say: \`proxy\` keeps them out of the workspace, \`helpers\` gives them to the tools in it. Empty: \`proxy\`, and \`helpers\` where the [Gateway](#gateway) can't be used. Applies to new workspaces. See [Workspaces and the Gateway](/architecture/gateway/workspaces). Default: empty"
  - - "\`injectNamespaces\`"
    - "Namespaces where workspaces may be injected into existing workloads. Each listed namespace gets a Role; \`*\` allows every namespace, with a ClusterRole. Empty: injection is off. See [Workload Injection](/architecture/provisioner/workload-injection). Default: not set"
  - - "\`injectDevrun.enabled\`"
    - "Hot reload in injected workspaces: the workload's container is wrapped in devrun. See [Hot reload with devrun](/architecture/provisioner/workload-injection#hot-reload-with-devrun). Default: \`true\`"
  - - "\`nodeSelectorKeys\`"
    - "Node label keys whose values are discovered from the nodes and offered as placement options. The node selectors of \`identity.organizations\` may use only these keys. When not empty, the Provisioner gets a ClusterRole to read nodes. \`[]\`: no node discovery. Default: \`[k8shell.io/pool, kubernetes.io/os]\`"
  - - "\`liveResize\`"
    - "Change a running workspace's CPU and memory in place (\`pods/resize\`). This right is beyond Kubernetes' built-in \`admin\` role: set \`false\` when a namespace administrator installs k8shell. Resources then change when a workspace is provisioned again. Default: \`true\`"
  - - "\`nats.provisionBucketTTL\`"
    - "How long provisioning jobs are kept in their NATS key-value bucket. Default: \`48h\`"
  - - "\`extraEnv\`"
    - "Extra environment variables of the Provisioner pod (\`name\`, \`value\`). Reserved names are refused: \`DEFAULT_REGISTRY_HOST\`, \`PRIVATE_REGISTRY_HOST\`, \`PRIVATE_REGISTRY_USERNAME\`, \`PRIVATE_REGISTRY_PASSWORD\`, \`NATS_K8SHELL_PASSWORD\`, \`JWT_SIGNING_METHOD\`, \`DEFAULT_K8SHELLD_IMAGE\`. Default: \`[]\`"
`} />

#### provisioner.orgNamespaces

Not set in the default values. `containerDefaults` gives requests and limits, through a LimitRange, to workspace containers that set none, in the namespaces of organizations with a quota. Kubernetes rejects a pod under a CPU or memory quota unless every container declares that resource; only the resources the quota limits are defaulted.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`containerDefaults.requests.cpu\`"
    - "Default CPU request. Default: \`10m\`"
  - - "\`containerDefaults.requests.memory\`"
    - "Default memory request. Default: \`64Mi\`"
  - - "\`containerDefaults.limits.cpu\`"
    - "Default CPU limit. Default: \`2\`"
  - - "\`containerDefaults.limits.memory\`"
    - "Default memory limit. Default: \`4Gi\`"
`} />

#### provisioner.kubeClient

Not set in the default values. The rate limit of the Provisioner's Kubernetes client.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`qps\`"
    - "Requests per second. Default: \`150\`"
  - - "\`burst\`"
    - "Burst of requests. Default: \`300\`"
`} />

#### provisioner.schedule

How workspace run schedules are read and enforced. See [Schedules](/architecture/provisioner/provisioning-flow#schedules) and the blueprint's [schedule](/architecture/provisioner/blueprint#schedule).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enforcement\`"
    - "\`enforce\`, \`dry-run\` or \`off\`: whether the Provisioner warns, stops and deletes workspaces whose schedule has ended, only logs it, or does nothing. See [Schedules](/architecture/provisioner/provisioning-flow#schedules). Default: \`enforce\`"
  - - "\`interval\`"
    - "How often schedules are checked, for example \`1m\`, at least \`1s\`. Empty: \`30s\`. Default: empty"
  - - "\`timezone\`"
    - "IANA time zone, for example \`Europe/Prague\`, for schedule times without an offset, unless the blueprint sets its own. Empty: the Provisioner's local zone, UTC in the container. Default: empty"
  - - "\`forceStartDuration\`"
    - "How long a force-started workspace whose schedule has ended may run, when the start names no expiry, for example \`2h\`. Empty: \`1h\`. Default: empty"
`} />

#### provisioner.nodeUsage

The node usage view in the Console (Performance, Node usage). Each flag adds the cluster-wide rules it needs to the Provisioner's ClusterRole. If a permission is missing anyway, the Provisioner logs a warning and leaves that part out.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "The nodes with their allocatable CPU and memory, and the requests, limits and usage of the workspaces on each. Needs list on nodes. Default: \`false\`"
  - - "\`nodeMetrics\`"
    - "Each node's usage, and so the usage of the other pods (\`metrics.k8s.io\`). Default: \`false\`"
  - - "\`otherPods\`"
    - "The requests and limits of the pods that aren't workspaces, so that a node's requested share is complete. Needs list on pods in all namespaces. Default: \`false\`"
  - - "\`gpuMetrics.enabled\`"
    - "GPU usage from HAMi's vGPU monitor; GPU capacity and allocations are shown without it. The Provisioner finds the monitor pods through the EndpointSlices of the monitor Service and gets a Role in \`gpuMetrics.namespace\` to list them. Default: \`false\`"
  - - "\`gpuMetrics.namespace\`"
    - "HAMi's namespace. Default: \`hami-system\`"
  - - "\`gpuMetrics.service\`"
    - "HAMi's monitor Service. Default: \`hami-device-plugin-monitor\`"
  - - "\`gpuMetrics.port\`"
    - "Port of the monitor pods. \`0\`: the EndpointSlice's port. Default: \`0\`"
  - - "\`gpuMetrics.path\`"
    - "Metrics path. Default: \`/metrics\`"
`} />

#### provisioner.gpu

GPUs for workspaces. Blueprints request them with `resources.gpu`, see [Resources](/architecture/provisioner/blueprint#resources), and the Provisioner maps the request to the extended resources, tolerations and node selector below. The defaults match HAMi.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Turn on GPU support. \`false\`: blueprints that request GPUs are rejected. Default: \`false\`"
  - - "\`resources.count\`"
    - "Extended resource that counts GPUs. Default: \`nvidia.com/gpu\`"
  - - "\`resources.memory\`"
    - "Extended resource for GPU memory in MiB. Empty: blueprints can't set \`gpu.memory\`. Default: \`nvidia.com/gpumem\`"
  - - "\`resources.cores\`"
    - "Extended resource for the compute share in percent. Empty: blueprints can't set \`gpu.cores\`. Default: \`nvidia.com/gpucores\`"
  - - "\`tolerations\`"
    - "Added to the pod of a workspace with a GPU. Default: a toleration of the taint \`nvidia.com/gpu\` (\`Exists\`, \`NoSchedule\`)"
  - - "\`nodeSelector\`"
    - "Added to the node selection of a workspace with a GPU; it wins over the organization's node selector for the same key. Default: \`{}\`"
`} />

#### provisioner.defaultRegistry

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`host\`"
    - "The registry of blueprint images given without a registry host. A plain string. See [Default registry](/configuration/workspaces/container-images#default-registry). Default: empty"
`} />

#### provisioner.privateRegistry

Credentials for pulling workspace images from a private registry. The Provisioner creates the image pull secret in the workspace namespaces, see [Registry credentials](/architecture/provisioner/standalone-pod#registry-credentials) and [Private registry](/configuration/workspaces/container-images#private-registry).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Use the private registry. Default: \`false\`"
  - - "\`host\`"
    - "Registry host; a [secret field](/configuration/helm-charts#secret-fields). Default: \`{}\`"
  - - "\`username\`"
    - "Registry user; a secret field. Default: \`{}\`"
  - - "\`password\`"
    - "Registry password; a secret field. Default: \`{}\`"
  - - "\`cert\`"
    - "CA certificate of the registry (PEM), for a registry with a self-signed or internal certificate; a secret field. See [Registry with a private CA](/configuration/workspaces/container-images#registry-with-a-private-ca). Default: \`{}\`"
`} />

#### provisioner.shells

Shell sessions in workspaces. See [Session detach and attach](/architecture/workspace/process-management#session-detach-and-attach).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`allowSessionDetach\`"
    - "Clients may detach from shell sessions and attach to them again. The Console's terminal needs it. Default: \`true\`"
  - - "\`detachedTTL\`"
    - "How long a detached session is kept before it is ended. Default: \`30m\`"
  - - "\`allowUnlimittedTTL\`"
    - "Clients may keep detached sessions without a time limit. Default: \`false\`"
`} />

#### provisioner.saToken

The Kubernetes credential helper in workspaces. See [Kubernetes credentials](/architecture/identity/credential-helpers#kubernetes-credentials).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Turn on the credential helper, which gets service account tokens from Identity. Default: \`true\`"
  - - "\`cacheTokens\`"
    - "Cache the tokens to save calls. Default: \`false\`"
`} />

#### provisioner.clusters

Users' own Kubernetes clusters. See [Clusters](/configuration/clusters/) and [Machines](/configuration/clusters/machines).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Turn on clusters. Needs Kamaji in the cluster; without it the Provisioner keeps them off and logs a warning. Default: \`false\`"
  - - "\`maxPerUser\`"
    - "Clusters a user may have at a time. Default: \`1\`"
  - - "\`agentSecret\`"
    - "Secret in the release namespace with the Provisioner's client certificate for the host agents: \`tls.crt\`, \`tls.key\`, and \`ca.crt\`, the agents' CA. Default: \`hostagent-client\`"
  - - "\`agentIssuer.kind\`, \`agentIssuer.name\`"
    - "The cert-manager issuer that signs the agents' certificates when they enrol and renew: a \`ClusterIssuer\` or an \`Issuer\` in the release namespace, of the CA in \`agentSecret\`'s \`ca.crt\`. Without a name, machines can't enrol. Default: \`ClusterIssuer\`, no name"
  - - "\`agentIssuer.duration\`"
    - "How long the agents' certificates are valid, at least \`1h\`; they are renewed when a third is left. Default: \`2160h\`"
  - - "\`controlPlane.address\`"
    - "IP of a k8shell cluster node at which the machines reach the control planes' NodePorts. Never a public address."
  - - "\`controlPlane.nodePortRange\`"
    - "NodePorts the control planes use, \`min-max\`. Each cluster takes two."
  - - "\`controlPlane.dataStore\`"
    - "Kamaji DataStore for the control planes. Empty: Kamaji's default."
  - - "\`images\`"
    - "Node image per Kubernetes version, for example \`v1.35.11: <registry>/cluster-node:v1.35.11\`."
  - - "\`dnsServers\`"
    - "DNS servers of the worker nodes. Empty: the machines' own."
  - - "\`reconcileInterval\`"
    - "How often clusters are reconciled. Default: \`30s\`"
  - - "\`workerRestartAfter\`"
    - "A worker that stays stopped, or whose node stays not ready, this long is restarted. Default: \`5m\`"
  - - "\`workerReplaceAfter\`"
    - "A restarted worker that still isn't healthy this long after is replaced by a new one, and its disk is lost. Default: \`5m\`"
  - - "\`plans\`"
    - "Global plans users create clusters from, the same in every organization and read-only in the Console; each organization sets who may use them and can add plans of its own. See [Plans](/configuration/clusters/plans#plans). Default: \`[]\`"
  - - "\`ingress.enabled\`"
    - "Give the owner's workspaces and browser access to each cluster's ingress controller. Needs a worker block on the machine. Default: \`true\`"
  - - "\`ingress.nodePort\`"
    - "The NodePort at which the plans' add-ons expose the ingress controller's HTTP port. Default: \`30080\`"
  - - "\`workspaces.enabled\`"
    - "Let owners run workspaces in their clusters, standalone or injected. See [Workspaces in clusters](/configuration/clusters/workspaces). Default: \`false\`"
  - - "\`workspaces.apiServerURL\`"
    - "Where \`k8shelld\` in a cluster reaches the API Server, as the workers reach it: usually the Console's HTTPS URL. Empty: without the API Server."
  - - "\`workspaces.apiServerCA\`"
    - "PEM CA bundle trusted for \`apiServerURL\` besides the system's, for a certificate from a private CA."
  - - "\`workspaces.apiServerAddress\`"
    - "IPv4 address of \`apiServerURL\`'s host as the workers reach it, for an installation at a private address. Needs \`apiServerURL\`."
  - - "\`workspaces.accessCallers\`"
    - "Service accounts in the release namespace that may connect to workspaces in clusters. Default: \`[]\`, the SSH Proxy and the API Server"
`} />

### frontend

The Console, the web UI of k8shell. See [Console](/user-guide/console-tour).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the Console. Default: \`true\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/frontend\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the Console's version in this release"
  - - "\`scheme\`"
    - "\`http\` or \`https\`, the scheme the Console is reached with. Also used for links, such as the one in password-reset email. Default: \`http\`"
  - - "\`host\`"
    - "Hostname of the Console and the API. Workspace apps are served on its subdomains (\`<port>--<workspace>.<host>\`). Default: \`localtest.me\`"
  - - "\`features.navigation\`"
    - "The Console's sidebar: \`off\`, \`short\` (icons only) or \`full\` (icons and labels). Default: \`full\`"
`} />

#### frontend.sessionCookie

The Console's session cookie, by default `k8shell-session`. The API Server sets it for the domain `.<frontend.host>`. See [Session lifetime](/architecture/api-server/authentication#session-lifetime).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`name\`"
    - "Cookie name. Change it when this k8shell runs where another k8shell's cookie also arrives, for example inside a cluster behind the other k8shell's browser route. Default: \`k8shell-session\`"
  - - "\`secure\`"
    - "Set the \`Secure\` flag, for \`https\`. Default: \`false\`"
  - - "\`httpOnly\`"
    - "Set the \`HttpOnly\` flag. Default: \`true\`"
  - - "\`sameSite\`"
    - "SameSite policy: \`Strict\`, \`Lax\` or \`None\`. Default: \`Strict\`"
  - - "\`maxAgeSeconds\`"
    - "Cookie lifetime in seconds. Default: \`86400\`"
  - - "\`path\`"
    - "Cookie path. \`/\` lets the cookie also reach the workspace apps on the subdomains. Default: \`/\`"
`} />

### apiServer

The [API Server](/architecture/api-server) serves the REST API of the Console and the CLI, and the web proxy to workspace apps. It requires the Session Service and NATS.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the API Server. Default: \`true\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/api-server\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the API Server's version in this release"
  - - "\`logging.requestHeaders\`"
    - "Log the headers of HTTP requests. Default: \`false\`"
  - - "\`logging.responseHeaders\`"
    - "Log the headers of HTTP responses. Default: \`false\`"
  - - "\`localProvider.enabled\`"
    - "Password sign-in to the Console for local users (\`identity.users\` with a \`password\`), and password reset by email. Default: \`false\`"
  - - "\`infraVersionsConfigMap\`"
    - "Name of an existing ConfigMap with the versions of the infrastructure services, such as PostgreSQL and NATS, that the API Server reports. Empty: the chart's \`k8shell-infra-versions\`, with the versions of the PostgreSQL and NATS it installs. Default: empty"
`} />

#### apiServer.workspaces

The hosts in the connection strings the API Server builds for workspaces.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`sshDomain\`"
    - "The domain of the workspaces' SSH and VS Code Remote connection strings: the host users reach the SSH Proxy at. See [Host and port](/user-guide/workspaces/connecting/#host-and-port). Default: \`app.k8shell.dev\`"
  - - "\`frontendHost\`"
    - "The Console's origin, scheme and host, for example \`https://k8shell.example.com\`. A failed request to a workspace app redirects there, and its host name is the domain workspace apps are served under. Default: \`https://app.k8shell.dev\`"
`} />

#### apiServer.gitProxy

The [git proxy](/architecture/api-server/access#git-proxy) connects only to public addresses unless you allow others.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`allowedCIDRs\`"
    - "Internal networks of git servers it may connect to, for example \`[10.20.0.0/24]\`. Default: \`[]\`"
`} />

### gateway

The [Gateway](/architecture/gateway/) adds the users' stored credentials to the requests of their workspaces. It requires the API Server and NATS. Without it, workspaces use the credential helpers unless `credentials` says `proxy`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the Gateway. Default: \`true\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/gateway\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the Gateway's version in this release"
  - - "\`git.allowedCIDRs\`"
    - "Internal networks of git servers it may connect to, for example \`[10.20.0.0/24]\`. Default: \`[]\`"
  - - "\`registry.allowedCIDRs\`"
    - "Internal networks of container registries it may connect to. Default: \`[]\`"
  - - "\`httpProxy.allowedCIDRs\`"
    - "Internal networks of the APIs of HTTP credentials it may connect to. Default: \`[]\`"
`} />

#### gateway.redirect

The [redirect with Cilium](/architecture/gateway/workspaces#with-cilium), which every program in a workspace can use and HTTP credentials need. It needs Cilium as the cluster's network, with its Envoy configuration turned on (Cilium's Helm value `envoyConfig.enabled: true`; `envoy.enabled: true` is recommended), and cluster-wide objects; see [Permissions](/installation/permissions). Workspaces use it from the next time they are created.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Redirect the workspaces' connections. Default: \`false\`"
  - - "\`caSecretName\`"
    - "An existing Secret with the certificate authority of the Gateway (\`tls.crt\`, \`tls.key\`), self-signed. Empty: the chart makes one and keeps it across upgrades. Set it when a tool only renders the chart, such as Argo CD, or each sync makes a new one. Default: empty"
  - - "\`kubernetesPort\`"
    - "The port of the Kubernetes API servers themselves, not of their Service. Default: \`6443\`"
`} />

### session

The [Session Service](/architecture/session) keeps the state of terminal sessions and stores recordings. It requires PostgreSQL and NATS.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install the Session Service. Default: \`true\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/session\`"
  - - "\`image.tag\`"
    - "Image tag. Default: the Session Service's version in this release"
`} />

#### session.janitor

Ends sessions that stopped sending updates, for example when a client was killed. See [Janitor](/architecture/session/session-store#janitor).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`ttl\`"
    - "A session without updates for this long is ended. Default: \`5m\`"
  - - "\`interval\`"
    - "How often the janitor runs. Default: \`1m\`"
  - - "\`batchSize\`"
    - "Maximum number of sessions ended per run. Default: \`100\`"
`} />

#### session.recording

Recordings of terminal sessions. See [Session Recording](/architecture/session/recording).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Not read by the chart: recording is turned on by \`persistentVolumeClaim.install\` ([k8shell#37](https://github.com/k8shell-io/k8shell/issues/37)). Default: \`false\`"
  - - "\`gzip\`"
    - "Compress asciinema recordings (\`.cast.gz\`); pcap-ng files are never compressed. Default: \`false\`"
`} />

#### session.recording.persistentVolumeClaim

The volume of the recordings, shared by all Session Service pods.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`install\`"
    - "Create the PVC \`pvc-session-recording\` (ReadWriteMany) and turn recording on. Default: \`false\`"
  - - "\`storageClassName\`"
    - "StorageClass of the PVC; it must support ReadWriteMany. Empty: the cluster's default StorageClass. Default: empty"
  - - "\`size\`"
    - "Size of the PVC. Default: \`10Gi\`"
  - - "\`annotations\`"
    - "Annotations of the PVC. Default: \`{}\`"
`} />

### sshShield

[SSH Shield](/architecture/ssh-shield) bans IP addresses after repeated failed SSH authentication. It receives the failures that the SSH Proxy publishes with `sshProxy.publishSshFailures.enabled`, and requires NATS.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Install SSH Shield. Default: \`false\`"
  - - "\`replicas\`"
    - "Number of pods. Default: \`1\`"
  - - "\`image.repository\`"
    - "Image repository. Default: \`ghcr.io/k8shell-io/ssh-shield\`"
  - - "\`image.tag\`"
    - "Image tag. Default: SSH Shield's version in this release"
  - - "\`sshFailures.subject\`"
    - "NATS subject of the failure events. Must match \`sshProxy.publishSshFailures.subject\`. Default: \`ssh.failures\`"
`} />

#### sshShield.blocker

When an IP address is banned, and for how long. See [Blocking](/architecture/ssh-shield/blocking).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`window\`"
    - "Sliding window in which failures from the same IP address are counted. Default: \`5m\`"
  - - "\`threshold\`"
    - "Failures within the window that trigger a ban. Default: \`4\`"
  - - "\`decreasingThreshold\`"
    - "Lower the threshold of an IP address by one with each ban, down to one. Default: \`true\`"
  - - "\`idleCleanup\`"
    - "State of an IP address without failures for this long is removed. Default: \`12h\`"
  - - "\`banSchedule\`"
    - "Ban durations for the first, second and further bans; the last entry applies to all later bans. Default: \`[1m, 5m, 15m, 1h, 6h, 24h, 72h]\`"
  - - "\`maxIPState\`"
    - "Maximum number of IP addresses tracked. Beyond it, the entries seen longest ago are removed. Default: \`100000\`"
  - - "\`gcInterval\`"
    - "How often expired state is removed. Default: \`10m\`"
  - - "\`whitelist\`"
    - "CIDR ranges that are never banned. Default: \`[]\`"
`} />

#### sshShield.stateStore

Where the state of each IP address is kept.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`type\`"
    - "\`nats-kv\`: a NATS key-value bucket, shared by all replicas and kept across restarts. \`memory\`: in the process, per replica, lost on restart. Default: \`nats-kv\`"
  - - "\`bucket\`"
    - "The bucket of \`nats-kv\`, created if missing. Default: \`ssh-shield-state\`"
`} />

#### sshShield.plugins

The firewall plugins that apply the bans, keyed by plugin type. The default configures [nfgate](/architecture/ssh-shield/nfgate), which needs `authKey`: with `sshShield.enabled`, the chart stops without it.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`nfgate.address\`"
    - "gRPC address of nfgate. Default: \`localhost:9090\`"
  - - "\`nfgate.tls\`"
    - "Use TLS for the connection to nfgate. Default: \`false\`"
  - - "\`nfgate.dialTimeout\`"
    - "Longest wait when connecting to nfgate. Default: \`5s\`"
  - - "\`nfgate.authKey\`"
    - "Required. The shared key sent as a bearer token in every call; it must match nfgate's \`authKey\`. A [secret field](/configuration/helm-charts#secret-fields). Default: \`{}\`"
`} />
