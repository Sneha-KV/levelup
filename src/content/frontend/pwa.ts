import { Topic } from '@/types/domain'

export const pwa: Topic = {
  slug: 'pwa',
  name: 'PWA Architecture',
  description: 'Build Progressive Web Apps with service worker lifecycle management, advanced caching strategies, offline support, push notifications, and installability for native-like experiences',
  domainSlug: 'frontend',
  category: 'architecture',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['javascript-essentials', 'performance'],
  relatedTopics: ['offline-first', 'rendering-strategies', 'frontend-security'],
  tags: ['PWA', 'service-worker', 'cache-api', 'offline', 'push-notifications', 'installability'],
  learn: {
    sections: [
      {
        id: 'pwa-overview',
        title: 'What Makes a PWA',
        type: 'text',
        content: {
          body: 'A Progressive Web App is a web application that uses modern web capabilities to deliver an app-like experience. PWAs are installable, work offline, can receive push notifications, and load instantly — blurring the line between web and native apps.',
          keyPoints: [
            'Three pillars: HTTPS (secure context), Web App Manifest (installability metadata), Service Worker (offline + caching)',
            'Progressive enhancement: works as a regular website in unsupported browsers, enhanced in capable ones',
            'Installable: users can add to home screen, launches in standalone window without browser chrome',
            'Offline-capable: service worker intercepts network requests, serves cached responses when offline',
            'Engagement: push notifications, background sync, and badging API for re-engagement',
          ],
          realWorld: 'Twitter Lite (now X) is a PWA that reduced data consumption by 70%, increased pages per session by 65%, and saw 75% increase in tweets sent. It loads in under 3 seconds on 3G networks and works offline for reading cached tweets.',
        },
      },
      {
        id: 'service-worker-lifecycle',
        title: 'Service Worker Lifecycle',
        type: 'text',
        content: {
          body: 'The service worker lifecycle (install, activate, fetch) is deliberately complex to ensure reliability. Understanding each phase is critical for correct cache management, update propagation, and avoiding stale content bugs.',
          keyPoints: [
            'Install: triggered on first registration or when SW file changes. Pre-cache critical assets in this phase (cache.addAll())',
            'Activate: fires after install, when no other SW controls the page. Clean up old caches here (delete outdated cache versions)',
            'Fetch: intercepts every network request from controlled pages. Implement caching strategy (cache-first, network-first, etc.)',
            'Waiting: a new SW installs but waits until all tabs using the old SW are closed — prevents breaking active sessions',
            'skipWaiting() + clients.claim(): force immediate activation — use carefully, can break in-flight requests',
          ],
          realWorld: 'Starbucks PWA pre-caches the entire menu and ordering flow during the install phase. Users can browse the full menu, customize drinks, and add to cart while completely offline — the order syncs when connectivity returns.',
        },
      },
      {
        id: 'caching-strategies',
        title: 'Cache API Strategies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Cache First (Cache Falling Back to Network)',
              description: 'Check cache first. If cached, return immediately. If not cached, fetch from network, cache the response, then return it.',
              pros: ['Fastest response for cached assets', 'Works offline for cached content', 'Reduces server load'],
              cons: ['Users see stale content until cache is updated', 'Requires cache invalidation strategy', 'Not suitable for dynamic API data'],
              bestFor: 'Static assets (fonts, images, CSS/JS bundles), app shell, rarely-changing content',
            },
            {
              name: 'Network First (Network Falling Back to Cache)',
              description: 'Try network first. If successful, cache and return. If network fails (offline), fall back to cached version.',
              pros: ['Always shows freshest content when online', 'Graceful offline fallback', 'Good for frequently updated content'],
              cons: ['Slower than cache-first (network latency)', 'Offline content may be stale', 'More network requests'],
              bestFor: 'API responses, user-generated content, news feeds — freshness matters but offline fallback is needed',
            },
            {
              name: 'Stale While Revalidate (SWR)',
              description: 'Return cached version immediately (stale) while fetching fresh version in background. Update cache for next request.',
              pros: ['Instant response (cache speed)', 'Content eventually fresh (background update)', 'Best of both cache-first and network-first'],
              cons: ['User sees stale content on current visit (fresh on next)', 'More complex implementation', 'Background fetch consumes bandwidth'],
              bestFor: 'Content that changes moderately: user profiles, product listings, semi-dynamic pages',
            },
            {
              name: 'Network Only',
              description: 'Always go to network, never cache. The service worker passes through without intercepting.',
              pros: ['Always fresh data', 'No cache management needed', 'Simple implementation'],
              cons: ['Fails completely when offline', 'No performance benefit from caching', 'Full server load on every request'],
              bestFor: 'Real-time data (stock prices, live scores), analytics pings, POST/PUT/DELETE requests',
            },
          ],
        },
      },
      {
        id: 'app-shell-model',
        title: 'App Shell Architecture',
        type: 'text',
        content: {
          body: 'The App Shell model separates the minimal UI structure (shell) from dynamic content. The shell is pre-cached during service worker install and loads instantly, while content is fetched dynamically — achieving native-app-like instant loading.',
          keyPoints: [
            'App shell = HTML skeleton + CSS + JS framework code + navigation chrome. Pre-cached in SW install event',
            'Content is loaded dynamically into the shell via API calls (works with any rendering strategy)',
            'First load: serve app shell from cache instantly (<100ms), then hydrate with dynamic content',
            'Subsequent loads: shell is always cached, only content needs network — dramatically faster perceived load',
            'Combine with streaming: serve cached shell immediately, stream dynamic content as it resolves',
          ],
          realWorld: 'Google Inbox (now Gmail) pioneered the app shell model — the navigation, compose button, and layout rendered instantly from cache while email content loaded from the server. Users perceived the app as "instant" even on slow connections.',
        },
      },
      {
        id: 'push-and-installability',
        title: 'Push Notifications & Installability',
        type: 'text',
        content: {
          body: 'Push notifications and installability transform a website into an engaging, app-like experience. Push re-engages users when the browser is closed; installability removes browser chrome and adds home screen presence.',
          keyPoints: [
            'Push API: server sends notifications via push service even when app is closed. Requires user permission + subscription endpoint',
            'Notification flow: server → push service (FCM/APNs) → service worker push event → self.registration.showNotification()',
            'Web App Manifest: JSON file declaring name, icons, theme color, display mode (standalone/fullscreen), start URL',
            'Install criteria: HTTPS + manifest + service worker + engagement heuristic (varies by browser)',
            'beforeinstallprompt event: customize install UX — show your own install button at the right moment',
          ],
          realWorld: 'Pinterest PWA increased user engagement by 60% with install prompts and push notifications. Their custom install banner (triggered after users pin 3 items) converts at 4x the rate of the browser-default prompt.',
        },
      },
    ],
  },
  visualize: {
    type: 'pwa-viz',
    description: 'Visualize the service worker lifecycle and caching strategies — see how requests flow through cache and network under different conditions',
    controls: [
      {
        id: 'caching-strategy',
        type: 'select',
        label: 'Caching Strategy',
        options: ['cache-first', 'network-first', 'stale-while-revalidate', 'network-only'],
        defaultValue: 'stale-while-revalidate',
      },
      {
        id: 'network-state',
        type: 'select',
        label: 'Network State',
        options: ['online-fast', 'online-slow', 'offline'],
        defaultValue: 'online-fast',
      },
      {
        id: 'cache-state',
        type: 'select',
        label: 'Cache State',
        options: ['empty', 'stale', 'fresh'],
        defaultValue: 'stale',
      },
      {
        id: 'show-lifecycle',
        type: 'toggle',
        label: 'Show SW lifecycle events',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'First Visit (Empty Cache)',
        description: 'See how the service worker installs and pre-caches the app shell on first visit',
        config: { cachingStrategy: 'cache-first', networkState: 'online-fast', cacheState: 'empty', showLifecycle: true },
      },
      {
        name: 'Offline with Stale Cache',
        description: 'Network fails — see how different strategies handle offline with cached content',
        config: { cachingStrategy: 'network-first', networkState: 'offline', cacheState: 'stale', showLifecycle: false },
      },
      {
        name: 'SWR on Slow Network',
        description: 'Stale-while-revalidate returns cached content instantly while background-fetching fresh data',
        config: { cachingStrategy: 'stale-while-revalidate', networkState: 'online-slow', cacheState: 'stale', showLifecycle: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'pwa-architecture-design',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the PWA architecture for a food delivery app (like DoorDash/UberEats). The app must work offline for browsing the menu and viewing past orders, sync new orders when connectivity returns, send push notifications for order status updates, and be installable. Design the caching strategy for different resource types, the offline sync mechanism, and the update flow when a new version is deployed.',
        requirements: [
          'Define caching strategies per resource type: app shell, menu data, images, user profile, order history',
          'Design the offline ordering flow: how orders are queued and synced when connectivity returns',
          'Plan the push notification architecture for real-time order status (placed → preparing → delivering → delivered)',
          'Handle SW updates: how users get new features without breaking their current session',
          'Address cache storage limits and eviction strategy for restaurant images and menu data',
        ],
        hints: [
          'App shell (HTML/CSS/JS) = cache-first with versioned cache names. Menu data = stale-while-revalidate (menus change daily). Restaurant images = cache-first with LRU eviction. Orders API = network-first with offline queue.',
          'For offline ordering: use Background Sync API. Queue the order in IndexedDB when offline, register a sync event. When connectivity returns, the service worker fires the sync event and POSTs the queued order.',
          'For SW updates: use the "stale-while-revalidate for the app itself" pattern — serve current cached version immediately, download new SW in background, show an "update available" toast, apply on next navigation.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'pwa-at-scale',
        difficulty: 'advanced',
        question: 'You are architecting a PWA for an airline (like United or Delta). The app handles: flight search and booking, boarding passes (must work offline at the gate), real-time flight status with push notifications, seat maps, and loyalty program data. Design the complete PWA architecture. Address: which data must be available offline and how you ensure it, how you handle the critical boarding pass use case (gate has no WiFi), cache versioning and update strategy for a frequently-updated app, push notification architecture for flight alerts, and how you handle the app across the booking journey (search → book → check-in → board → in-flight).',
        rubric: [
          { dimension: 'Offline strategy', criteria: 'Identifies critical offline data (boarding pass, flight details) and ensures they are pre-cached aggressively. Addresses the gate scenario where network is unavailable' },
          { dimension: 'Caching architecture', criteria: 'Assigns appropriate strategies per data type. Handles cache versioning, storage quotas, and selective eviction' },
          { dimension: 'Push notifications', criteria: 'Designs flight status notification flow including subscription management, server architecture, and user preferences' },
          { dimension: 'Update strategy', criteria: 'Balances fresh features with session stability. Addresses what happens if a user has a stale SW during check-in' },
          { dimension: 'Security considerations', criteria: 'Addresses secure storage of sensitive data (booking refs, loyalty numbers), cache encryption, and token refresh while offline' },
        ],
        referenceSolution: `**Offline-Critical Data (Pre-cached Aggressively):**
- Boarding pass: cached as both rendered HTML and raw data (QR code generated client-side) after check-in
- Flight itinerary: destination, times, gate, seat — cached on booking confirmation
- Loyalty card/number: cached in IndexedDB with encryption at rest
- App shell + all UI assets: pre-cached on install, versioned per deployment
- Strategy: after check-in, proactively trigger a "prepare for offline" routine that caches all boarding-day data

**Caching Strategy per Resource:**
- App shell (HTML/CSS/JS): Cache-first with versioned cache names (v1.2.3). SW install pre-caches
- Flight search results: Network-only (real-time pricing, no caching)
- Booked itinerary details: Network-first with offline fallback (stale is acceptable — itinerary rarely changes)
- Boarding pass: Cache-first after check-in + background refresh (gate info can change)
- Seat maps: Stale-while-revalidate (seat map rarely changes between views)
- Loyalty data: Cache-first with daily refresh (points/status update slowly)
- Airport maps/images: Cache-first with LRU eviction (limit: 50MB for images)

**Push Notification Architecture:**
- Subscription: user opts in after booking, selects preferences (gate changes, delays, boarding)
- Server: flight status service → event bus → push dispatch service → FCM/APNs/Web Push
- Events: booking confirmed, check-in open, gate assigned, gate changed, boarding started, delay alert, cancellation
- Payload: minimal data in push payload, SW fetches full details on notification click
- Quiet hours: respect user time zone, bundle non-urgent notifications

**Update Strategy:**
- Background SW update check every page load (navigator.serviceWorker.register() returns updatefound)
- Non-critical updates: show subtle "refresh for new features" banner, apply on next navigation
- Critical updates (security, API changes): use postMessage to notify all clients, show modal requiring refresh
- Version pinning: API responses include min-supported-client version. If cached SW is below, force update
- Boarding day protection: disable auto-updates during day-of-travel window (24h before departure)

**Security:**
- Sensitive data (booking refs, loyalty number): store in IndexedDB, encrypt with Web Crypto API using key derived from user session
- Auth tokens: httpOnly cookies (not accessible from SW) + short-lived access tokens in memory
- Cache security: sensitive responses (boarding pass) stored with X-SW-Cache-Encrypted header, encrypted before caching
- Token refresh: if refresh fails (offline), grace period allows access to cached content. On reconnect, silent refresh
- Clear all cached sensitive data on logout (caches.delete() + indexedDB.deleteDatabase())`,
        keyPoints: [
          'PWAs for mission-critical use cases (boarding passes) must proactively pre-cache data — you cannot rely on network at the gate',
          'Different resource types demand different caching strategies — there is no one-size-fits-all approach',
          'Push notifications require careful UX design (preferences, quiet hours, bundling) to avoid notification fatigue',
          'SW updates must balance freshness with session stability — never break an active booking/check-in flow',
          'Sensitive data in caches needs encryption and explicit cleanup — browser caches persist until explicitly deleted',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Service Worker API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API', type: 'documentation' },
    { title: 'The Offline Cookbook - web.dev', url: 'https://web.dev/articles/offline-cookbook', type: 'article' },
    { title: 'Learn PWA - web.dev', url: 'https://web.dev/learn/pwa', type: 'documentation' },
    { title: 'Workbox - Google Chrome DevRel', url: 'https://developer.chrome.com/docs/workbox', type: 'documentation' },
  ],
}
