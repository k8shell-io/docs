---
sidebar_position: 1
title: Exposing SSH Proxy
---

# Exposing SSH Proxy

The [SSH Proxy](/architecture/ssh-proxy) is the entry point of all SSH connections, from the `ssh` command, IDEs and VS Code. The chart always creates the Service `ssh-internal` (type `ClusterIP`, port 22). To reach SSH from outside the cluster, enable one of the external Services:

<StandardInlineTable data={`
columns:
  - header: Option
    width: 160px
  - header: Values
    width: 220px
  - header: Service
    width: 130px
  - header: Use
rows:
  - - "LoadBalancer"
    - "\`sshProxy.loadBalancer\`"
    - "\`ssh-external\`"
    - "Clusters with a load balancer controller, such as MetalLB or a cloud provider's. Port 22 by default."
  - - "NodePort"
    - "\`sshProxy.nodePort\`"
    - "\`ssh-nodeport\`"
    - "Clusters without a load balancer, or an external load balancer that forwards to the nodes. Port 30022 by default."
  - - "Port forward"
    - "None"
    - "\`ssh-internal\`"
    - "Testing: \`kubectl port-forward svc/ssh-internal 2222:22 -n k8shell-system\`."
`} />

All SSH Proxy values are listed in the [values reference](/configuration/helm-charts/service-values#sshproxy).

## LoadBalancer

```yaml
sshProxy:
  loadBalancer:
    enabled: true
    port: 22
    annotations:
      metallb.universe.tf/address-pool: k8shell-pool
      metallb.universe.tf/loadBalancerIPs: 192.0.2.80
```

The annotations are passed to the Service as they are. The example asks [MetalLB](https://metallb.universe.tf) for a fixed address from a pool; use the annotations of your load balancer controller instead.

## NodePort

```yaml
sshProxy:
  nodePort:
    enabled: true
    port: 30022
    healthPort: 30023   # optional, HTTP health check for an external load balancer
```

`healthPort` exposes the SSH Proxy's `/healthz` endpoint on a second NodePort. Point an external load balancer's health checks there rather than at the SSH port, so that probes don't show up as failed SSH connections. See [Health checks](/architecture/ssh-proxy#health-checks).

## Edge host

When the load balancer address is on an internal network, a host at the network boundary can forward SSH with the nginx `stream` module:

```nginx
stream {
    upstream k8shell_ssh {
        server 192.0.2.80:22;
    }

    server {
        listen 22;
        proxy_pass k8shell_ssh;
        proxy_protocol on;
        proxy_connect_timeout 1s;
    }
}
```

`proxy_protocol on` sends the client's address to the SSH Proxy, see below. Without it, any TCP forwarder works.

Ingress objects carry HTTP only. An ingress controller that also routes plain TCP, such as Traefik with an `IngressRouteTCP`, can forward a TCP entry point to the Service `ssh-internal`, port 22.

## Client IP addresses

Behind a load balancer or an edge host, the SSH Proxy sees the forwarder's address instead of the client's. To get the client's address, for logs and [IP address protection](/architecture/ssh-proxy/ip-protection), enable the PROXY protocol at both ends:

:::NumberedList
* **Forwarder.** Configure the load balancer or edge host to send the PROXY protocol header, version 1, as nginx does above.
* **SSH Proxy.** Set `sshProxy.proxyProtocol: true` and upgrade the release.
:::

The SSH Proxy reads [PROXY protocol version 1](/architecture/ssh-proxy/protocol-support#proxy-protocol-support) only. Load balancers that send only version 2, such as the AWS Network Load Balancer, can't pass the client's address this way.

:::warning
With `proxyProtocol` on, the SSH Proxy trusts the header of every connection, and connections without a header still work. Make sure clients can reach the SSH Proxy only through the forwarder, or they can send a forged address ([k8shell#35](https://github.com/k8shell-io/k8shell/issues/35)).
:::

To block addresses that fail to sign in, enable publishing of failed attempts and SSH Shield, see [Enabling it](/architecture/ssh-proxy/ip-protection#enabling-it).

## Cloud load balancers

In a cloud VPC, the provider's load balancer controller gives the `ssh-external` Service an address or a DNS name. In a private subnet it is reachable only from the VPC or over a VPN; in a public subnet, restrict access to the SSH port with security groups or firewall rules. Set the provider's annotations in `sshProxy.loadBalancer.annotations`.

## Connection details in the Console

The Console shows the SSH and VS Code commands of each workspace as `ssh <user string>@<domain>`, without a port. Set the domain to the host name users connect to:

```yaml
apiServer:
  workspaces:
    sshDomain: ssh.example.com
```

These commands work when SSH is reachable on port 22 at that name. On another port, users add it to their SSH configuration:

```
Host ssh.example.com
    Port 30022
```

The SSH username selects the workspace, for example `admin~ubuntu`. See [User String](/architecture/overview/user-string).
