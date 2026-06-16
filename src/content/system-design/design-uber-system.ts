import { Topic } from '@/types/domain'

export const designUberSystem: Topic = {
  slug: 'design-uber-system',
  name: 'Design Uber',
  description: 'Design a ride-sharing platform with real-time matching, geospatial indexing, ETA calculation, and surge pricing at scale',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['load-balancing', 'message-queues', 'database-sharding'],
  relatedTopics: ['distributed-transactions', 'rate-limiting'],
  tags: ['geospatial', 'real-time', 'matching', 'scale'],
  learn: {
    sections: [
      {
        id: 'problem-breakdown',
        title: 'Core Problems in a Ride-Sharing Platform',
        type: 'text',
        content: {
          body: 'Designing Uber involves solving several interconnected real-time problems at massive scale: tracking millions of driver locations that update every 4 seconds, matching riders to optimal nearby drivers in under 10 seconds, computing accurate ETAs through traffic-aware routing, and dynamically pricing to balance supply and demand.',
          keyPoints: [
            'Location tracking: 1M+ drivers sending GPS updates every 4s = 250K writes/second',
            'Real-time matching: find best driver within seconds considering distance, ETA, and driver state',
            'ETA calculation: predict arrival time using real-time traffic, road network, and historical data',
            'Surge pricing: detect supply-demand imbalance per geographic zone and adjust prices dynamically',
            'Trip lifecycle: manage state machine from request → match → pickup → trip → dropoff → payment',
          ],
          realWorld: 'Uber processes 1M+ driver location updates per second. The matching system (DISCO) evaluates hundreds of potential matches for every ride request. ETA accuracy directly impacts rider satisfaction and driver utilization.',
        },
      },
      {
        id: 'geospatial-indexing',
        title: 'Geospatial Indexing: S2, Geohash, and H3',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Geohash',
              description: 'Encodes lat/lng into a string by recursively subdividing the world into grid cells. Longer string = smaller cell. Nearby points often share prefixes.',
              pros: ['Simple prefix-based queries (WHERE geohash LIKE "9q8y%")', 'Easy to store in any database', 'Well-supported in Redis (GEOADD)'],
              cons: ['Edge effects — nearby points across cell boundaries have different prefixes', 'Cells are not equal area (vary by latitude)', 'Need to query adjacent cells at boundaries'],
              bestFor: 'Simple proximity queries, Redis-based location caching, when prefix queries are needed',
            },
            {
              name: 'S2 Geometry (Google)',
              description: 'Projects Earth onto a cube, subdivides recursively into cells. Each cell has a 64-bit ID. Cells are roughly equal area and have no edge discontinuities.',
              pros: ['Equal-area cells (fair density comparisons)', 'Efficient range queries using S2 cell ranges', 'Covering: approximate any region with minimal cells'],
              cons: ['More complex implementation', 'Cell IDs are not human-readable', 'Requires S2 library'],
              bestFor: 'Production geospatial systems at scale (used by Google Maps, Uber)',
            },
            {
              name: 'H3 (Uber)',
              description: 'Hexagonal grid system with hierarchical resolution levels (0-15). Hexagons have uniform adjacency (6 neighbors vs 4/8 for squares).',
              pros: ['Uniform adjacency (all 6 neighbors equidistant)', 'Better for movement modeling (no diagonal bias)', 'Equal area at same resolution'],
              cons: ['Cannot perfectly tile a sphere (some pentagons)', 'Newer, less ecosystem support', 'Not prefix-queryable like geohash'],
              bestFor: 'Ride-sharing matching, demand prediction, surge pricing zones (used by Uber)',
            },
          ],
        },
      },
      {
        id: 'driver-location-system',
        title: 'Driver Location Tracking at Scale',
        type: 'text',
        content: {
          body: 'The location service is the backbone of any ride-sharing system. It must ingest millions of GPS updates per second and support ultra-low-latency spatial queries.',
          keyPoints: [
            'Write path: Driver app sends location every 4s → API gateway → Kafka → Location service → in-memory spatial index',
            'Storage: in-memory ring buffer per driver (last N positions) + Redis/Memcached for hot lookups + time-series DB for historical',
            'Spatial index: in-memory quadtree or R-tree, partitioned by H3 cell; rebuilt every few seconds from incoming updates',
            'Query: "find available drivers within 3km of (lat, lng)" → compute covering H3 cells → query index for drivers in those cells → filter by distance and availability',
            'Sharding: partition by geographic region (city), replicate for read scalability',
          ],
          realWorld: 'Uber\'s DISCO system uses a combination of Google S2 cells and in-memory spatial indexes. Driver locations are kept in memory (not disk) because 4-second-old data from disk is too stale for matching.',
        },
      },
      {
        id: 'matching-algorithm',
        title: 'Real-Time Rider-Driver Matching',
        type: 'text',
        content: {
          body: 'When a rider requests a ride, the system must find the optimal driver within seconds. This is not just "find nearest" — it is a real-time optimization problem.',
          keyPoints: [
            'Step 1: Query spatial index for available drivers within radius (start with 1km, expand if needed)',
            'Step 2: Calculate ETA from each candidate driver to rider (not straight-line distance — actual road network)',
            'Step 3: Score candidates: ETA weight + driver rating + acceptance rate + trip efficiency (minimize dead miles)',
            'Step 4: Dispatch request to top-scored driver; timeout (15s) → try next candidate',
            'Batched matching: in high-demand areas, batch multiple requests and solve assignment optimally (Hungarian algorithm or approximation)',
          ],
          realWorld: 'Uber\'s matching system evaluates ~100 candidates per request in under 2 seconds. In busy times, batched matching improves overall system efficiency by 10-20% compared to greedy nearest-first.',
        },
      },
      {
        id: 'surge-pricing-eta',
        title: 'Surge Pricing and ETA Calculation',
        type: 'text',
        content: {
          body: 'Surge pricing balances supply and demand dynamically. ETA calculation powers both matching quality and rider experience.',
          keyPoints: [
            'Surge: divide city into H3 hexagonal zones; compute demand (ride requests/min) / supply (available drivers) per zone',
            'Surge multiplier: when ratio exceeds threshold (e.g., >2x demand vs supply), apply price multiplier (1.5x, 2x, etc.)',
            'Surge goal: higher prices reduce demand AND incentivize more drivers to enter the zone — equilibrium',
            'ETA calculation: Dijkstra/A* on road network graph, weighted by real-time traffic speeds from driver GPS traces',
            'ETA model: ML model trained on historical trip data — accounts for time of day, weather, events, road closures',
          ],
          realWorld: 'Uber uses H3 hexagons for surge zones (resolution ~7, about 0.7km edge). ETA predictions use a graph neural network trained on billions of historical trips. Surge pricing reduced rider wait times by 30% in high-demand areas.',
        },
      },
    ],
  },
  visualize: {
    type: 'ride-sharing-simulator',
    description: 'Simulate a ride-sharing city with drivers moving, riders requesting, and the matching algorithm working in real-time',
    controls: [
      {
        id: 'grid-system',
        type: 'select',
        label: 'Spatial Index',
        options: ['geohash', 's2-cells', 'h3-hexagons'],
        defaultValue: 'h3-hexagons',
      },
      {
        id: 'driver-count',
        type: 'slider',
        label: 'Active Drivers',
        min: 10,
        max: 200,
        defaultValue: 50,
      },
      {
        id: 'request-rate',
        type: 'slider',
        label: 'Ride Requests/min',
        min: 1,
        max: 100,
        unit: 'req/min',
        defaultValue: 20,
      },
      {
        id: 'surge-enabled',
        type: 'toggle',
        label: 'Enable surge pricing',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Normal Operations',
        description: 'Balanced supply and demand — observe matching in real-time with low ETAs',
        config: { gridSystem: 'h3-hexagons', driverCount: 50, requestRate: 20, surgeEnabled: false },
      },
      {
        name: 'Concert Ends (Demand Spike)',
        description: 'Sudden demand spike in one zone — observe surge pricing activate and drivers rebalance',
        config: { gridSystem: 'h3-hexagons', driverCount: 50, requestRate: 80, surgeEnabled: true },
      },
      {
        name: 'Sparse Coverage',
        description: 'Few drivers spread over large area — observe expanded search radius and longer ETAs',
        config: { gridSystem: 'h3-hexagons', driverCount: 10, requestRate: 15, surgeEnabled: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-uber',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design the backend for a ride-sharing platform operating in 100 cities with 2M active drivers and 20M daily trips. Focus on: (1) the driver location ingestion and querying system, (2) the matching algorithm, (3) surge pricing, and (4) the trip lifecycle management. The system must match a rider to a driver within 10 seconds and handle 50K concurrent trip requests at peak.',
        requirements: [
          'Design the location tracking pipeline (ingestion, storage, spatial querying)',
          'Choose a geospatial indexing strategy and justify the choice',
          'Design the matching algorithm (not just nearest-driver)',
          'Implement surge pricing with clear zone definition and pricing logic',
          'Handle the complete trip state machine with failure cases',
          'Address scalability: how to partition the system across 100 cities',
        ],
        hints: [
          'Partition by city — each city can be an independent deployment for location and matching services.',
          'Driver locations are best kept in memory (Redis or custom in-memory index) — 4-second-old disk data is too stale.',
          'Matching is not just distance — consider ETA (accounts for traffic and road network), driver heading, and acceptance probability.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'uber-system-design',
        difficulty: 'advanced',
        question: 'Design the complete backend system for Uber. The system operates in 100 cities, with 2M active drivers sending location updates every 4 seconds, and handling 20M rides per day (peak: 50K concurrent ride requests). Cover: location tracking and spatial indexing, real-time matching, ETA calculation, surge pricing, trip lifecycle, and payment. Discuss how you shard/partition the system, handle failures (driver app crash mid-trip, payment failure), and ensure the system stays responsive under extreme demand (New Year\'s Eve).',
        rubric: [
          { dimension: 'Location system', criteria: 'High-throughput ingestion pipeline, in-memory spatial index, appropriate geospatial scheme (S2/H3)' },
          { dimension: 'Matching', criteria: 'Multi-factor matching (ETA, not distance), handles timeout/rejection, batching for efficiency' },
          { dimension: 'Surge pricing', criteria: 'Zone-based supply/demand calculation, multiplier logic, feedback loop (price → behavior change)' },
          { dimension: 'Scale and partitioning', criteria: 'City-based partitioning, handles 250K location writes/sec, 50K concurrent matches' },
          { dimension: 'Failure handling', criteria: 'Trip state machine survives crashes, payment failure recovery, driver disconnect handling' },
        ],
        referenceSolution: `**High-Level Architecture:**

Services: API Gateway, Location Service, Matching Service (DISCO), Trip Service, Pricing/Surge Service, Payment Service, ETA Service, Notification Service

Partitioning: by city (each city = independent Location + Matching deployment). Global services: Payment, User profiles.

---

**1. Location Tracking System:**

Ingestion Pipeline:
- Driver app → API Gateway → Kafka (partitioned by city) → Location Service consumers
- Throughput: 2M drivers × 1 update/4s = 500K writes/sec (across all cities)
- Per-city: largest city ~50K updates/sec

Storage:
- Hot: Redis with GEO commands (GEOADD, GEOSEARCH) — driver_id → {lat, lng, heading, speed, status}
- Alternative: custom in-memory spatial index (H3 cell → set of driver_ids)
- Cold: time-series DB (InfluxDB/TimescaleDB) for historical routes, analytics, ETA training

Spatial Index:
- H3 hexagons at resolution 7 (~5.16 km² per hex)
- Each hex maintains a sorted set of available drivers
- "Find drivers near point" → compute covering H3 cells (center + ring-1) → union all drivers → filter by actual distance + availability

---

**2. Real-Time Matching (DISCO):**

When ride request arrives:
1. Query Location Service: available drivers in expanding rings (500m, 1km, 2km, 5km)
2. For top ~50 candidates, call ETA Service for road-network-based pickup ETA
3. Score: 0.6×ETA + 0.2×acceptance_probability + 0.1×driver_rating + 0.1×trip_efficiency
4. Dispatch to highest-scored driver (push notification)
5. Timeout 15s → try next candidate (up to 3 attempts before showing "no drivers available")

Batched matching (high demand):
- In surge zones, batch requests over 2s window
- Solve bipartite matching (riders × drivers) to minimize total ETA
- 10-20% efficiency improvement over greedy sequential matching

---

**3. Surge Pricing:**

Zone definition: H3 resolution 8 hexagons (~0.74 km²)
Calculation (every 60 seconds per zone):
- Demand = ride_requests_last_5min / 5
- Supply = available_drivers_in_zone
- Ratio = demand / supply
- Multiplier: 1.0x if ratio <1.5, linear scale 1.0-3.0x for ratio 1.5-5.0, cap at 3.0x

Feedback loop:
- Higher price → some riders cancel (demand decreases)
- Higher price → drivers see surge on map, drive toward zone (supply increases)
- System reaches equilibrium within 5-10 minutes

Display: show surge zones on rider app before they request (informed pricing)

---

**4. Trip Lifecycle (State Machine):**

States: REQUESTED → MATCHED → DRIVER_EN_ROUTE → ARRIVED → IN_TRIP → COMPLETED → PAYMENT_PROCESSED

Orchestrated via Temporal workflow (per trip):
- State persisted durably — survives service crashes
- Each state transition triggers events (driver notification, rider notification, tracking)

Failure handling:
- **Driver crashes mid-trip**: detect via heartbeat timeout (no GPS update for 60s) → alert support, attempt to contact driver, offer rider a new match
- **Payment failure**: trip completes, async payment retry (3 attempts) → if all fail, flag account and send notification
- **Driver rejects match**: move to next candidate immediately, no penalty for first rejection per hour

---

**5. ETA Service:**

- Road network graph (OpenStreetMap data), partitioned by city
- Edge weights: speed = f(road_type, time_of_day, real_time_traffic)
- Real-time traffic: aggregate driver GPS speeds per road segment (moving average over last 5 min)
- Algorithm: A* with traffic-aware weights for individual ETAs; precomputed contraction hierarchies for batch queries
- ML correction: historical model adjusts graph-based ETA (accounts for pickup time, building access, etc.)

---

**6. Extreme Demand (New Year's Eve):**

- Pre-provision 3x capacity in Location and Matching services (known event)
- Aggressive surge pricing activates early (prevents system overload)
- Queue ride requests when match latency exceeds 10s (show "finding your driver..." with position in queue)
- Degrade non-critical features: disable pooling matching, simplify ETA to straight-line estimate
- Circuit breaker on Payment service (defer payment processing, complete trips optimistically)`,
        keyPoints: [
          'Location data must be in-memory for matching — disk latency is too high for real-time matching',
          'H3/S2 geospatial indexing enables efficient spatial queries without full table scans',
          'Matching is a multi-factor optimization, not just nearest-driver',
          'Surge pricing is a feedback mechanism — it changes both demand and supply behavior',
          'Trip lifecycle as a durable state machine (Temporal) survives any single service failure',
          'Partition by city for natural geographic isolation and independent scaling',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Uber Engineering - DISCO: Uber\'s Dispatch System', url: 'https://www.uber.com/blog/engineering/', type: 'article' },
    { title: 'H3: Uber\'s Hexagonal Hierarchical Spatial Index', url: 'https://www.uber.com/blog/h3/', type: 'article' },
    { title: 'Google S2 Geometry Library', url: 'https://s2geometry.io/', type: 'documentation' },
    { title: 'Designing Uber - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'article' },
  ],
}
