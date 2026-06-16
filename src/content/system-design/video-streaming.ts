import { Topic } from '@/types/domain'

export const videoStreaming: Topic = {
  slug: 'video-streaming',
  name: 'Design Video Streaming',
  description: 'Design a video streaming platform with transcoding, adaptive bitrate, and global CDN delivery',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['caching', 'message-queues', 'load-balancing'],
  relatedTopics: ['api-design', 'database-sharding'],
  tags: ['video', 'transcoding', 'CDN', 'adaptive-bitrate', 'streaming'],
  learn: {
    sections: [
      {
        id: 'streaming-overview',
        title: 'Video Streaming Architecture Overview',
        type: 'text',
        content: {
          body: 'A video streaming platform (Netflix, YouTube, Twitch) must handle two fundamentally different workloads: (1) video upload and processing pipeline (write path) and (2) video playback and delivery (read path). The write path is compute-intensive (transcoding), while the read path is bandwidth-intensive (serving video segments globally).',
          keyPoints: [
            'Upload pipeline: upload → transcoding → quality variants → CDN distribution',
            'Playback: client requests video manifest → fetches segments at appropriate quality',
            'Transcoding is the most expensive operation: 1 hour of 4K video takes 10-50 CPU-hours to process',
            'CDN is the key to scale: 90%+ of video bytes are served from edge caches, not origin',
          ],
          realWorld: 'Netflix serves 15% of global internet bandwidth. YouTube processes 500+ hours of video uploads per minute. Netflix transcodes every title into 1200+ video files (different resolutions, bitrates, codecs).',
        },
      },
      {
        id: 'transcoding-pipeline',
        title: 'Transcoding Pipeline (DAG Architecture)',
        type: 'text',
        content: {
          body: 'Video transcoding converts a raw uploaded file into multiple renditions (resolution + bitrate + codec combinations). This is modeled as a Directed Acyclic Graph (DAG) where each node is a processing task with dependencies. The DAG structure enables parallel execution of independent tasks.',
          keyPoints: [
            'DAG stages: Video split → parallel segment transcoding → audio processing → thumbnail generation → manifest creation',
            'Each video is split into segments (2-10 seconds) for parallel processing and adaptive streaming',
            'Output: multiple quality variants (e.g., 240p/400kbps, 480p/1Mbps, 720p/3Mbps, 1080p/6Mbps, 4K/16Mbps)',
            'Audio tracks processed separately: multiple languages, codecs (AAC, AC3, Dolby Atmos)',
          ],
          realWorld: 'Netflix\'s transcoding pipeline (Cosmos) processes each title as a DAG of micro-services. YouTube uses Borg (Kubernetes predecessor) to schedule transcoding jobs across a massive GPU fleet.',
        },
      },
      {
        id: 'adaptive-bitrate',
        title: 'Adaptive Bitrate Streaming (ABR)',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'HLS (HTTP Live Streaming)',
              description: 'Apple\'s protocol. Video split into .ts segments (2-10s each). Manifest file (.m3u8) lists all available quality levels and segment URLs.',
              pros: ['Universal browser support', 'Works through standard HTTP/CDN infrastructure', 'Simple implementation'],
              cons: ['Higher latency (segment-based: 6-30s typical)', 'Apple-originated (historically iOS-focused)'],
              bestFor: 'VOD platforms, broad device compatibility (Netflix, Disney+)',
            },
            {
              name: 'DASH (Dynamic Adaptive Streaming over HTTP)',
              description: 'Open standard (MPEG). Uses .mpd manifest and .m4s segments. Codec-agnostic, supports DRM natively.',
              pros: ['Open standard (no vendor lock-in)', 'Codec-agnostic', 'More flexible manifest format (MPD)'],
              cons: ['Not supported on iOS Safari natively', 'Slightly more complex implementation'],
              bestFor: 'Cross-platform streaming with advanced features (YouTube, Hulu)',
            },
            {
              name: 'CMAF (Common Media Application Format)',
              description: 'Unification format: single set of media segments compatible with both HLS and DASH manifests. Reduces storage and encoding cost by 50%.',
              pros: ['Single encode serves both HLS and DASH', 'Reduced storage costs', 'Chunked transfer enables lower latency (2-3s)'],
              cons: ['Newer standard, less legacy support', 'Requires fMP4 container'],
              bestFor: 'Modern platforms wanting unified pipeline (reducing duplicate storage)',
            },
          ],
        },
      },
      {
        id: 'cdn-delivery',
        title: 'CDN & Content Delivery',
        type: 'text',
        content: {
          body: 'Video streaming requires a Content Delivery Network to serve terabits/second of traffic globally. Popular content is cached at edge locations close to users, dramatically reducing latency and origin load. Netflix takes this further with Open Connect — their own CDN hardware placed inside ISP data centers.',
          keyPoints: [
            'CDN caches video segments at edge locations — first viewer fetches from origin, subsequent viewers hit edge cache',
            'Popular content (top 10% of videos) accounts for 90%+ of bandwidth — hot content is always cached',
            'Origin shield: intermediate cache layer between CDN edge and origin to prevent thundering herd',
            'Multi-CDN strategy: route to fastest/cheapest CDN per user location (Akamai, CloudFront, Fastly)',
          ],
          realWorld: 'Netflix Open Connect: custom servers (100TB+ storage each) installed directly in ISP data centers worldwide. Serves 95% of traffic without crossing the public internet. YouTube uses Google\'s global edge network spanning 200+ countries.',
        },
      },
      {
        id: 'upload-recommendations',
        title: 'Upload Flow & Recommendation System',
        type: 'text',
        content: {
          body: 'The upload flow must handle large files (hours of 4K content = 100GB+) reliably, while the recommendation system drives 80%+ of views by suggesting relevant content. Both are critical to platform success.',
          keyPoints: [
            'Resumable upload: chunk file into 5MB parts, upload in parallel, resume from last completed chunk on failure',
            'Pre-signed URLs: client uploads directly to object storage (S3), bypassing application servers',
            'Upload triggers transcoding DAG: event-driven pipeline processes video asynchronously',
            'Recommendations: collaborative filtering (users who watched X also watched Y) + content-based (genre, actors, tags)',
          ],
          realWorld: 'YouTube uses resumable uploads via their API (supports files up to 256GB). Netflix\'s recommendation system drives 80% of content watched — worth $1B/year in retention value by their estimates.',
        },
      },
    ],
  },
  visualize: {
    type: 'video-pipeline-flow',
    description: 'Visualize the video upload → transcoding → CDN delivery → adaptive playback pipeline',
    controls: [
      {
        id: 'pipeline-stage',
        type: 'select',
        label: 'Pipeline Stage',
        options: ['upload', 'transcoding', 'cdn-delivery', 'playback'],
        defaultValue: 'transcoding',
      },
      {
        id: 'video-quality',
        type: 'select',
        label: 'Viewer Bandwidth',
        options: ['low-1mbps', 'medium-5mbps', 'high-20mbps'],
        defaultValue: 'medium-5mbps',
      },
      {
        id: 'cdn-hit',
        type: 'toggle',
        label: 'CDN Cache Hit',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Video Upload & Transcoding',
        description: 'Creator uploads 4K video — watch DAG split into parallel transcoding tasks',
        config: { pipelineStage: 'transcoding', videoQuality: 'high-20mbps', cdnHit: true },
      },
      {
        name: 'Adaptive Bitrate Playback',
        description: 'Viewer on mobile — bandwidth drops, player switches from 1080p to 480p seamlessly',
        config: { pipelineStage: 'playback', videoQuality: 'low-1mbps', cdnHit: true },
      },
      {
        name: 'CDN Cache Miss (New Video)',
        description: 'First viewer in region — segment fetched from origin, cached at edge for subsequent viewers',
        config: { pipelineStage: 'cdn-delivery', videoQuality: 'medium-5mbps', cdnHit: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-video-streaming',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a video streaming platform like Netflix that handles 200M subscribers globally with 100M concurrent streams during peak hours. Creators upload content that must be available for streaming within 4 hours. The platform must support 4K HDR content and work on devices from Smart TVs to mobile phones on 3G networks. Design the end-to-end system from upload to playback.',
        requirements: [
          'Design the transcoding pipeline as a DAG — specify the stages, parallelism strategy, and how to handle transcoding failures (partial retries)',
          'Explain the adaptive bitrate streaming mechanism — how does the player decide when to switch quality levels?',
          'Design the CDN strategy for global delivery — how do you handle a new show launch where millions of viewers start simultaneously?',
          'Design the upload flow for large files (up to 100GB) with reliability guarantees (resumable, no data loss)',
          'Address DRM (Digital Rights Management) — how do you prevent unauthorized copying while maintaining playback performance?',
        ],
        hints: [
          'For the transcoding DAG: split video into independent segments (GOP-aligned), transcode segments in parallel across a worker fleet. Each segment produces all quality variants independently. If one segment fails, retry only that segment — do not restart the entire job.',
          'For ABR quality switching: the player monitors buffer level and download throughput. If buffer drops below 5s OR measured bandwidth < current bitrate for 3 consecutive segments, switch DOWN. Switch UP only when bandwidth exceeds next level by 1.5x for 5+ seconds (hysteresis prevents oscillation).',
          'For new show launch (thundering herd): pre-warm CDN edges in top markets 1 hour before launch. Use origin shield to absorb cache misses. Stagger availability by region (rolling midnight release) to spread load. Netflix pre-positions entire catalog on Open Connect boxes.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'video-streaming-assessment',
        difficulty: 'advanced',
        question: 'Netflix is launching a live sports streaming feature (think NFL games) to complement their on-demand catalog. Live streaming has fundamentally different requirements from VOD: sub-5-second latency (fans cannot be 30 seconds behind), millions of concurrent viewers for a single event, and zero tolerance for buffering during the game. Design the live streaming architecture. How does it differ from their existing VOD pipeline? How do you handle a Super Bowl scenario with 100M+ simultaneous viewers watching the same stream? Address: encoding, delivery, latency, scalability, and failover.',
        rubric: [
          { dimension: 'Live encoding', criteria: 'Real-time encoding (no DAG/offline processing). Discusses encoder redundancy (1+1), GOP size tradeoff (shorter = lower latency, worse compression), codec choice for live (H.264 for compatibility vs HEVC/AV1 for quality)' },
          { dimension: 'Low-latency delivery', criteria: 'Addresses chunked transfer (CMAF low-latency), segment size tradeoff (1-2s segments), HTTP/2 push or WebSocket for manifest updates, CDN TTL near-zero for live segments' },
          { dimension: 'Scale for single event', criteria: '100M viewers on ONE stream — CDN architecture for live (multicast-like tree), edge capacity planning, origin shield, pre-warming. Discusses why this is harder than VOD (all viewers need same segment simultaneously)' },
          { dimension: 'Failover & redundancy', criteria: 'Encoder failover (hot standby), CDN failover (multi-CDN), source feed redundancy (multiple ingest points), player recovery from stall' },
          { dimension: 'Live-specific challenges', criteria: 'DVR/rewind during live, ad insertion (SSAI), clock synchronization across viewers, spoiler-free experience at different latencies' },
        ],
        referenceSolution: `**Live vs VOD Architecture Differences:**
- VOD: Offline transcoding (hours), stored on CDN, viewer starts from beginning
- Live: Real-time encoding (<1s latency budget), segments expire quickly, all viewers at same point
- VOD segments are immutable (cache forever). Live segments have near-zero TTL (2-6s lifespan)

**Live Encoding Pipeline:**
- Redundant ingest: 2+ independent feeds from stadium (primary + backup cameras)
- Encoder farm: N+1 redundancy. Primary encoder + hot standby synchronized to same frame
- Output: CMAF chunks (1-2 second segments) at multiple bitrates (720p/1080p/4K)
- GOP size: 1-2 seconds (aligned with segment boundary) — tradeoff: lower compression efficiency but required for low latency
- Codec: H.264 for broad device compatibility, HEVC for premium 4K tier

**Low-Latency Delivery (sub-5s glass-to-glass):**
- CMAF Low-Latency: push partial segments (chunks) before full segment is complete
- Manifest: updated every 1s via HTTP/2 server push (client doesn't poll)
- CDN segment TTL: 2-4 seconds (just long enough for one hop of propagation)
- Pipeline latency budget: Encoding (1s) + CDN propagation (1-2s) + Player buffer (1-2s) = 3-5s total
- No traditional ABR buffer (30s) — maintain 2-3s buffer max, accept occasional quality drops

**Scaling for 100M Concurrent Viewers (Super Bowl):**
- CDN tree architecture: Origin → Regional shields (10 locations) → Edge PoPs (200+ locations) → Viewers
- Each layer caches the segment once, serves to many downstream — logarithmic fan-out
- Pre-event: reserve CDN capacity 24h ahead, pre-warm DNS, pre-establish TLS sessions
- Multi-CDN: split traffic across 3+ CDNs (Akamai, Cloudflare, Fastly) — no single CDN handles 100M
- Math: 100M viewers × 5Mbps avg = 500 Tbps. Requires 50+ CDN PoPs at 10Tbps each.
- ISP peering: direct interconnects with major ISPs, Netflix Open Connect-style boxes for live

**Failover:**
- Encoder: hot standby takes over within 1 GOP (1-2s). Player sees 1 segment glitch at worst.
- CDN: player maintains ranked list of CDN endpoints. On 2 consecutive segment fetch failures, switch CDN.
- Source feed: automatic switch to backup camera feed on primary failure. Viewers see brief freeze.
- Player recovery: if buffer empties, jump to live edge (skip missed segments) rather than buffer indefinitely.

**Live-Specific Features:**
- DVR/Rewind: store last 4 hours of segments as VOD (shift to standard CDN caching). Player can seek back.
- Server-Side Ad Insertion (SSAI): splice ad segments into stream at origin level — each viewer gets personalized ads without client-side ad blocker issues
- Clock sync: NTP-based synchronization ensures all viewers see same moment ±1s (critical for watch parties, betting)
- Spoiler prevention: viewers behind (buffering) can mute notifications until caught up`,
        keyPoints: [
          'Live streaming requires real-time encoding with encoder redundancy — no offline transcoding pipeline',
          'CMAF Low-Latency with partial segment push achieves sub-5s glass-to-glass latency',
          'Single-event scale (100M viewers, one stream) requires CDN tree fan-out and multi-CDN strategy',
          'Failover at every layer (encoder, CDN, source) is non-negotiable for live sports — any 10s outage is unacceptable',
          'The fundamental difference from VOD: all viewers need the same data at the same time, making caching less effective and capacity planning critical',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Netflix Video Encoding at Scale - Netflix Tech Blog', url: 'https://netflixtechblog.com/high-quality-video-encoding-at-scale-d159e230e212', type: 'article' },
    { title: 'How Netflix Delivers Content with Open Connect', url: 'https://openconnect.netflix.com/en/', type: 'documentation' },
    { title: 'Adaptive Bitrate Streaming - Apple HLS Documentation', url: 'https://developer.apple.com/documentation/http-live-streaming', type: 'documentation' },
    { title: 'YouTube Infrastructure - Vitess and Video Processing', url: 'https://vitess.io/blog/2020-04-29-life-of-a-cluster/', type: 'article' },
  ],
}
