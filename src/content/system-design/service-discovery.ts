import { Topic } from '@/types/domain'

export const serviceDiscovery: Topic = {
  slug: 'service-discovery',
  name: 'Service Discovery',
  description: 'Enable services to find and communicate with each other dynamically in distributed systems',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['load-balancing', 'microservices'],
  relatedTopics: ['api-design', 'monitoring'],
  tags: ['microservices', 'infrastructure', 'networking', 'orchestration'],
  learn: {
    sections: [
      {
        id: 'what-is-service-discovery',
        title: 'What is Service Discovery?',
        type: 'text',
        content: {
          body: 'In a distributed system with dozens or hundreds of services, instances come and go due to scaling, deployments, and failures. Service discovery is the mechanism by which one service finds the network location (IP + port) of another service it needs to call, without hardcoding addresses.',
          keyPoints: [
            'Services have dynamic IPs — instances are created and destroyed constantly',
            'Hardcoding addresses is fragile and does not scale',
            'Discovery enables automatic adaptation to topology changes',
            'Critical for microservice architectures, container orchestration, and auto-scaling',
          ],
          realWorld: 'When your checkout service needs to call the payment service, it queries service discovery to find healthy payment service instances rather than relying on a static config file.',
        },
      },
      {
        id: 'client-vs-server-side',
        title: 'Client-Side vs Server-Side Discovery',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Client-Side Discovery',
              description: 'The client queries the service registry directly and picks an instance to call (client does its own load balancing)',
              pros: ['Fewer network hops (no intermediate proxy)', 'Client can make smart routing decisions', 'No single point of failure at LB layer'],
              cons: ['Discovery logic coupled into every client', 'Each language/framework needs an implementation', 'Clients must handle instance health'],
              bestFor: 'High-performance internal services where teams control all clients (Netflix OSS stack with Eureka + Ribbon)',
            },
            {
              name: 'Server-Side Discovery',
              description: 'The client calls a load balancer/proxy which queries the registry and routes to a healthy instance',
              pros: ['Clients are simple (just call one endpoint)', 'Discovery logic centralized', 'Language-agnostic — any client works'],
              cons: ['Extra network hop through the proxy', 'Load balancer can become a bottleneck/SPOF', 'Less control at client level'],
              bestFor: 'Heterogeneous environments, Kubernetes services, AWS ELB-backed services',
            },
            {
              name: 'DNS-Based Discovery',
              description: 'Services register DNS records (A/SRV records); clients resolve DNS to find instances',
              pros: ['Universal — every language/OS supports DNS', 'No special libraries needed', 'Works across organizational boundaries'],
              cons: ['DNS caching causes stale entries', 'TTL limits responsiveness to changes', 'No built-in health checking at DNS level'],
              bestFor: 'Cross-team or cross-organization communication, simpler setups (Consul DNS interface, AWS Cloud Map)',
            },
          ],
        },
      },
      {
        id: 'service-registry',
        title: 'Service Registry Implementations',
        type: 'text',
        content: {
          body: 'The service registry is a database of available service instances. It must be highly available and kept up-to-date as instances come and go.',
          keyPoints: [
            'Consul: service mesh + discovery + KV store, supports health checks, DNS and HTTP API, multi-datacenter',
            'etcd: distributed KV store (CP system using Raft), backbone of Kubernetes service discovery',
            'ZooKeeper: coordination service with ephemeral nodes for registration (legacy, still used in Kafka/Hadoop)',
            'Eureka (Netflix): AP system optimized for availability — stale data preferred over no data during partitions',
          ],
          realWorld: 'Kubernetes uses etcd as its backing store. When you create a Service object, kube-proxy programs iptables/IPVS rules so that any pod can reach the service by its DNS name (e.g., payment-service.default.svc.cluster.local).',
        },
      },
      {
        id: 'health-checks-deregistration',
        title: 'Health Checks and Deregistration',
        type: 'text',
        content: {
          body: 'A registry with stale entries is worse than no registry. Health checks ensure only healthy instances receive traffic.',
          keyPoints: [
            'Active health checks: registry periodically polls instances (HTTP GET /health, TCP connect, gRPC health)',
            'Heartbeat-based: instances send periodic heartbeats; missed heartbeats trigger deregistration',
            'TTL-based registration: registration expires unless renewed (Consul TTL checks)',
            'Graceful deregistration: instance removes itself from registry before shutdown (preStop hooks in K8s)',
          ],
          realWorld: 'Consul agents run on each node and perform local health checks (HTTP, TCP, script, TTL). Failed checks immediately remove the instance from DNS responses. Kubernetes readiness probes gate traffic — a pod failing readiness is removed from the Service endpoints.',
        },
      },
      {
        id: 'kubernetes-service-discovery',
        title: 'Service Discovery in Kubernetes',
        type: 'text',
        content: {
          body: 'Kubernetes provides built-in service discovery through DNS and environment variables, making it the de facto standard for container orchestration.',
          keyPoints: [
            'ClusterIP Service: virtual IP load-balanced across healthy pods, accessible via DNS (service-name.namespace.svc.cluster.local)',
            'CoreDNS: cluster DNS server that watches the Kubernetes API and creates DNS records for services',
            'Headless Services (clusterIP: None): returns pod IPs directly for client-side discovery (used by StatefulSets)',
            'ExternalName Services: map a service to an external DNS name (CNAME record)',
          ],
          realWorld: 'In a Kubernetes cluster, if your order-service needs to call inventory-service, it simply calls http://inventory-service:8080 — CoreDNS resolves it to the ClusterIP, and kube-proxy routes to a healthy pod. No external registry needed.',
        },
      },
    ],
  },
  visualize: {
    type: 'service-discovery-simulator',
    description: 'Watch how services register, discover, and communicate using different discovery patterns, and how the system adapts to instance failures',
    controls: [
      {
        id: 'discovery-pattern',
        type: 'select',
        label: 'Discovery Pattern',
        options: ['client-side', 'server-side', 'dns-based', 'kubernetes'],
        defaultValue: 'client-side',
      },
      {
        id: 'service-count',
        type: 'slider',
        label: 'Services',
        min: 3,
        max: 10,
        defaultValue: 5,
      },
      {
        id: 'instance-count',
        type: 'slider',
        label: 'Instances per Service',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'simulate-failure',
        type: 'toggle',
        label: 'Simulate instance failure',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Normal Operation',
        description: 'Services register and discover each other; requests are routed to healthy instances',
        config: { discoveryPattern: 'client-side', serviceCount: 5, instanceCount: 3 },
      },
      {
        name: 'Instance Failure & Recovery',
        description: 'An instance dies — observe health check detection, deregistration, and traffic rerouting',
        config: { discoveryPattern: 'client-side', serviceCount: 4, instanceCount: 3, simulateFailure: true },
      },
      {
        name: 'DNS Caching Stale Entry',
        description: 'DNS-based discovery with high TTL — instance dies but clients still route to it until TTL expires',
        config: { discoveryPattern: 'dns-based', serviceCount: 3, instanceCount: 3, simulateFailure: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-service-discovery',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are migrating a monolithic application to microservices (12 services). The system runs across 3 Kubernetes clusters (US, EU, Asia). Design the service discovery architecture, including: how services find each other within a cluster, how services find each other across clusters, how you handle partial failures, and how external clients discover your public APIs.',
        requirements: [
          'Choose discovery patterns for intra-cluster and cross-cluster communication',
          'Define health check strategy and failure detection timing',
          'Handle the case where an entire cluster becomes unreachable',
          'Expose public services to external clients',
          'Address DNS TTL and caching concerns for cross-cluster discovery',
        ],
        hints: [
          'Within a cluster, Kubernetes built-in DNS is usually sufficient. Cross-cluster needs a federated approach.',
          'Consider Consul or AWS Cloud Map for multi-cluster service discovery with health checks.',
          'External clients should go through an API gateway or external LB — not directly to service discovery.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'service-discovery-assessment',
        difficulty: 'intermediate',
        question: 'Your company runs 50 microservices on Kubernetes. You are seeing intermittent 5xx errors that correlate with deployments. Investigation reveals that during rolling updates, some requests are routed to pods that are shutting down. Additionally, your cross-region service calls occasionally timeout because DNS records are stale. Design a comprehensive service discovery and traffic management solution that eliminates these issues.',
        rubric: [
          { dimension: 'Rolling update handling', criteria: 'Addresses graceful shutdown — preStop hooks, readiness probe failing before SIGTERM, connection draining' },
          { dimension: 'DNS staleness', criteria: 'Solution for cross-region DNS caching — low TTL, client retries, or non-DNS-based cross-region discovery' },
          { dimension: 'Health check design', criteria: 'Appropriate liveness vs readiness probe configuration, startup probes for slow-starting services' },
          { dimension: 'Cross-region discovery', criteria: 'Mechanism for discovering services in other regions — service mesh, Consul federation, or Global Accelerator' },
          { dimension: 'Observability', criteria: 'Monitoring discovery health — failed health checks, stale registrations, resolution latency' },
        ],
        referenceSolution: `**Rolling Update Fix (Eliminate 5xx during deploys):**

1. **Readiness probe gates traffic:** Pod only receives traffic when readiness probe passes
2. **preStop hook with sleep:** Add \`preStop: exec: command: ["sleep", "5"]\` — gives kube-proxy time to update iptables before pod begins shutdown
3. **Graceful shutdown in app:** On SIGTERM, stop accepting new requests, finish in-flight requests (30s terminationGracePeriodSeconds)
4. **PodDisruptionBudget:** Ensure at least N-1 pods are ready during updates

**Cross-Region DNS Staleness Fix:**

1. **Lower DNS TTL** to 10-30s for cross-region service records (trade-off: more DNS queries)
2. **Client-side retry with different instance:** On timeout/5xx, resolve DNS again and retry on a different IP
3. **Service mesh (Istio/Linkerd):** Bypass DNS for service-to-service calls — use mesh control plane for real-time endpoint updates
4. **Alternative: Consul Connect** with WAN federation — health-aware cross-DC routing without DNS

**Health Check Configuration:**

- **Startup probe:** \`initialDelaySeconds: 30, periodSeconds: 5\` for JVM services with slow startup
- **Readiness probe:** \`periodSeconds: 5, failureThreshold: 2\` — marks pod not-ready after 10s of failures
- **Liveness probe:** \`periodSeconds: 10, failureThreshold: 3\` — restarts pod after 30s of failures (more lenient to avoid restart storms)

**Observability:**

- Alert on: endpoints count drops >30% in 1 minute (indicates mass health check failure)
- Track: DNS resolution p99 latency, stale endpoint hit rate, service mesh control plane lag
- Dashboard: per-service healthy instance count, rolling update progress, cross-region resolution time`,
        keyPoints: [
          'The 5xx-during-deploy problem is almost always a race between pod shutdown and kube-proxy iptables update — preStop sleep fixes it',
          'DNS-based cross-region discovery needs low TTL or a mesh to avoid staleness',
          'Readiness probes gate traffic; liveness probes restart — they serve different purposes and should have different thresholds',
          'Service mesh eliminates many discovery problems but adds operational complexity',
          'Observability of the discovery layer itself is critical — you need to know when discovery is lying',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Service Discovery in a Microservices Architecture - NGINX', url: 'https://www.nginx.com/blog/service-discovery-in-a-microservices-architecture/', type: 'article' },
    { title: 'Consul Service Discovery Documentation', url: 'https://developer.hashicorp.com/consul/docs/concepts/service-discovery', type: 'documentation' },
    { title: 'Kubernetes DNS for Services and Pods', url: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/', type: 'documentation' },
    { title: 'Netflix Eureka - GitHub', url: 'https://github.com/Netflix/eureka/wiki', type: 'documentation' },
  ],
}
