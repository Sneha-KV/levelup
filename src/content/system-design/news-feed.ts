import { Topic } from '@/types/domain'

export const newsFeed: Topic = {
  slug: 'news-feed',
  name: 'Design News Feed',
  description: 'Design a social media news feed with fan-out strategies, ranking, and real-time updates',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['caching', 'message-queues', 'database-sharding'],
  relatedTopics: ['rate-limiting', 'consistent-hashing'],
  tags: ['fan-out', 'ranking', 'timeline', 'social-graph', 'real-time'],
  learn: {
    sections: [
      {
        id: 'feed-fundamentals',
        title: 'News Feed Problem Space',
        type: 'text',
        content: {
          body: 'A news feed (Twitter timeline, Facebook feed, LinkedIn feed) aggregates posts from people/pages a user follows and presents them in a personalized, ranked order. The core challenge is: when a user opens the app, how do you instantly show them the most relevant recent content from potentially thousands of followed accounts?',
          keyPoints: [
            'Two fundamental approaches: fan-out-on-write (push) vs fan-out-on-read (pull)',
            'Fan-out-on-write: pre-compute feeds when post is created — fast reads, expensive writes',
            'Fan-out-on-read: compute feed at read time from followed users\' posts — cheap writes, slow reads',
            'Most production systems use a hybrid approach to handle both normal users and celebrities',
          ],
          realWorld: 'Twitter processes 500M tweets/day and serves 200M DAU timelines. Facebook computes feeds for 2B users. Instagram switched from chronological to ranked feeds in 2016.',
        },
      },
      {
        id: 'fan-out-write',
        title: 'Fan-out on Write (Push Model)',
        type: 'text',
        content: {
          body: 'When a user publishes a post, immediately push it to all followers\' pre-computed feed caches. When a user opens their feed, it is already ready — just read from cache. This is the "push" or "write-heavy" approach.',
          keyPoints: [
            'On post creation: look up all followers, insert post_id into each follower\'s feed list',
            'Feed is stored as sorted list in Redis: user_id → [post_id_1, post_id_2, ...] (sorted by time/rank)',
            'Read is O(1) — just fetch pre-built list. Write is O(N_followers) — expensive for popular users',
            'Problem: celebrity with 100M followers → one post triggers 100M cache writes (hotspot)',
          ],
          realWorld: 'Twitter originally used pure fan-out-on-write for its home timeline. A single Lady Gaga tweet triggered 80M+ fan-out operations, causing minutes of delay.',
        },
      },
      {
        id: 'fan-out-read',
        title: 'Fan-out on Read (Pull Model)',
        type: 'text',
        content: {
          body: 'When a user opens their feed, fetch the latest posts from all accounts they follow, merge-sort them, and return the result. This is the "pull" or "read-heavy" approach.',
          keyPoints: [
            'On read: get list of followed users, fetch recent posts from each, merge by timestamp/score',
            'Write is O(1) — just store the post. Read is O(N_following) — expensive if user follows many accounts',
            'Avoids the celebrity problem — a popular user\'s posts are fetched only by readers who need them',
            'Problem: high read latency if user follows 1000+ accounts (many parallel DB lookups)',
          ],
          realWorld: 'Facebook primarily uses fan-out-on-read with heavy caching and ranking at read time, since their ML-based ranking model needs real-time signals that cannot be pre-computed.',
        },
      },
      {
        id: 'hybrid-approach',
        title: 'Hybrid Fan-out (Twitter\'s Approach)',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Push for Normal Users',
              description: 'Users with <10K followers get full fan-out-on-write. Their posts are pushed to all followers\' caches immediately.',
              pros: ['Instant feed availability for readers', 'Simple read path', '99%+ of users fall in this category'],
              cons: ['Still requires write infrastructure at scale', 'Storage for per-user feed caches'],
              bestFor: 'The majority of users (99%) who have manageable follower counts',
            },
            {
              name: 'Pull for Celebrities',
              description: 'Users with >10K followers are excluded from fan-out. Their posts are fetched at read time and merged into the pre-built feed.',
              pros: ['Eliminates hot-spot writes for celebrities', 'Reduces write amplification dramatically', 'Celebrity posts get real-time ranking signals'],
              cons: ['Read path needs to merge cached feed with celebrity posts', 'Slightly higher read latency for users following many celebrities'],
              bestFor: 'Celebrities, brands, news accounts with massive follower counts',
            },
            {
              name: 'Real-time Ranking Layer',
              description: 'On top of fan-out, apply ML ranking model before serving. Re-rank the pre-built feed with fresh signals (engagement, recency, relevance).',
              pros: ['Personalized feed quality', 'Can incorporate real-time signals (trending, engagement velocity)', 'A/B testable'],
              cons: ['Adds latency (ML inference at read time)', 'Ranking model complexity', 'Users may dislike non-chronological feeds'],
              bestFor: 'Platforms prioritizing engagement over recency (Facebook, Instagram, TikTok)',
            },
          ],
        },
      },
      {
        id: 'ranking-caching',
        title: 'Ranking Signals & Timeline Caching',
        type: 'text',
        content: {
          body: 'Modern feeds are ranked by relevance, not just recency. A ranking model scores each post candidate using hundreds of features. The feed service caches ranked timelines and refreshes them periodically or on user action.',
          keyPoints: [
            'Ranking features: engagement probability, recency, social closeness, content type preference, diversity',
            'Two-phase ranking: lightweight candidate generation (1000s of posts) → heavy ML ranking (top 100)',
            'Timeline cache: store top 200 ranked posts per user in Redis, refresh every 5-15 minutes',
            'Real-time updates: new post notification via WebSocket, insert into cached timeline without full recompute',
          ],
          realWorld: 'Facebook\'s ranking model uses 10,000+ features. Twitter\'s "For You" feed uses a multi-stage ranking pipeline. LinkedIn uses a combination of first-degree engagement signals and content quality scores.',
        },
      },
    ],
  },
  visualize: {
    type: 'news-feed-pipeline',
    description: 'Visualize how a new post propagates through the fan-out system to followers\' feeds',
    controls: [
      {
        id: 'fan-out-strategy',
        type: 'select',
        label: 'Fan-out Strategy',
        options: ['push-only', 'pull-only', 'hybrid'],
        defaultValue: 'hybrid',
      },
      {
        id: 'poster-type',
        type: 'select',
        label: 'Poster Type',
        options: ['normal-user', 'celebrity-10M-followers'],
        defaultValue: 'normal-user',
      },
      {
        id: 'ranking-enabled',
        type: 'toggle',
        label: 'ML Ranking',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Normal User Post (Push)',
        description: 'User with 500 followers creates a post — fan-out writes to 500 feed caches',
        config: { fanOutStrategy: 'hybrid', posterType: 'normal-user', rankingEnabled: true },
      },
      {
        name: 'Celebrity Post (Pull)',
        description: 'Celebrity with 10M followers posts — no fan-out, merged at read time',
        config: { fanOutStrategy: 'hybrid', posterType: 'celebrity-10M-followers', rankingEnabled: true },
      },
      {
        name: 'Feed Read with Ranking',
        description: 'User opens app — cached feed merged with celebrity posts, re-ranked by ML model',
        config: { fanOutStrategy: 'hybrid', posterType: 'normal-user', rankingEnabled: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-news-feed',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a news feed system for a social platform with 200M DAU. Users follow an average of 300 accounts. 1% of users are "power users" with >100K followers. The feed should be ranked (not chronological) and support real-time updates when new posts arrive while the user is actively scrolling. Handle the "cold start" problem for new users with no follow graph.',
        requirements: [
          'Design the hybrid fan-out architecture: define the threshold between push and pull, justify with math',
          'Explain the feed generation pipeline from post creation to feed display, including ranking',
          'Design the real-time update mechanism for users with the app open (new posts appear without refresh)',
          'Handle feed pagination efficiently — user scrolls through hundreds of posts without degradation',
          'Address the cold start problem: how to generate an interesting feed for a new user who follows nobody',
        ],
        hints: [
          'For the push/pull threshold: calculate write amplification. If a user has 500K followers and 10M posts/day happen, pure push = 5 trillion writes/day (impossible). Threshold at ~5K-10K followers typically works.',
          'For real-time updates: use WebSocket to notify client of new posts. Client can either auto-insert at top (Twitter-style "N new tweets") or silently add to next pagination batch. Do NOT re-rank the entire feed on each new post.',
          'For cold start: use interest-based recommendations (onboarding survey), trending/popular content, and demographic signals. Transition to social graph-based feed as user builds follow relationships.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'news-feed-assessment',
        difficulty: 'advanced',
        question: 'You are the tech lead redesigning Twitter\'s home timeline. Currently it uses pure fan-out-on-write, but celebrities cause massive write amplification spikes that delay feed freshness for all users during peak events (e.g., Super Bowl). Design the migration from pure push to a hybrid system without any downtime or feed quality degradation during the transition. Include: the hybrid architecture, the migration strategy, how you\'d measure success, and how you\'d handle edge cases like a normal user suddenly going viral (0 → 5M followers in hours).',
        rubric: [
          { dimension: 'Hybrid architecture', criteria: 'Clear push/pull split with justified threshold, explains how read path merges pre-built cache with pull-based celebrity posts, addresses consistency' },
          { dimension: 'Migration strategy', criteria: 'Gradual rollout — dual-write period, shadow mode comparison, feature flags per user segment, rollback plan' },
          { dimension: 'Celebrity detection', criteria: 'Dynamic threshold — follower count check is not enough. Detects users going viral (sudden follower spike) and transitions them from push to pull in near-real-time' },
          { dimension: 'Metrics & validation', criteria: 'Defines success metrics: feed freshness latency, write amplification reduction, engagement metrics unchanged, p99 read latency' },
          { dimension: 'Edge cases', criteria: 'Handles: user rapidly gaining followers, unfollows not reflected in cached feed, deleted posts, private/protected accounts, muted/blocked users' },
        ],
        referenceSolution: `**Hybrid Architecture:**
- Threshold: users with >5,000 followers are "pull" users (their posts are NOT fanned out)
- Push path: post → fan-out service → write to each follower's Redis feed cache (sorted set, max 800 entries)
- Pull path: on feed read, merge cached feed with latest posts from followed "pull" users
- Read path: Feed Service fetches cached feed (push) + queries pull-user posts (parallel) → merge by score → rank → return top 50

**Merge Logic:**
- Cached feed (push): already in Redis, O(1) fetch
- Pull-user posts: for each followed celebrity, fetch top 5 recent posts from their post table (indexed by user_id + created_at)
- Merge: combine both lists, apply ranking model, deduplicate, return paginated result
- Cache the merged result for 2-5 minutes (avoid re-computation on scroll)

**Migration Strategy (Zero Downtime):**
1. Week 1-2: Build pull infrastructure (celebrity post index, merge service) in shadow mode
2. Week 3-4: Dual-write — fan-out service continues pushing celebrity posts AND pull system fetches them. Compare results (shadow comparison) — alert if divergence >1%
3. Week 5-6: Gradual rollout — 1% → 5% → 25% → 100% of readers use hybrid path. Monitor metrics at each stage.
4. Week 7: Stop fan-out for pull-users. Clean up stale entries from Redis caches.
5. Rollback: feature flag reverts to pure push within seconds. Fan-out service kept running (dormant) for 2 weeks.

**Dynamic Celebrity Detection:**
- Monitor follower velocity: if user gains >1000 followers/hour, flag for review
- Automatic promotion: if follower count crosses 5K threshold, stop future fan-out
- Handle in-flight: posts already fanned out stay in caches (they'll age out), new posts use pull path
- Reverse: if follower count drops below threshold (unlikely), can re-enable push

**Success Metrics:**
- Write amplification: reduce by 80%+ (celebrities cause most fan-out)
- Feed freshness: p50 < 1s, p99 < 5s (time from post creation to appearing in follower's feed)
- Read latency: p50 < 50ms, p99 < 200ms (must not regress from pure-push baseline)
- Engagement: click-through rate, time-on-feed — should remain within 2% of baseline
- Infrastructure: peak write QPS reduced 10x during viral events

**Edge Cases:**
- User going viral (0 → 5M followers): detected by velocity monitor, transitions to pull. Gap period: some followers get push + pull (deduplicated by post_id)
- Unfollows: on unfollow, remove from fan-out list immediately. Stale entries in cached feed expire naturally or are filtered at read time
- Deleted posts: publish delete event, fan-out tombstone to caches (async), filter at read time as backup
- Private accounts: never fan-out to non-approved followers. Pull path respects follow approval status.
- Muted/blocked: filtered at read time (not at fan-out time) — cheaper and immediately effective`,
        keyPoints: [
          'Hybrid fan-out (push for normal users, pull for celebrities) eliminates write amplification hotspots',
          'Migration must be gradual with shadow comparison — never big-bang switch a feed system',
          'Dynamic threshold detection handles users going viral without manual intervention',
          'The read path merges pre-built cache with pull results — slightly more complex but eliminates the celebrity write storm',
          'Success is measured by both infrastructure metrics (write reduction) AND user metrics (engagement unchanged)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Scaling the Twitter Home Timeline - QCon Talk', url: 'https://www.infoq.com/presentations/Twitter-Timeline-Scalability/', type: 'article' },
    { title: 'How Facebook News Feed Works - Engineering Blog', url: 'https://engineering.fb.com/2021/01/26/ml-applications/news-feed-ranking/', type: 'article' },
    { title: 'Fan-out Approaches - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer#fan-out', type: 'article' },
    { title: 'Instagram Feed Ranking - Engineering Blog', url: 'https://about.instagram.com/blog/announcements/shedding-more-light-on-how-instagram-works', type: 'article' },
  ],
}
