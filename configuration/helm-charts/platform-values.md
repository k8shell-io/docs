---
sidebar_position: 2
title: Platform Values
---

# Platform Values

These values configure the platform as a whole: the registry of the chart's images, TLS, organizations, the ingress, the license, PostgreSQL and NATS. Fields marked as secret fields take a value or a Secret reference, see [Secret fields](index.md#secret-fields).

### imageRegistry

A private registry for the images of the chart's pods. The chart creates an image pull secret for it and adds it to every pod it runs: the k8shell services and the `simple` PostgreSQL. It doesn't change the image repositories, so point each `image.repository` at the registry as well. Workspaces pull their images, k8shelld included, with [provisioner.privateRegistry](service-values.md#provisionerprivateregistry).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`host\`"
    - "Registry host. Empty: no image pull secret. Default: empty"
  - - "\`username\`"
    - "Registry user. With \`password\`, the chart creates the pull secret \`<release>-regcred\`. Set either \`username\` and \`password\`, or \`existingSecret\`. Default: empty"
  - - "\`password\`"
    - "Registry password. Default: empty"
  - - "\`existingSecret\`"
    - "Name of an existing pull secret (type \`kubernetes.io/dockerconfigjson\`) to use instead of \`username\` and \`password\`. Used only with \`host\`. Default: empty"
`} />

### authEnabled

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`authEnabled\`"
    - "The services require a Kubernetes service account token from their callers on every gRPC call. See [Service-to-service authorization](/architecture/overview/security#service-to-service-authorization--kubernetes-projected-tokens). Default: \`true\`"
`} />

### tokenExpiration

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`tokenExpiration\`"
    - "Lifetime, in seconds, of the projected service account tokens the services call each other with. Kubernetes requires at least 600. Default: \`600\`"
`} />

### grpc

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`roundRobin\`"
    - "Client-side load balancing of gRPC calls between the services: the services' gRPC Services are headless, and clients spread their calls over all pods. Default: \`true\`"
`} />

### certManager

TLS between the services, for the workspaces, and for the web host, with certificates from [cert-manager](https://cert-manager.io). cert-manager and a ClusterIssuer must already be installed. Without it, the services talk to each other in plaintext. See [Transport security](/architecture/overview/security#transport-security--tls-and-certificate-management).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Issue TLS certificates with cert-manager. Default: \`false\`"
  - - "\`issuer.name\`"
    - "The issuer of the service and workspace certificates. Default: \`vault-root-issuer\`"
  - - "\`issuer.kind\`"
    - "Must be \`ClusterIssuer\`: workspace certificates are issued in the organization namespaces. Default: \`ClusterIssuer\`"
  - - "\`duration\`"
    - "Lifetime of the service and workspace certificates. Default: \`24h\`"
  - - "\`renewBefore\`"
    - "How long before expiry cert-manager renews them. Default: \`12h\`"
  - - "\`ingressIssuer.name\`"
    - "A separate issuer for the web host's certificate (\`frontend.host\` and \`*.frontend.host\`), for example a public ACME issuer. That certificate then keeps the issuer's own lifetime; \`duration\` and \`renewBefore\` don't apply. Empty: \`issuer\`. Default: empty"
  - - "\`ingressIssuer.kind\`"
    - "\`ClusterIssuer\`, or \`Issuer\` in the release namespace. Default: \`ClusterIssuer\`"
`} />

### ingress

The Ingresses of the Console and the API serve `frontend.host` and its subdomains. They use the TLS Secret `ingress-tls`, which cert-manager issues with `certManager.enabled`, and carry annotations for ingress-nginx.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`className\`"
    - "The IngressClass of the Ingresses. The cluster's ingress controller must serve it; the chart installs none. Default: \`k8shell-ingress\`"
`} />

### organizations

