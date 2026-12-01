---
sidebar_position: 9
title: TLS and cert-manager
---

# TLS and cert-manager

With [cert-manager](https://cert-manager.io), k8shell's services talk to each other over gRPC with TLS, and the Console and the API get a certificate for their host. cert-manager is optional, but recommended for every installation. The chart doesn't install it. For the security model, see [Transport security](/architecture/overview/security#transport-security--tls-and-certificate-management).

## Enabling TLS

:::NumberedList
* **Install cert-manager.** Follow the [cert-manager installation](https://cert-manager.io/docs/installation/).
* **Create a ClusterIssuer for the services.** It must sign with a CA of yours, for example cert-manager's [CA issuer](https://cert-manager.io/docs/configuration/ca/) or a [Vault issuer](https://cert-manager.io/docs/configuration/vault/). The services trust each other through this CA.
* **Choose the issuer of the web host.** By default the same issuer also signs the certificate of the Console's host. For a certificate browsers trust, name a second issuer, for example a public ACME issuer, in `certManager.ingressIssuer`.
* **Set the values.** Turn on `certManager.enabled`, name the issuers, and set the Console to HTTPS.
:::

```yaml
certManager:
  enabled: true
  issuer:
    name: k8shell-ca          # signs the service certificates
    kind: ClusterIssuer
  duration: 24h
  renewBefore: 12h
  ingressIssuer:
    name: letsencrypt-dns     # signs the web host's certificate; empty: issuer above
    kind: ClusterIssuer

frontend:
  scheme: https
  host: k8shell.example.com
  sessionCookie:
    secure: true
```

`certManager.issuer.kind` must be `ClusterIssuer`: the Provisioner requests the certificates of workspaces in the organizations' namespaces, and of injected workspaces in the workload's namespace, where a namespaced Issuer doesn't exist. The chart stops with an error for any other kind.

A simple CA for the services can be built with cert-manager alone:

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: selfsigned
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: k8shell-ca
  namespace: cert-manager
spec:
  isCA: true
  commonName: k8shell-ca
  secretName: k8shell-ca
  issuerRef:
    name: selfsigned
    kind: ClusterIssuer
---
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: k8shell-ca
spec:
  ca:
    secretName: k8shell-ca
```

A CA ClusterIssuer reads its Secret from cert-manager's cluster resource namespace, `cert-manager` by default.

## The certificates

<StandardInlineTable data={`
columns:
  - header: Certificate
    width: 200px
  - header: Issuer
    width: 200px
  - header: Covers
rows:
  - - "Service certificates, Secrets \`<service>-tls\`"
    - "\`certManager.issuer\`"
    - "The gRPC server of each service: Identity, Authz, the Provisioner, the Session service, the SSH Proxy (with the Session service), SSH Shield and the identity providers. Names \`<service>\`, \`<service>.<namespace>.svc\` and \`<service>.<namespace>.svc.cluster.local\`."
  - - "Workspace certificates, Secrets \`<workspace>-tls\`"
    - "\`certManager.issuer\`"
    - "The gRPC server of \`k8shelld\` in each workspace. The Provisioner creates the Certificate with the workspace and deletes it with the workspace."
  - - "CA publisher, Secret \`k8shell-cluster-ca\`"
    - "\`certManager.issuer\`"
    - "Not used for a server. Its \`ca.crt\` is the CA that every client trusts, including the API Server, which has no gRPC server of its own."
  - - "Web host, Secret \`ingress-tls\`"
    - "\`certManager.ingressIssuer\`, or \`certManager.issuer\` when its name is empty"
    - "\`frontend.host\` and \`*.frontend.host\`: the Console, the API, and the workspace apps and web proxy on subdomains."
`} />

Because clients trust the CA from `ca.crt`, the services' issuer must put it into the Secrets it issues. CA and Vault issuers do; ACME issuers don't, so an ACME issuer can only be the `ingressIssuer`.

### Lifetime and renewal

`certManager.duration` (default `24h`) and `certManager.renewBefore` (default `12h`) apply to the service and workspace certificates, and to the web host's certificate when it comes from the services' issuer. With `ingressIssuer`, the web host's certificate keeps the lifetime its issuer gives it. The CA publisher certificate is valid for 90 days and renewed 15 days before.

cert-manager renews each certificate by itself. No step is needed from you.

## The web host certificate

The chart's two Ingresses, `frontend-ingress` for the Console and `api-api-server` for the API and the subdomains, use the IngressClass `ingress.className` and always take their certificate from the Secret `ingress-tls` in the release namespace. They also set the ingress-nginx annotation that redirects HTTP to HTTPS.

The certificate includes the wildcard `*.<frontend.host>`, which the workspace apps (`<port>--<workspace>.<frontend.host>`) and the web proxy use. Public ACME CAs such as Let's Encrypt issue wildcard certificates only with the DNS-01 challenge, so an ACME `ingressIssuer` needs a DNS-01 solver for your DNS provider.

## Without cert-manager

With `certManager.enabled: false`, the default:

- The services' gRPC connections are not encrypted. The services still authenticate each other with Kubernetes service account tokens, which then travel in plain text inside the cluster.
- The chart creates no certificate, but the Ingresses still name the Secret `ingress-tls`. Without it, the ingress controller serves its own default certificate. To use your own certificate, create the Secret in the release namespace, for `frontend.host` and `*.frontend.host`:

```bash
kubectl create secret tls ingress-tls --namespace k8shell-system \
  --cert=k8shell.example.com.crt --key=k8shell.example.com.key
```

The chart doesn't renew a certificate you created; replace the Secret before it expires.

The connections to PostgreSQL and NATS don't use TLS in either case ([k8shell#39](https://github.com/k8shell-io/k8shell/issues/39)).

## Certificate reload

The services don't restart when cert-manager renews a certificate. Each gRPC server watches its certificate files. When they change, it waits two seconds, checks that the new certificate and key form a valid pair, and starts its gRPC server again on the new certificate; an invalid pair is skipped and the old certificate stays in use. The platform services first let the calls in progress finish. `k8shelld` in workspaces stops its server at once, which ends open terminals and transfers in the workspace; their clients connect again. A reload without restarting the server is planned ([k8shell#39](https://github.com/k8shell-io/k8shell/issues/39)).

All `certManager` values are listed in the [values reference](/configuration/helm-charts/platform-values#certmanager).
