import { UseCase } from '@/types/domain'

export const designUber: UseCase = {
  slug: 'design-uber',
  name: 'Design Uber / Ride Matching',
  description: 'Design a ride-hailing platform with real-time location tracking, efficient driver-rider matching, dynamic pricing, and ETA estimation at global scale.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Uber', 'Lyft', 'DoorDash'],
  relatedTopics: ['consistent-hashing', 'message-queues', 'microservices'],
  tags: ['geospatial', 'real-time', 'matching', 'dynamic-pricing', 'location-tracking', 'eta'],
  flow: {
    requirements: {
      functional: [
        'Riders can request a ride with pickup and dropoff locations',
        'System matches rider with nearest available driver',
        'Real-time tracking of driver location during ride',
        'Dynamic pricing based on supply/demand',
        'ETA estimation for pickup and trip duration',
        'Trip history and receipts',
        'Rating system for drivers and riders',
        'Support multiple vehicle types (Economy, Premium, XL)',
      ],
      nonFunctional: [
        'Match rider to driver within 10 seconds',
        'Location updates every 4 seconds from active drivers',
        'Support 20M daily trips, 5M concurrent drivers',
        'ETA accuracy within 2 minutes for 90% of trips',
        'System available during demand spikes (NYE, concerts)',
        'Handle 1M+ concurrent ride requests during peak',
      ],
      clarifyingQuestions: [
        'What is the geographic scope? (Answer: 500+ cities globally)',
        'How do we handle areas with poor GPS accuracy? (Answer: Map-match to road network)',
        'Should matching optimize for shortest pickup time or other factors? (Answer: Multi-factor — ETA, driver rating, vehicle type, direction of travel)',
        'How far should we search for a driver? (Answer: Expanding radius, start at 2km, expand to 8km)',
        'Do we need ride pooling (shared rides)? (Answer: Yes, as a separate product — include in design)',
        'How do we handle ride cancellations? (Answer: Allow within 2 minutes free, then fee. Re-match rider.)',
      ],
    },
    estimation: {
      assumptions: [
        '20M daily trips, average trip duration 15 minutes',
        '5M concurrent active drivers sending location every 4 seconds',
        '1M ride requests per minute at absolute peak (NYE in NYC)',
        'Average city has 50K active drivers',
        'Matching radius: 2km initial, expanding to 8km',
        'Location update payload: 100 bytes (lat, lng, heading, speed, timestamp)',
      ],
      calculations: [
        { label: 'Location updates/second', value: '5M drivers / 4s interval = 1.25M updates/sec' },
        { label: 'Ride requests/second (avg)', value: '20M / 86400 = ~230 requests/sec' },
        { label: 'Ride requests/second (peak)', value: '~16,000 requests/sec (NYE spike)' },
        { label: 'Active rides concurrently', value: '20M x (15min / 1440min) = ~210K concurrent' },
        { label: 'Location data/day', value: '1.25M/sec x 100B x 86400 = ~10.8TB/day' },
        { label: 'Matching computations/sec', value: '230 requests x avg 50 candidate drivers = 11,500 scores/sec' },
      ],
    },
    highLevel: {
      components: [
        'Location Service (ingest and index driver positions)',
        'Matching Service (rider-driver pairing algorithm)',
        'Pricing Service (dynamic surge pricing)',
        'ETA Service (route calculation and time estimation)',
        'Trip Service (ride lifecycle management)',
        'Payment Service (fare calculation and charging)',
        'Notification Service (push to driver/rider)',
        'Geospatial Index (efficient nearby driver queries)',
        'Map Service (routing, road network, geocoding)',
      ],
      description: 'When a rider requests a ride, the system queries the geospatial index for available drivers within an expanding radius. Candidate drivers are scored by a matching algorithm (ETA, rating, vehicle type, heading direction). The top driver receives the request. If they decline (or timeout after 15s), the next best driver is offered. Meanwhile, the Location Service continuously ingests GPS updates from all active drivers and maintains the geospatial index. The Pricing Service calculates surge multipliers based on supply-demand ratios in each geographic zone.',
      diagram: `Driver App -> Location Service -> Geospatial Index (Redis/H3 cells)
(GPS every 4s)                    (1.25M updates/sec)

Rider App -> Ride Request -> Matching Service -> Query nearby drivers from Geospatial Index
                                    |
                            Score candidates (ETA, rating, direction)
                                    |
                            Dispatch to best driver -> Push notification
                                    |
                            [Accept/Decline within 15s]
                                    |
                            Trip Service (lifecycle: matched -> pickup -> in_progress -> completed)

Pricing Service: monitors supply/demand per H3 cell -> surge multiplier
ETA Service: road network graph + real-time traffic -> pickup/trip time estimates`,
    },
    deepDive: {
      sections: [
        {
          title: 'Geospatial Indexing with H3',
          content: `The core challenge is: "Find all available drivers within X km of a location" — 230 times per second (16K at peak).

**H3 hexagonal grid:** We divide the world into H3 cells (Uber's open-source hierarchical geospatial indexing system). At resolution 7, each cell is ~5km2. At resolution 9, each cell is ~0.1km2.

**Data structure:** Redis with sorted sets. Key = h3_cell_id, Members = driver_ids, Score = timestamp of last update. To find nearby drivers:
1. Compute the H3 cell for the rider's location
2. Get the ring of neighboring cells (k=1 for 2km radius, k=2 for 5km)
3. Query all driver_ids in those cells
4. Filter by availability status and vehicle type

**Update path:** When a driver's location changes, compute the new H3 cell. If different from the previous cell, remove from old cell set, add to new cell set. This is O(1) per update.

**Why H3 over geohash?** H3 cells are hexagonal — neighbors are equidistant (unlike geohash rectangles where corners are farther than edges). This gives more uniform distance queries.

**Performance:** Redis handles 1.25M writes/sec across a cluster of 20 shards (sharded by H3 cell). Reads for matching: each query touches ~7-19 cells, which maps to a handful of Redis shards.`,
        },
        {
          title: 'Matching Algorithm',
          content: `Matching is not simply "find the closest driver." We optimize for overall system efficiency:

**Scoring function:**
score = w1 * (1/ETA) + w2 * driver_rating + w3 * heading_alignment + w4 * acceptance_probability

**Factors:**
- **ETA to pickup:** Primary factor. Computed from road network, not straight-line distance.
- **Driver rating:** Slightly prefer higher-rated drivers for better user experience.
- **Heading alignment:** A driver already heading toward the rider is preferred over one facing away (less U-turn, faster actual pickup).
- **Acceptance probability:** ML model predicts likelihood a driver will accept (based on trip distance, destination area, driver preferences). Avoid offering to drivers likely to decline.

**Dispatch strategy:**
1. Query 50 nearest available drivers
2. Score all 50 with the matching function
3. Offer to top-ranked driver (15-second timeout)
4. If declined, offer to next (don't re-score, the ranking is still valid within 30s)
5. After 3 declines, expand radius and re-query

**Batch matching (ride pooling):** For shared rides, we use a batching window (5 seconds). Accumulate requests, then solve the assignment problem: minimize total detour for all riders while maximizing vehicle utilization. This is a variant of the vehicle routing problem solved with a greedy heuristic.`,
        },
        {
          title: 'Dynamic Pricing (Surge)',
          content: `Surge pricing balances supply and demand in real-time:

**Zone-based supply/demand:**
- Divide city into zones (H3 cells at resolution 7, ~5km2 each)
- For each zone, compute: demand = ride requests in last 5 minutes, supply = available drivers in zone
- Surge multiplier = demand / supply (smoothed with exponential moving average)

**Pricing formula:** base_fare + (per_km * distance + per_min * time) * surge_multiplier

**Anti-gaming measures:**
- Surge is computed server-side; drivers cannot see the exact multiplier formula
- Cooldown: surge doesn't drop instantly when supply increases (prevents driver circling)
- Cap: maximum surge multiplier (typically 5-8x) to prevent PR disasters

**Rider communication:** Show estimated fare range BEFORE confirming ride. "Due to high demand, your ride will cost $45-55 (1.8x normal rate)." Users can choose to wait for surge to drop.

**Market equilibrium:** Surge incentivizes drivers to move to high-demand areas. Uber publishes heat maps showing surge zones to drivers. This naturally redistributes supply within 10-15 minutes.`,
        },
        {
          title: 'ETA Estimation',
          content: `ETA accuracy is critical — it affects matching quality, pricing, and user trust:

**Road network graph:** Pre-computed weighted graph of all road segments. Weights = travel time (updated every 5 minutes based on real-time traffic).

**Routing algorithm:** Modified Dijkstra's (actually Contraction Hierarchies for speed). Pre-processes the graph offline to enable sub-millisecond shortest-path queries.

**Real-time traffic integration:**
- Aggregate speed data from all active drivers on each road segment
- Feed into the road segment weights
- Historical patterns (rush hour, weekends) as fallback when live data is sparse

**ETA components:**
1. Route distance (from routing engine)
2. Expected speed on each segment (live traffic + historical)
3. Turn delays, traffic signals (learned from historical trip data)
4. Pickup time (walking to car, driver finding exact location)

**ML correction:** A gradient-boosted model corrects the graph-based ETA using features: time of day, weather, local events, road construction. This reduces error from 25% to ~12%.

**Caching:** ETAs between common origin-destination pairs are pre-computed and cached. For a city with 1000 popular zones, that's 1M pairs — refreshed every 5 minutes.`,
        },
        {
          title: 'Trip Lifecycle and State Machine',
          content: `Each trip moves through a state machine:

**States:** REQUESTED -> MATCHED -> DRIVER_EN_ROUTE -> ARRIVED -> IN_PROGRESS -> COMPLETED (or CANCELLED at any point)

**State transitions trigger:**
- REQUESTED -> MATCHED: Matching service finds a driver
- MATCHED -> DRIVER_EN_ROUTE: Driver accepts
- DRIVER_EN_ROUTE -> ARRIVED: Driver within 50m of pickup (GPS-based)
- ARRIVED -> IN_PROGRESS: Driver starts trip (manual or auto-detect rider in vehicle)
- IN_PROGRESS -> COMPLETED: Driver ends trip at destination

**Failure handling:**
- Driver no-show: If driver doesn't arrive within ETA + 5 minutes, auto-cancel and re-match
- Rider no-show: If rider doesn't appear within 5 minutes of ARRIVED, driver can cancel (rider charged fee)
- App crash: Trip state persists server-side. On reconnect, resume from last known state.
- Payment failure: Trip completes normally, payment retried async. Block rider from new trips after 3 failed payments.

**Data storage:** Trip events are stored in an event-sourced log (Kafka). Current state is materialized in a Trip table (PostgreSQL). This gives us full audit trail and ability to replay/reconstruct trip history.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Geospatial index',
          option1: 'H3 hexagonal grid (uniform neighbors, open-source)',
          option2: 'Geohash/Quadtree (simpler, widely supported)',
          chosen: 'H3 hexagonal grid',
          why: 'Hexagonal cells have equidistant neighbors — no corner-case anomalies. Hierarchical resolution supports different city densities. Uber open-sourced this for a reason.',
        },
        {
          decision: 'Matching dispatch',
          option1: 'Offer to closest driver immediately',
          option2: 'Batch requests and solve global assignment',
          chosen: 'Immediate dispatch with scoring (batch for pooling only)',
          why: 'Users expect <10 second match time. Batching adds delay. For pooling, the 5-second batch window is acceptable because users already expect slightly longer matching.',
        },
        {
          decision: 'Location update frequency',
          option1: 'Every 1 second (most accurate, high bandwidth)',
          option2: 'Every 10 seconds (less accurate, low bandwidth)',
          chosen: 'Every 4 seconds (balanced)',
          why: 'At 60 km/h, a car moves 67m in 4 seconds — sufficient accuracy for matching. 1-second updates would 4x our ingestion load (5M updates/sec). During active trips, increase to 2 seconds for smoother tracking.',
        },
        {
          decision: 'Surge pricing granularity',
          option1: 'Per-H3-cell (very localized, fair)',
          option2: 'Per-city-zone (smoother, fewer edge cases)',
          chosen: 'Per-H3-cell with smoothing',
          why: 'City zones are too large — a concert venue should surge without affecting a neighborhood 5km away. But raw per-cell is noisy, so we smooth with neighboring cells and time windows.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Location ingestion: 1.25M GPS updates/second overwhelming the geospatial index',
        'Matching during peak events: 16K requests/sec all competing for the same pool of drivers',
        'ETA computation: road graph queries for 50 candidates per request = 800K route calculations/sec at peak',
        'State machine coordination: ensuring no race conditions in trip state transitions',
        'Cross-region trips: driver in one city, rider destination in another',
      ],
      solutions: [
        'Location ingestion: shard geospatial index by H3 cell across Redis cluster. Each shard handles cells in a geographic region. Writes are embarrassingly parallel.',
        'Peak matching: pre-warm candidate pools. During anticipated spikes (NYE), pre-compute ranked driver lists for popular pickup zones every 30 seconds.',
        'ETA: use Contraction Hierarchies for O(ms) shortest-path. Cache common routes. Batch ETA requests for candidates in the same area.',
        'Trip state: use optimistic locking with version numbers. State transitions are idempotent. Kafka event log provides audit trail for conflict resolution.',
        'Cross-region: federated architecture. Each city is a shard. Cross-city trips are handed off at city boundaries (rare edge case, handled by a coordination service).',
      ],
    },
  },
  externalLinks: [
    { title: 'Uber H3 Geospatial Indexing', url: 'https://www.uber.com/blog/h3/', type: 'article' },
    { title: 'Uber System Design', url: 'https://www.youtube.com/watch?v=umWABit-wbk', type: 'video' },
    { title: 'Uber Marketplace Matching', url: 'https://www.uber.com/blog/uber-big-data-platform/', type: 'article' },
  ],
}