Several organizations, each with its own workspace namespace, or a single one. The organizations themselves are declared in [identity.organizations](service-values.md#identityorganizations). See [Tenant isolation](/architecture/overview/security#tenant-isolation--organizations) and [Permissions and Minimal Installations](/installation/permissions).

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "\`true\`: each organization's workspaces run in the namespace \`<provisioner.targetNamespace>-<organization>\`, which the Provisioner creates, labels and deletes; this needs cluster-wide RBAC. \`false\`: a single organization, the only entry of \`identity.organizations\`, with its workspaces in \`defaultNamespace.name\` and namespaced RBAC only. No organization can be added then. Default: \`true\`"
  - - "\`defaultNamespace.name\`"
    - "With \`enabled: false\`: the workspace namespace of the single organization. It may be \`provisioner.targetNamespace\`. Empty: \`<provisioner.targetNamespace>-<organization>\`. Default: empty"
  - - "\`defaultNamespace.create\`"
    - "With \`enabled: false\`: \`true\` creates the namespace. It is kept on uninstall, so its workspaces survive, and labelled like an organization namespace, so it is adopted when organizations are turned on later. \`false\`: the namespace must exist. Default: \`true\`"
  - - "\`defaultNamespace.quota\`"
    - "With \`enabled: false\`: allow an organization quota (a ResourceQuota and a LimitRange in the namespace). \`false\`: no quota, and the Provisioner's Role holds nothing beyond Kubernetes' built-in \`admin\` role, so that a namespace administrator can install k8shell. Default: \`true\`"
`} />

### license

The license lifts the free tier's limits, see [Licensing](/licensing). Administrators can also upload it in the Console; Identity stores it. The token set here only seeds it.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`token\`"
    - "The license token, a [secret field](/configuration/helm-charts#secret-fields); with \`secretName\`, \`secretKey\` defaults to \`LICENSE\`. Identity imports a token once per content, if there is no license yet or this one was issued later than the stored one. A license uploaded in the Console since is kept until the token changes. Default: \`{}\`"
  - - "\`force\`"
    - "Import a changed token even if it was issued before the stored license, for example to go back to an older license. Still once per content. Default: \`false\`"
  - - "\`hosts\`"
    - "The hostnames the installation is reached at. A license bound to hosts must cover all of them. Empty: \`frontend.host\`. Default: \`[]\`"
  - - "\`checkInterval\`"
    - "How often Identity and the Provisioner evaluate the license again, for expiry or a changed token. Default: \`1m\`"
`} />

### postgresql

The database of Identity, the Session Service, the Provisioner, Authz and the identity providers. `mode` decides who runs it.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Connect the services to PostgreSQL. The Session Service and the identity providers require it. Default: \`true\`"
  - - "\`mode\`"
    - "\`simple\`: the chart runs one PostgreSQL instance (a StatefulSet with one pod), without high availability or built-in backups. \`cnpg\`: the chart creates a CloudNativePG Cluster with failover; the CloudNativePG operator must be installed. \`external\`: an existing server at \`host\` and \`port\`; nothing is installed. Default: \`simple\`"
  - - "\`host\`"
    - "Database host. With \`simple\` and \`cnpg\`, it must be the chart's Service \`db-postgresql\`. Default: \`db-postgresql\`"
  - - "\`port\`"
    - "Database port. Default: \`5432\`"
  - - "\`database\`"
    - "Database name; \`simple\` creates it. Default: \`postgres\`"
  - - "\`username\`"
    - "Required. The database user of the k8shell services, a [secret field](/configuration/helm-charts#secret-fields). \`simple\` creates this user as the superuser; \`cnpg\` expects the superuser \`postgres\` (see \`cnpg.superuserSecret\`). Default: \`{}\`"
  - - "\`password\`"
    - "Required. Its password, a secret field. Default: \`{}\`"
  - - "\`resources\`"
    - "Resource requests and limits of the database pods (\`simple\` and \`cnpg\`). Default: \`{}\`"
`} />

#### postgresql.simple

The single instance of `mode: simple`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`image.repository\`"
    - "PostgreSQL image. Default: \`postgres\`"
  - - "\`image.tag\`"
    - "Image tag. Default: \`18\`"
  - - "\`persistence.enabled\`"
    - "Keep the data on a PersistentVolumeClaim. \`false\`: an emptyDir; the data is lost when the pod is deleted. Default: \`true\`"
  - - "\`persistence.existingClaim\`"
    - "An existing PVC to use instead of the one the chart creates. Default: empty"
  - - "\`persistence.storageClassName\`"
    - "StorageClass of the chart's PVC \`data-db-postgresql\`, which \`helm uninstall\` keeps. Empty: the cluster's default StorageClass. Default: empty"
  - - "\`persistence.size\`"
    - "Size of the PVC. Default: \`10Gi\`"
  - - "\`persistence.annotations\`"
    - "Annotations of the PVC. Default: \`{}\`"
  - - "\`nodeSelector\`, \`tolerations\`, \`affinity\`"
    - "Node selection for the database pod, whose volume may be node-local. Default: none"
`} />

#### postgresql.cnpg

