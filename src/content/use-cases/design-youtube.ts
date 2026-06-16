import { UseCase } from '@/types/domain'

export const designYoutube: UseCase = {
  slug: 'design-youtube',
  name: 'Design YouTube / Video Platform',
  description: 'Design a video upload and streaming platform at scale — covering transcoding pipelines, adaptive bitrate streaming, recommendation engine, and CDN architecture.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Google', 'Netflix', 'TikTok'],
  relatedTopics: ['message-queues', 'caching', 'microservices'],
  tags: ['video-streaming', 'transcoding', 'cdn', 'adaptive-bitrate', 'recommendation', 'blob-storage'],
  flow: {
    requirements: {
      functional: [
        'Users can upload videos (up to 1 hour, multiple formats)',
        'Videos are transcoded into multiple resolutions (240p to 4K)',
        'Adaptive bitrate streaming based on user bandwidth',
        'Video search by title, description, tags',
        'Recommendation feed based on watch history',
        'Like/dislike, comments, subscribe to channels',
        'View count and watch time analytics',
      ],
      nonFunctional: [
        'Video playback start time < 2 seconds',
        'Support 2B monthly active users',
        'Handle 500 hours of video uploaded every minute',
        'Global availability with low-latency streaming worldwide',
        '99.99% availability for video playback (upload can tolerate slightly lower)',
        'Cost-efficient storage — videos are stored permanently',
      ],
      clarifyingQuestions: [
        'What video lengths do we support? (Answer: 15 seconds to 12 hours)',
        'Do we need live streaming? (Answer: Out of scope, focus on VOD)',
        'What resolutions should we support? (Answer: 240p, 360p, 480p, 720p, 1080p, 4K)',
        'How do we handle copyright/content moderation? (Answer: Async post-upload content ID scan)',
        'Should videos be playable offline? (Answer: Yes, premium users can download)',
        'What is our CDN strategy? (Answer: Own edge servers + partner CDNs for global coverage)',
      ],
    },
    estimation: {
      assumptions: [
        '2B MAU, average user watches 5 videos/day = 10B video plays/day',
        '500 hours of video uploaded per minute = 720K hours/day',
        'Average video: 5 minutes, ~50MB at 1080p after compression',
        'Each video is transcoded to 6 resolutions: storage multiplier ~3x',
        'Average user watches 30 minutes/day',
        'CDN hit ratio target: 95% (popular videos cached at edge)',
      ],
      calculations: [
        { label: 'Video plays/second', value: '10B / 86400 = ~116,000 plays/sec' },
        { label: 'Upload rate', value: '500 hours/min = 8.3 hours/sec of raw video' },
        { label: 'Raw upload storage/day', value: '720K hours x 600MB/hour = 432TB/day (raw)' },
        { label: 'Total storage/day (all resolutions)', value: '~1.3PB/day (raw + transcoded)' },
        { label: 'Streaming bandwidth', value: '116K concurrent x 5Mbps avg = 580Tbps total' },
        { label: 'CDN egress (5% miss)', value: '580Tbps x 0.05 = 29Tbps from origin' },
      ],
    },
    highLevel: {
      components: [
        'Upload Service (chunked upload with resume)',
        'Transcoding Pipeline (distributed video processing)',
        'Video Storage (blob storage — S3/GCS)',
        'Metadata Service (video info, search index)',
        'Streaming Service (adaptive bitrate delivery)',
        'CDN (global edge network)',
        'Recommendation Service (ML-based)',
        'Thumbnail Generator',
        'Content Moderation Pipeline',
        'Analytics Service (view counts, watch time)',
      ],
      description: 'The upload path accepts chunked video uploads, stores the raw file in blob storage, then triggers an async transcoding pipeline that produces multiple resolutions and formats. Metadata is stored separately. The streaming path serves video via CDN with adaptive bitrate — the player requests segments at the appropriate quality based on bandwidth. Popular videos are cached at CDN edge, while long-tail content is served from origin with on-demand caching.',
      diagram: `Upload Flow:
Client -> Upload Service (chunked, resumable) -> Blob Storage (raw)
                                                      |
                                              Transcoding Queue (Kafka)
                                                      |
                                              Transcoding Workers (FFmpeg cluster)
                                                      |
                                              Blob Storage (240p, 360p, 480p, 720p, 1080p, 4K)
                                                      |
                                              Metadata DB (mark "ready") + Thumbnail Generator

Streaming Flow:
Client -> CDN Edge -> [Cache Hit?]
                        |          \\
                      [Yes]       [No] -> Origin (Blob Storage)
                        |                      |
                    Serve segment        Cache + Serve
                        |
                    Adaptive Bitrate (client switches quality based on bandwidth)

Recommendation:
Watch History -> ML Feature Store -> Recommendation Model -> Personalized Feed`,
    },
    deepDive: {
      sections: [
        {
          title: 'Video Upload and Chunked Transfer',
          content: `Large video files (up to several GB) require a robust upload mechanism:

**Chunked Upload Protocol:**
1. Client requests an upload session (receives upload_id)
2. Client splits file into 5MB chunks
3. Each chunk is uploaded independently with (upload_id, chunk_index, checksum)
4. Server acknowledges each chunk
5. On final chunk, server triggers reassembly

**Resume capability:** If upload fails at chunk 47 of 100, client resumes from chunk 47. Server tracks which chunks are received in Redis. This is critical for mobile users on unstable connections.

**Parallel uploads:** Client can upload multiple chunks in parallel (typically 3-5 concurrent) to maximize bandwidth utilization.

**Pre-upload validation:** Before accepting the upload, validate: file format (container check on first few bytes), file size limits, user quota. Reject early to save bandwidth.

**Direct-to-storage:** For large files, the Upload Service generates pre-signed URLs — clients upload directly to blob storage, bypassing the application server. This reduces server load dramatically.`,
        },
        {
          title: 'Transcoding Pipeline Architecture',
          content: `When a raw video arrives, it must be transcoded into multiple formats and resolutions:

**Pipeline stages:**
1. **Validation:** Check file integrity, extract metadata (duration, codec, resolution)
2. **Splitting:** For long videos (>10 min), split into 10-second segments for parallel processing
3. **Transcoding:** Each segment is transcoded to all target resolutions independently
4. **Assembly:** Segments are assembled into final output files
5. **Packaging:** Generate HLS (.m3u8 + .ts) and DASH (.mpd + .m4s) manifests

**Parallelization:** A 1-hour video split into 360 segments can be transcoded across 360 workers simultaneously. Total wall-clock time: ~2-5 minutes instead of 30+ minutes sequential.

**Priority queue:** New uploads go into a priority queue. Premium creators get higher priority. Re-transcoding requests (quality improvement) get lower priority.

**Cost optimization:** Use spot/preemptible instances for transcoding workers (70% cost savings). Work is idempotent — if a spot instance is reclaimed, another picks up the segment.

**Codec strategy:** H.264 for broad compatibility, VP9/AV1 for modern browsers (30% better compression). Encode in both, serve the best format the client supports.`,
        },
        {
          title: 'Adaptive Bitrate Streaming (ABR)',
          content: `The player dynamically adjusts video quality based on available bandwidth:

**HLS (HTTP Live Streaming) approach:**
- Video is segmented into 2-6 second chunks at each quality level
- A manifest file (.m3u8) lists all available quality levels and their segment URLs
- Player starts with a conservative quality, then adapts upward/downward based on download speed

**Quality ladder:** 240p (400kbps), 360p (800kbps), 480p (1.5Mbps), 720p (3Mbps), 1080p (6Mbps), 4K (20Mbps)

**Buffer-based adaptation (BBA):** The player maintains a 30-second buffer. If buffer is filling faster than consumption, switch up. If buffer is draining, switch down immediately. This prevents rebuffering events.

**Segment alignment:** All quality levels have segments at the same timestamps (I-frame aligned). This allows seamless switching mid-playback without visual glitches.

**Initial quality selection:** Based on the user's historical bandwidth (stored client-side) and current connection type (WiFi vs cellular). Don't start at 240p if the user typically watches at 1080p.`,
        },
        {
          title: 'CDN Architecture and Caching Strategy',
          content: `With 580Tbps of streaming bandwidth, CDN is the most critical infrastructure:

**Three-tier architecture:**
1. **Edge PoPs (500+ locations):** Serve cached segments. 95% cache hit ratio for popular content.
2. **Regional caches (50 locations):** Second-level cache. Absorb cache misses from edge.
3. **Origin (5 data centers):** Blob storage. Only serves truly cold content.

**Cache key:** (video_id, resolution, segment_number, format). Each segment is ~2-6 seconds of video at a specific quality.

**Popularity-based caching:** New videos from popular creators are pre-warmed to edge nodes before publication. Long-tail videos (99% of catalog, 20% of views) are cached on-demand with short TTLs.

**Cost optimization:** Cache popular content aggressively (no TTL, evict by LRU). For long-tail, serve from fewer regional caches rather than all edges. This reduces storage costs at edge while only marginally increasing latency.

**Geographic routing:** DNS-based routing directs users to the nearest CDN PoP. If that PoP doesn't have the content, it fetches from the nearest regional cache (not origin).`,
        },
        {
          title: 'Recommendation System',
          content: `The recommendation engine drives 70% of watch time:

**Two-stage architecture:**
1. **Candidate generation (broad):** From millions of videos, select ~1000 candidates. Uses collaborative filtering (users who watched X also watched Y) and content-based features (same category, similar titles).

2. **Ranking (precise):** Score 1000 candidates with a deep neural network. Features include: user watch history, video engagement metrics, freshness, creator authority, user demographics.

**Real-time signals:** The model incorporates real-time signals — what the user watched in this session, what they just skipped, time of day. This allows the feed to adapt within a single session.

**Exploration vs exploitation:** 10% of recommendations are "exploratory" — from categories the user hasn't engaged with. This prevents filter bubbles and discovers new interests.

**Serving infrastructure:** The recommendation model is pre-computed in batch (hourly) and stored in a feature store. At request time, we apply lightweight re-ranking (boosting fresh content, deduplicating creators) in <50ms.

**Cold start:** For new users, recommend based on: geographic trending, device type, signup source, and initial category preferences (collected during onboarding).`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Transcoding timing',
          option1: 'Transcode all resolutions immediately on upload',
          option2: 'Transcode on-demand (only when requested)',
          chosen: 'Eager transcoding for all resolutions',
          why: 'First-view latency matters. On-demand transcoding would add 2-5 minutes before a video is watchable at any quality. Storage is cheap; user experience is not.',
        },
        {
          decision: 'Video segment duration',
          option1: '2-second segments (faster quality switching)',
          option2: '6-second segments (fewer HTTP requests, better compression)',
          chosen: '4-second segments (compromise)',
          why: '2s segments generate 3x more requests (CDN cost) and compress 15% worse. 6s segments cause noticeable lag during quality switches. 4s is the industry sweet spot.',
        },
        {
          decision: 'Storage format',
          option1: 'Store original + all transcodes (more storage, instant playback)',
          option2: 'Store original only, transcode on the fly (less storage, more compute)',
          chosen: 'Store all transcoded versions',
          why: 'Storage costs $0.02/GB/month. Real-time transcoding for 116K concurrent streams would require massive compute. Pre-stored versions are served statically from CDN.',
        },
        {
          decision: 'Recommendation freshness',
          option1: 'Real-time model updates (expensive, latest signals)',
          option2: 'Batch-computed every hour (cheaper, slightly stale)',
          chosen: 'Batch + real-time re-ranking layer',
          why: 'Full model retraining is expensive. Batch provides the base ranking, while a lightweight real-time layer adjusts for session context (just watched, just skipped).',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Transcoding pipeline overwhelmed during creator upload spikes (product launches, events)',
        'CDN origin bandwidth during viral video initial spread (before edge caching)',
        'Recommendation serving latency under load (feature lookup + model inference)',
        'Blob storage costs growing linearly with content (1.3PB/day)',
        'Global consistency of view counts (millions of increments/second)',
      ],
      solutions: [
        'Transcoding: auto-scaling worker pool on spot instances, priority queuing, progressive availability (480p ready in 2 min, 4K in 10 min)',
        'CDN: predictive pre-warming for anticipated viral content (new videos from top creators pushed to edge immediately)',
        'Recommendations: model distillation (smaller model for serving), feature caching, pre-computation of top-N for active users',
        'Storage: lifecycle policies — delete 240p/360p transcodes for videos with 0 views after 90 days, cold storage tier for old low-view content',
        'View counts: approximate counting with HyperLogLog for unique viewers, eventual consistency with periodic reconciliation',
      ],
    },
  },
  externalLinks: [
    { title: 'YouTube System Design Deep Dive', url: 'https://www.youtube.com/watch?v=jPKTo1iGQiE', type: 'video' },
    { title: 'Netflix Video Encoding Pipeline', url: 'https://netflixtechblog.com/high-quality-video-encoding-at-scale-d159db052746', type: 'article' },
    { title: 'Adaptive Bitrate Streaming Explained', url: 'https://developer.apple.com/documentation/http-live-streaming', type: 'documentation' },
  ],
}
