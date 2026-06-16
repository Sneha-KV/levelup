import { Topic } from '@/types/domain'

export const loadBalancing: Topic = {
  slug: 'load-balancing',
  name: 'Load Balancing',
  description: 'Distribute traffic across servers to ensure reliability and performance',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['caching', 'consistent-hashing'],
  tags: ['infrastructure', 'scalability', 'reliability'],
  learn: {
    sections: [
      {
        id: 'what-is-lb',
        title: 'What is Load Balancing?',
        type: 'text',
        content: {
          body: 'A load balancer distributes incoming network traffic across multiple servers. Without it, a single server handles all requests — creating a single point of failure and a performance bottleneck.',
          keyPoints: [
            'Prevents any single server from being overwhelmed',
            'Provides redundancy — if one server fails, traffic routes to others',
            'Enables horizontal scaling — add more servers as traffic grows',
            'Users see a single entry point (the LB IP/domain)',
          ],
          realWorld: 'Every major website uses load balancers. AWS ELB handles millions of requests/second for services like Netflix and Airbnb.',
        },
      },
      {
        id: 'lb-algorithms',
        title: 'Load Balancing Algorithms',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Round Robin',
              description: 'Requests distributed sequentially across servers (A → B → C → A → ...)',
              pros: ['Simple to implement', 'Even distribution when servers are identical'],
              cons: ['Ignores server load/capacity', 'Long-lived connections cause imbalance'],
              bestFor: 'Homogeneous servers with short-lived requests',
            },
            {
              name: 'Weighted Round Robin',
              description: 'Like round robin but servers get traffic proportional to their weight/capacity',
              pros: ['Accounts for different server capacities', 'Still simple'],
              cons: ['Weights are static — doesn\'t react to real-time load'],
              bestFor: 'Mixed server fleet (some more powerful than others)',
            },
            {
              name: 'Least Connections',
              description: 'New request goes to the server with fewest active connections',
              pros: ['Adapts to real-time load', 'Handles variable request durations well'],
              cons: ['Requires tracking connection count per server', 'Slightly more overhead'],
              bestFor: 'Requests with varying processing times (e.g., database queries)',
            },
            {
              name: 'IP Hash',
              description: 'Client IP is hashed to deterministically pick a server (same client → same server)',
              pros: ['Session affinity without cookies', 'Predictable routing'],
              cons: ['Uneven distribution if IP distribution is skewed', 'Server removal breaks affinity'],
              bestFor: 'Stateful applications needing session stickiness',
            },
          ],
        },
      },
      {
        id: 'lb-types',
        title: 'L4 vs L7 Load Balancing',
        type: 'text',
        content: {
          body: 'Load balancers operate at different network layers, each with trade-offs.',
          comparison: {
            l4: {
              name: 'Layer 4 (Transport)',
              description: 'Routes based on IP + port. Doesn\'t inspect content.',
              pros: ['Extremely fast (no content parsing)', 'Lower latency', 'Handles any protocol'],
              cons: ['Can\'t route based on URL/headers/cookies', 'No content-based decisions'],
              examples: ['AWS NLB', 'HAProxy (TCP mode)', 'Google Maglev'],
            },
            l7: {
              name: 'Layer 7 (Application)',
              description: 'Routes based on HTTP headers, URL path, cookies, content.',
              pros: ['Smart routing (path-based, header-based)', 'SSL termination', 'Can cache/compress'],
              cons: ['Higher latency (must parse HTTP)', 'More compute intensive'],
              examples: ['AWS ALB', 'Nginx', 'HAProxy (HTTP mode)', 'Envoy'],
            },
          },
        },
      },
      {
        id: 'health-checks',
        title: 'Health Checks & Failover',
        type: 'text',
        content: {
          body: 'Load balancers continuously check if backend servers are healthy. Unhealthy servers are removed from the pool until they recover.',
          keyPoints: [
            'Active health checks: LB periodically pings servers (HTTP GET /health)',
            'Passive health checks: LB monitors response errors/timeouts',
            'Configurable thresholds: e.g., 3 consecutive failures = unhealthy',
            'Graceful drain: stop sending NEW requests but let existing ones finish',
          ],
          realWorld: 'Kubernetes uses liveness probes (restart unhealthy pods) and readiness probes (remove from service until ready).',
        },
      },
      {
        id: 'lb-placement',
        title: 'Where to Place Load Balancers',
        type: 'text',
        content: {
          body: 'In a typical architecture, load balancers sit at multiple tiers:',
          keyPoints: [
            'Between users and web/API servers (most common)',
            'Between web servers and application servers',
            'Between application servers and database/cache',
            'DNS-level load balancing (geographic routing)',
          ],
          realWorld: 'Netflix uses multiple layers: DNS (Route 53) → CDN (Open Connect) → ELB → microservices → internal LBs between services.',
        },
      },
    ],
  },
  visualize: {
    type: 'load-balancer-simulator',
    description: 'See how different algorithms distribute requests across servers with varying load',
    controls: [
      {
        id: 'algorithm',
        type: 'select',
        label: 'Algorithm',
        options: ['round-robin', 'weighted-round-robin', 'least-connections', 'ip-hash'],
        defaultValue: 'round-robin',
      },
      {
        id: 'server-count',
        type: 'slider',
        label: 'Servers',
        min: 2,
        max: 8,
        defaultValue: 3,
      },
      {
        id: 'request-rate',
        type: 'slider',
        label: 'Requests/sec',
        min: 1,
        max: 50,
        unit: 'req/s',
        defaultValue: 10,
      },
      {
        id: 'server-failure',
        type: 'toggle',
        label: 'Simulate server failure',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Even Load',
        description: 'All servers have equal capacity, uniform request duration',
        config: { algorithm: 'round-robin', serverCount: 4, requestRate: 20 },
      },
      {
        name: 'Server Failure',
        description: 'One server goes down — watch traffic redistribute',
        config: { algorithm: 'least-connections', serverCount: 4, requestRate: 20, serverFailure: true },
      },
      {
        name: 'Uneven Capacity',
        description: 'Servers weighted differently — higher-weight servers receive proportionally more traffic',
        config: { algorithm: 'weighted-round-robin', serverCount: 3, requestRate: 30 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-lb-layer',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a load balancing strategy for an e-commerce website that handles 50K concurrent users during flash sales. The site has a product catalog (read-heavy), a cart service (session-stateful), and a checkout service (write-heavy).',
        requirements: [
          'Choose appropriate LB algorithm for each service',
          'Handle session stickiness for the cart service',
          'Plan for traffic spikes during flash sales',
          'Include health checks and failover strategy',
          'Address the single point of failure of the load balancer itself',
        ],
        hints: [
          'Different services may need different LB strategies. Read-heavy services benefit from round robin, while stateful services need session affinity.',
          'For the LB itself being a SPOF: consider active-passive LB pair with virtual IP (VIP) failover, or DNS-based multi-LB.',
          'Flash sales: pre-warm servers, use autoscaling groups behind the LB, consider a waiting room/queue for checkout.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'lb-open-ended',
        difficulty: 'advanced',
        question: 'You\'re designing the load balancing layer for a global video streaming platform (like Netflix). Users are spread across 5 continents, peak traffic is 200K concurrent streams, and you have data centers in US-East, EU-West, and Asia-Pacific. Design the complete load balancing strategy from DNS to individual service instances. Consider: geographic routing, failover between regions, different service types (API servers, transcoding workers, CDN origin), and how you\'d handle a full data center outage.',
        rubric: [
          { dimension: 'Multi-layer approach', criteria: 'Addresses DNS-level, regional, and service-level load balancing as distinct layers' },
          { dimension: 'Geographic routing', criteria: 'Routes users to nearest data center using DNS/anycast, considers latency' },
          { dimension: 'Failover strategy', criteria: 'Clear plan for regional failure — health checks, DNS failover TTL, traffic rerouting' },
          { dimension: 'Service-specific LB', criteria: 'Different strategies for different services (stateless API = round robin, transcoding = least connections, CDN = geographic)' },
          { dimension: 'Scalability', criteria: 'Handles 200K concurrent — autoscaling, connection limits, graceful degradation' },
        ],
        referenceSolution: `**DNS Layer (Global):**
- GeoDNS (Route 53 latency-based routing) directs users to nearest region
- Anycast for CDN edge nodes — automatic nearest-edge routing
- Low TTL (60s) for DNS records to enable fast failover

**Regional Layer (Per Data Center):**
- L4 load balancer (NLB) at the entry — handles raw TCP/TLS passthrough (or TLS termination via TLS listener)
- Active-passive pair per region for LB redundancy (virtual IP failover)
- Health checks: regional LB monitors all services, reports to global DNS

**Service Layer:**
- API servers: L7 ALB with round robin (stateless, uniform requests)
- Transcoding workers: least-connections (jobs vary from 10s to 10min)
- CDN origin servers: consistent hashing by content ID (maximize cache hits)
- WebSocket servers (live features): IP hash for session stickiness

**Failover (Full DC Outage):**
1. Regional health check fails → DNS weight set to 0 (within 60s TTL)
2. Traffic reroutes to next-nearest region
3. Auto-scaling triggers in receiving regions (pre-provisioned 30% buffer)
4. Graceful degradation: reduce stream quality before rejecting users

**Scale (200K concurrent):**
- Each region handles ~80K normally, can surge to 120K
- Auto-scaling groups behind ALB (CPU/connection-count triggers)
- Connection draining on scale-down (finish current streams)
- Rate limiting at edge (429 + retry-after for flash crowds)`,
        keyPoints: [
          'Multi-layer: DNS → Regional LB → Service LB (not one LB for everything)',
          'Different services need different algorithms',
          'Failover needs health checks + low DNS TTL + buffer capacity',
          'The LB itself must not be a SPOF (redundant pair or managed service)',
          'Graceful degradation > hard failure (reduce quality before dropping users)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'HTTP Load Balancing - NGINX Documentation', url: 'https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/', type: 'documentation' },
    { title: 'What is Elastic Load Balancing? - AWS Documentation', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html', type: 'documentation' },
    { title: 'Introduction to Modern Network Load Balancing and Proxying', url: 'https://blog.envoyproxy.io/introduction-to-modern-network-load-balancing-and-proxying-a57f6ff80236', type: 'article' },
    { title: 'Load Balancing - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer#load-balancer', type: 'article' },
  ],
}