The CloudNativePG Cluster `db-postgresql` of `mode: cnpg`. The chart creates a Service `db-postgresql` to its primary.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`instances\`"
    - "Number of PostgreSQL instances. Default: \`3\`"
  - - "\`imageName\`"
    - "PostgreSQL image of the Cluster. Empty: the operator's default. Default: empty"
  - - "\`superuserSecret\`"
    - "A \`kubernetes.io/basic-auth\` Secret with the username \`postgres\` and the password of \`postgresql.password\`, created outside the chart. Default: \`db-postgresql-superuser\`"
  - - "\`storage.storageClassName\`"
    - "StorageClass of the instances' volumes. Empty: the cluster's default StorageClass. Default: empty"
  - - "\`storage.size\`"
    - "Volume size per instance. Default: \`20Gi\`"
  - - "\`podAntiAffinityType\`"
    - "\`preferred\` spreads the instances over nodes when possible, \`required\` insists. Default: \`preferred\`"
  - - "\`parameters\`"
    - "\`postgresql.conf\` parameters. Default: \`{}\`"
  - - "\`synchronous\`"
    - "Synchronous replication, for example \`{ method: any, number: 1 }\` for quorum replication. Empty: asynchronous replicas. Default: \`{}\`"
  - - "\`bootstrap\`"
    - "Replaces the default bootstrap (\`initdb\`), for example with \`initdb.import\` or \`recovery\`. Default: \`{}\`"
  - - "\`externalClusters\`"
    - "The Cluster's external clusters, for example the source of an import or a recovery. Default: \`[]\`"
`} />

#### postgresql.nodePort

An additional NodePort Service `np-postgresql` to the primary, in modes `simple` and `cnpg`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Create the NodePort Service. Default: \`false\`"
  - - "\`port\`"
    - "The node port. Required with \`enabled\`. Default: empty"
`} />

### nats

NATS, the message broker and key-value store of the services. The chart installs a NATS server unless `install` is `false`.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`enabled\`"
    - "Connect the services to NATS. The API Server, the Session Service and SSH Shield require it; Identity's password lockout and password reset have no effect without it. Default: \`true\`"
  - - "\`install\`"
    - "Install the NATS server with the chart, configured under \`natsServer\`. \`false\`: use an existing server at \`host\` and \`port\`. Default: \`true\`"
  - - "\`host\`"
    - "NATS host. Default: \`nats\`"
  - - "\`port\`"
    - "NATS port. Default: \`4222\`"
  - - "\`username\`"
    - "The user the k8shell services connect as. With \`install\`, it is defined in the \`auth.conf\` of \`natsServer\`. Default: \`k8shell-service\`"
  - - "\`password\`"
    - "Required. Its password, a [secret field](/configuration/helm-charts#secret-fields). With \`install\`, the NATS server reads it from the same Secret: with \`value\`, the chart's Secret \`int-nats\`, which is the \`natsServer\` default; with \`secretName\`, set \`natsServer.container.env.NATS_K8SHELL_PASSWORD\` to the same Secret and key. The chart checks that they match. Default: \`{}\`"
`} />

### natsServer

Values of the official [NATS chart](https://github.com/nats-io/k8s/tree/main/helm/charts/nats), version 1.3.14, used with `nats.install`. The chart sets the values below; any other value of the NATS chart can be added. The defaults run a cluster of 3 servers with JetStream: the k8shell services create JetStream key-value buckets with 3 replicas, which a single server refuses.

<StandardInlineTable data={`
columns:
  - header: Field
    width: 260px
  - header: Description
rows:
  - - "\`fullnameOverride\`"
    - "Name of the NATS objects, including the Service that \`nats.host\` points to. Default: \`nats\`"
  - - "\`container.image.repository\`"
    - "NATS server image. Default: \`nats\`"
  - - "\`container.image.tag\`"
    - "Image tag. Default: \`2.11.9-alpine\`"
  - - "\`container.env.NATS_K8SHELL_PASSWORD\`"
    - "Where the server reads the services' password (\`valueFrom.secretKeyRef\`). Must be the Secret and key of \`nats.password\`. Default: Secret \`int-nats\`, key \`NATS_K8SHELL_PASSWORD\`"
  - - "\`config.cluster.enabled\`"
    - "Run a NATS cluster. Default: \`true\`"
  - - "\`config.cluster.replicas\`"
    - "Number of servers. Default: \`3\`"
  - - "\`config.merge\`"
    - "Includes \`auth.conf\` in the server configuration. Default: \`$include: auth.conf\`"
  - - "\`config.jetstream.enabled\`"
    - "Turn on JetStream. Default: \`true\`"
  - - "\`config.jetstream.fileStore.pvc.size\`"
    - "Size of each server's JetStream volume. Default: \`10Gi\`"
  - - "\`config.jetstream.fileStore.pvc.storageClassName\`"
    - "StorageClass of the JetStream volumes. Default: not set, the cluster's default StorageClass"
  - - "\`configMap.merge.data\`"
    - "Holds \`auth.conf\`, which defines the user \`k8shell-service\` with the password from \`NATS_K8SHELL_PASSWORD\`, allowed to publish and subscribe on all subjects."
  - - "\`natsBox.enabled\`"
    - "Install nats-box, a pod with NATS client tools. Default: \`true\`"
  - - "\`statefulSet.merge.spec.persistentVolumeClaimRetentionPolicy.whenDeleted\`"
    - "\`Delete\`: the JetStream volumes are deleted with the StatefulSet, for example on \`helm uninstall\`. Default: \`Delete\`"
`} />
