import { Topic } from '@/types/domain'

export const monitoring: Topic = {
  slug: 'monitoring',
  name: 'Monitoring & Observability',
  description: 'Design monitoring, distributed tracing, and alerting systems using metrics, logs, and traces',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['load-balancing', 'api-design'],
  relatedTopics: ['microservices', 'rate-limiting'],
  tags: ['monitoring', 'observability', 'metrics', 'tracing', 'alerting', 'SLO'],
  learn: {
    sections: [
      {
        id: 'observability-pillars',
        title: 'The Three Pillars of Observability',
        type: 'text',
        content: {
          body: 'Observability is the ability to understand a system\'s internal state from its external outputs. It goes beyond monitoring (which asks "is the system working?") to answer "why is it broken?" The three pillars — metrics, logs, and traces — provide complementary views into system behavior.',
          keyPoints: [
            'Metrics: numerical time-series data (request count, latency percentiles, error rate, CPU usage)',
            'Logs: timestamped records of discrete events (structured JSON preferred over unstructured text)',
            'Traces: end-to-end request path across services with timing for each span (hop)',
            'Together they form a complete picture: metrics ALERT you, traces LOCATE the problem, logs EXPLAIN it',
          ],
          realWorld: 'Google\'s Site Reliability Engineering book established observability as a discipline. Uber processes 100TB+ of observability data/day. Netflix relies on observability to manage 1000+ microservices.',
        },
      },
      {
        id: 'metrics-methods',
        title: 'RED & USE Methods for Metrics',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'RED Method (Request-driven)',
              description: 'For services: Rate (requests/sec), Errors (failed requests/sec), Duration (latency distribution). Answers: "Is the service healthy from the user\'s perspective?"',
              pros: ['Directly maps to user experience', 'Universal for any request-serving service', 'Simple — only 3 metrics per service'],
              cons: ['Doesn\'t cover resource saturation', 'Misses queue depth, background job health', 'Latency needs percentiles (p50/p95/p99), not averages'],
              bestFor: 'Microservices, APIs, web servers — any request-response workload',
            },
            {
              name: 'USE Method (Resource-driven)',
              description: 'For infrastructure: Utilization (% time resource busy), Saturation (queue depth/backlog), Errors (error count). Applies to CPU, memory, disk, network.',
              pros: ['Catches resource exhaustion before it impacts users', 'Systematic — apply to every resource', 'Identifies bottlenecks in hardware/infrastructure'],
              cons: ['More metrics to track (per resource × 3)', 'Saturation can be hard to measure for some resources', 'Requires understanding of infrastructure internals'],
              bestFor: 'Infrastructure monitoring, capacity planning, VM/container resource tracking',
            },
            {
              name: 'Four Golden Signals (Google SRE)',
              description: 'Latency, Traffic, Errors, Saturation. Superset of RED with saturation added. Google\'s recommended set for monitoring any distributed system.',
              pros: ['Comprehensive coverage (both request and resource health)', 'Google-proven at massive scale', 'Balanced between user-facing and infrastructure metrics'],
              cons: ['Saturation varies by service type (what is "saturated" for a stateless API?)', 'Slightly more to implement than RED alone'],
              bestFor: 'Platform-wide monitoring strategy encompassing both services and infrastructure',
            },
          ],
        },
      },
      {
        id: 'distributed-tracing',
        title: 'Distributed Tracing',
        type: 'text',
        content: {
          body: 'Distributed tracing follows a single request as it flows through multiple services, creating a tree of "spans" (timed operations). Each span records: service name, operation, start/end time, status, and parent span. This reveals where latency is introduced and which service caused an error.',
          keyPoints: [
            'Trace: the entire journey of one request. Span: one operation within the trace (one service call, one DB query)',
            'Context propagation: trace_id + span_id passed in HTTP headers (W3C Trace Context standard) across all service boundaries',
            'Sampling: at scale, trace 100% of errors but only 1-10% of successful requests (storage/cost tradeoff)',
            'OpenTelemetry: vendor-neutral instrumentation standard. Instrument once, export to Jaeger/Tempo/Datadog/X-Ray',
          ],
          realWorld: 'Google\'s Dapper paper (2010) pioneered distributed tracing. Uber\'s Jaeger handles 100M+ spans/day. AWS X-Ray provides managed tracing for AWS services. Grafana Tempo uses object storage for cost-effective trace storage.',
        },
      },
      {
        id: 'sli-slo-sla',
        title: 'SLI, SLO, and SLA',
        type: 'text',
        content: {
          body: 'Service Level Indicators (SLIs), Objectives (SLOs), and Agreements (SLAs) form the framework for defining and measuring reliability targets. SLIs are the metrics, SLOs are the targets, and SLAs are the contractual commitments with consequences.',
          keyPoints: [
            'SLI (Indicator): the metric — e.g., "proportion of requests completing in <300ms" measured at the load balancer',
            'SLO (Objective): the target — e.g., "99.9% of requests must complete in <300ms over a 30-day rolling window"',
            'SLA (Agreement): the contract — e.g., "if SLO is violated, customer gets service credits" (business/legal commitment)',
            'Error budget: 100% - SLO = allowed unreliability. 99.9% SLO = 43 minutes of downtime/month budget',
          ],
          realWorld: 'Google mandates SLOs for all internal services. AWS publishes SLAs (e.g., S3: 99.9% availability, violation → 10-25% credit). Datadog and PagerDuty provide SLO tracking dashboards with burn-rate alerting.',
        },
      },
      {
        id: 'alerting-strategies',
        title: 'Alerting Strategies & Dashboards',
        type: 'text',
        content: {
          body: 'Effective alerting pages humans only for problems that need human intervention and are urgent. Alert fatigue (too many non-actionable alerts) is the primary failure mode of monitoring systems. Modern approaches use SLO-based burn-rate alerting rather than static thresholds.',
          keyPoints: [
            'Burn-rate alerting: alert when error budget is being consumed faster than sustainable (e.g., 14.4x burn rate = budget exhausted in 1 hour)',
            'Multi-window: fast burn (5min window) → page. Slow burn (6hr window) → ticket. Prevents both slow leaks and sudden outages from being missed.',
            'Actionability: every page must have a runbook. If the response is "acknowledge and ignore" — delete the alert.',
            'Dashboards: team overview (SLO status, error budget remaining), service detail (RED metrics, dependencies), incident (real-time during active incidents)',
          ],
          realWorld: 'Google SRE uses multi-window burn-rate alerting. PagerDuty reports teams with >50 alerts/week have 3x higher MTTR (alert fatigue). Netflix uses "RED dashboards" per service team with automatic anomaly detection.',
        },
      },
    ],
  },
  visualize: {
    type: 'observability-dashboard',
    description: 'Explore metrics, traces, and logs for a sample microservices system experiencing various failure modes',
    controls: [
      {
        id: 'failure-type',
        type: 'select',
        label: 'Failure Scenario',
        options: ['none', 'high-latency', 'error-spike', 'resource-exhaustion'],
        defaultValue: 'none',
      },
      {
        id: 'view-mode',
        type: 'select',
        label: 'Observability View',
        options: ['metrics-dashboard', 'trace-waterfall', 'log-correlation'],
        defaultValue: 'metrics-dashboard',
      },
      {
        id: 'time-range',
        type: 'select',
        label: 'Time Range',
        options: ['5min', '1hr', '24hr'],
        defaultValue: '1hr',
      },
    ],
    scenarios: [
      {
        name: 'Healthy System',
        description: 'All SLOs met, burn rate normal — see what "green" looks like across metrics/traces/logs',
        config: { failureType: 'none', viewMode: 'metrics-dashboard', timeRange: '1hr' },
      },
      {
        name: 'Latency Spike Investigation',
        description: 'p99 latency jumped from 200ms to 2s — trace waterfall reveals slow DB query in downstream service',
        config: { failureType: 'high-latency', viewMode: 'trace-waterfall', timeRange: '5min' },
      },
      {
        name: 'Error Budget Burn',
        description: 'Error rate at 2% (SLO target 0.1%) — burning 20x error budget, alert fires after 2-minute sustained window',
        config: { failureType: 'error-spike', viewMode: 'metrics-dashboard', timeRange: '1hr' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-observability-stack',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the observability stack for a platform with 50 microservices handling 100K requests/sec. The team currently has no observability — debugging production issues takes hours of SSH-ing into servers and grepping log files. Design a comprehensive solution covering metrics, logs, traces, alerting, and dashboards. Budget is a concern — the solution must handle the data volume without excessive cost.',
        requirements: [
          'Design the metrics collection and storage pipeline: what metrics to collect (RED/USE), how to collect (push vs pull), where to store (TSDB choice), and retention policy',
          'Design the distributed tracing strategy including sampling policy — justify the sampling rate considering 100K req/s and storage costs',
          'Design the logging pipeline: structured format, collection, aggregation, storage tiering (hot/warm/cold), and correlation with traces',
          'Define SLOs for the platform with appropriate alerting: which services get SLOs, what SLIs to use, and burn-rate alerting configuration',
          'Create a dashboard hierarchy: executive overview → team dashboards → service detail → incident dashboards',
        ],
        hints: [
          'For cost-effective tracing at 100K req/s: trace 100% of errors and slow requests (>p95), 5% of normal requests (random sampling), and 100% of requests from flagged users/debug mode. This captures all interesting traces while keeping storage at ~5K traces/sec instead of 100K.',
          'For log storage tiering: keep last 7 days in hot storage (Elasticsearch/Loki) for interactive querying. Archive 7-90 days in cold storage (S3 + Athena for ad-hoc queries). Delete after 90 days. This reduces storage costs 10x vs keeping everything in Elasticsearch.',
          'For SLO definition: start with the 3-5 most user-facing services. SLI = success rate + latency measured at the load balancer (not application self-reporting). Set SLO based on historical performance (e.g., if current p99 is 200ms and availability is 99.95%, set SLO at 99.9% availability and p99 < 300ms with some headroom).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'monitoring-assessment',
        difficulty: 'advanced',
        question: 'You are the SRE lead at a company running 200 microservices. Last quarter, the team had 47 pages (alerts waking someone up at 2am), but only 12 required actual human intervention — the rest were false alarms or self-healing issues. Engineers are burning out from alert fatigue, and morale is low. Meanwhile, 3 real customer-impacting incidents were MISSED by alerting (detected by customer complaints). Design a comprehensive alerting overhaul: reduce noise by 80%+ while catching all real incidents. Include: alerting philosophy, SLO-based approach, specific alert rules, escalation policies, and how you would measure success of the new system.',
        rubric: [
          { dimension: 'Alerting philosophy', criteria: 'Every alert must be actionable, urgent, and require human intervention. If any of these are false, it should be a ticket/dashboard, not a page. Distinguishes pages (wake someone up) from notifications (business hours) from FYI (dashboard only).' },
          { dimension: 'SLO-based alerting', criteria: 'Moves from threshold-based (error rate > 5%) to burn-rate based (error budget burning at 14.4x = budget exhausted in 1 hour). Multi-window alerts to catch both fast burns and slow leaks. Explains why this reduces false positives.' },
          { dimension: 'Alert rule design', criteria: 'Specific alert rules with proper windows, thresholds, and severity. Shows concrete examples. Addresses the 3 missed incidents — likely caused by alerts that were too narrow or threshold too high.' },
          { dimension: 'Escalation & response', criteria: 'Clear escalation path: alert → runbook → escalation policy → incident commander. Every alert has a runbook. Auto-remediation for known patterns (restart, scale-up) before paging human.' },
          { dimension: 'Measurement & iteration', criteria: 'Tracks: alert precision (% of pages that required action), recall (% of incidents caught by alerts), MTTA/MTTR, pages-per-oncall-shift. Reviews weekly, deletes/tunes low-value alerts quarterly.' },
        ],
        referenceSolution: `**Alerting Philosophy Reset:**

Three tiers of notification:
1. **Page (wake someone up)**: ONLY if all three are true: (a) customer is impacted NOW, (b) requires human action, (c) cannot wait until morning
2. **Ticket (business hours)**: something needs attention within 1-3 days but is not urgent (e.g., disk at 80%, certificate expiring in 7 days)
3. **Dashboard (FYI)**: anomalous but not necessarily problematic (traffic 20% above normal — could be organic growth)

Audit of 47 pages last quarter:
- 12 required action (real incidents) → keep these
- 15 were self-healing (auto-scaled, retry succeeded) → convert to dashboard + auto-remediation
- 10 were false positives (flapping, brief threshold breach) → fix with longer windows or delete
- 7 were "something looks wrong" but no customer impact → convert to tickets
- 3 missed incidents → add new alerts (analyzed below)

**SLO-Based Burn-Rate Alerting:**

Replace threshold alerts with burn-rate alerts:
- Old: "Alert if error rate > 1% for 5 minutes" → noisy (brief spikes, single bad request batch)
- New: "Alert if error budget burning at >14.4x rate sustained for 2 minutes AND >6x rate for 15 minutes"

Multi-window burn rates (for 99.9% availability SLO = 43 min/month budget):
- **Page (fast burn)**: 14.4x burn rate for 2min AND 6x burn rate for 15min → budget exhausted in 1hr if sustained
- **Page (moderate burn)**: 6x burn rate for 5min AND 3x burn rate for 1hr → budget exhausted in 5hr
- **Ticket (slow burn)**: 1.5x burn rate for 6hr → budget will be exhausted by end of month

Why this reduces noise:
- Brief 30-second error spikes don't trigger (burn rate must be SUSTAINED)
- Self-healing issues recover before the 2-minute window closes
- But sustained 1-hour degradation (that customers feel) absolutely triggers

**Fixing the 3 Missed Incidents:**

Analysis of why they were missed:
1. Slow degradation (p99 increased from 200ms to 5s over 3 hours) → OLD alert checked average only. NEW: alert on p99 percentile with slow-burn window.
2. Partial failure (1 of 5 shards down, affecting 20% of users) → OLD alert checked aggregate error rate (was 4%, below 5% threshold). NEW: per-shard SLOs, alert when ANY shard burns budget.
3. Dependency timeout causing intermittent failures → OLD alert was on the wrong service. NEW: alert on SLO measured at the load balancer (catches ALL failures regardless of internal cause).

**Concrete Alert Rules:**

For each user-facing service (API Gateway, Web, Mobile Backend):

- Page: burn_rate_1h > 14.4 AND burn_rate_15m > 6 (fast burn)
- Page: burn_rate_6h > 6 AND burn_rate_1h > 3 (moderate burn)
- Ticket: burn_rate_3d > 1.5 (slow burn)
- Page: p99_latency > 5x baseline for > 5 min (latency SLO)
- Page: zero successful requests for > 1 min (total outage)

Auto-remediation (page human only if auto-fix fails):
- OOMKilled pod → auto-restart (Kubernetes does this) → page only if >3 restarts in 10min
- Disk >90% → auto-expand volume (EBS auto-scaling) → page only if expansion fails
- Traffic spike → auto-scale (HPA) → page only if scale-up fails or hits account limits

**Escalation Policy:**
1. Alert fires → auto-remediation attempted (30s)
2. If unresolved → page primary oncall with runbook link (1min)
3. If not ACK'd in 5min → page secondary oncall
4. If not resolved in 30min → page team lead
5. If customer-facing for >15min → incident commander + status page update

**Measuring Success (Quarterly Review):**

Metrics tracked:
- Alert precision: target >80% (≥80% of pages require human action). Currently: 12/47 = 25% (terrible).
- Alert recall: target 100% (zero missed incidents detected by customers). Currently: 3 missed.
- Pages per oncall shift: target <3/week. Currently: ~4/week.
- MTTA (Mean Time to Acknowledge): target <5min
- MTTR (Mean Time to Resolve): target <30min for P1

Process:
- Weekly: review all pages from past week, flag any that shouldn't have paged
- Monthly: tune thresholds/windows based on data
- Quarterly: full alert audit — delete alerts with <50% precision, add alerts for any undetected incidents

**Expected Outcome:**
- Pages reduced from 47/quarter to ~15/quarter (80%+ reduction)
- Zero missed incidents (all 3 gap areas now covered)
- Oncall engineers get uninterrupted sleep on 90%+ of nights`,
        keyPoints: [
          'Every page must be actionable, urgent, and require human intervention — convert everything else to tickets or dashboards',
          'SLO burn-rate alerting eliminates brief spikes (false positives) while catching sustained degradation (real incidents)',
          'Multi-window approach (fast burn + slow burn) catches both sudden outages and gradual degradation',
          'Auto-remediation handles known patterns (restart, scale) before paging humans — reduces noise dramatically',
          'Measure alert quality with precision (% actionable) and recall (% caught) — iterate quarterly',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Google SRE Book - Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/', type: 'documentation' },
    { title: 'OpenTelemetry Documentation', url: 'https://opentelemetry.io/docs/', type: 'documentation' },
    { title: 'The RED Method - Tom Wilkie', url: 'https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/', type: 'article' },
    { title: 'Implementing SLOs - Google Cloud Architecture', url: 'https://cloud.google.com/architecture/adopting-slos', type: 'documentation' },
  ],
}
