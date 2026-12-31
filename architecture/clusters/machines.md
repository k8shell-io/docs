---
sidebar_position: 1
title: Machines and the Host Agent
see_also:
  - label: Machines (configuration)
    href: /configuration/clusters/machines
  - label: Machines (Administration)
    href: /user-guide/administration/infrastructure/machines
---

# Machines and the Host Agent

A machine is a host an organization brings for its clusters. The Provisioner keeps the registered machines in its PostgreSQL schema: organization, name, agent address, state and what the agent last reported. A name is unique in its organization, an agent address in the installation. A machine serves only its organization's clusters. How to set one up is in [Machines](/configuration/clusters/machines).

<StandardInlineTable data={`
columns:
  - header: State
    width: 170px
  - header: Means
rows:
  - - "**Waiting for agent**"
    - "Registered, its agent hasn't enrolled yet. The message says why, for example that the token has expired or that the agent at the address was started with another token."
  - - "**Ready**"
    - "Enrolled, and its agent answered the last check. Only ready machines get new clusters."
  - - "**Unreachable**"
    - "Enrolled, but its agent didn't answer: the machine is down, the network is, or the agent's certificate has expired."
`} />

## The host agent

The k8shell host agent runs on each machine as a system service. It serves the host agent API over gRPC to the Provisioner only, and never connects to the k8shell cluster itself:

- **Workers.** It runs each worker of a cluster as a Sysbox container from the node image of the cluster's Kubernetes version, pinned to the plan's cores, with a memory limit, a process limit, a ZFS volume for its data and I/O limits. Inside the worker it runs `kubeadm join` against the cluster's control plane.
- **Network.** Each cluster's workers get a network and a firewall chain of their own: they reach the control plane's address and public addresses, but no other private address, except the API Server's address when the installation runs [workspaces in clusters](/architecture/clusters/workspaces).
- **Reports.** On each check it tells the Provisioner its workers and their state, its capacity and sharing ratios, and its routed worker block.
- **Repairs.** It starts stopped workers and cleans up after the container runtime on its own; see [What the agent repairs](/configuration/clusters/machines#what-the-agent-repairs).

How to install and configure it is in [The host agent](/configuration/clusters/machines#the-host-agent).

## Enrolment

An agent enrols over the network it is reached at, without a certificate yet. The one-time token is what both sides know, so it decides who may enrol whom:

![Enrolment of a machine](diagram:drawings/machine-enrolment.diagram.yaml)

:::NumberedList
* **Register.** An administrator or organization administrator registers the machine. The Provisioner stores it as **Waiting for agent** with a random one-time token, valid for 24 hours, which the Console shows once.
* **Token.** The administrator saves the token on the machine. The agent, which has no certificate yet, serves only the enrolment, with a self-signed certificate.
* **Proofs.** On its next check, within a minute, the Provisioner connects to the agent address. Each side proves it knows the token with an HMAC of it over the hash of the agent's TLS certificate as the Provisioner saw it. A party in between, with a certificate of its own, can neither use nor pass on the proofs, and the token never crosses the network.
* **Certificate.** The agent makes a new key and sends a certificate request; the Provisioner checks it, has the agents' issuer sign it through a cert-manager `CertificateRequest`, and sends back the certificate, the CA of its own client certificate and the client name to accept.
:::

The agent stores them, deletes the token and serves the host agent API with mutual TLS from then on: it accepts only the Provisioner's client certificate, and the Provisioner accepts only an agent whose certificate names the machine's ID. The token can't be used a second time, and a new one replaces the old.

## Renewal

On every check, the Provisioner renews a certificate that has less than a third of its `agentIssuer.duration` left, over the agent's mutual TLS: the agent makes a new key and returns a certificate request, the issuer signs it, and the agent installs the certificate and serves with it from the next connection on. The private key never leaves the machine. A failed renewal is retried on the next check and shown in the machine's message, with the date the certificate expires.

## Removal

Deleting a machine is refused while workers run on it. Otherwise the Provisioner first releases the agent: the agent deletes its certificate, key, CA and client name and waits for a new token, so it can be enrolled again. If the agent can't be reached, the machine is deleted all the same, and the answer says to remove the agent's state directory by hand.
