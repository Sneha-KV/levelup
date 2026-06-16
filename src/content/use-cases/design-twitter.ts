import { UseCase } from '@/types/domain'

export const designTwitter: UseCase = {
  slug: 'design-twitter',
  name: 'Design Twitter / News Feed',
  description: 'Design a social media timeline system handling fan-out at scale — covering feed generation, real-time updates, celebrity problem, and ranking algorithms.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Twitter', 'Meta', 'LinkedIn'],
  relatedTopics: ['message-queues', 'caching', 'database-sharding', 'news-feed'],
  tags: ['fan-out', 'timeline', 'social-graph', 'feed-ranking', 'real-time', 'pub-sub'],
  flow: {
    requirements: {
      functional: [
        'Users can post tweets (280 chars + media)',
        'Users can follow/unfollow other users',
        'Home timeline shows tweets from followed users in near-real-time',
        'Support retweets, likes, and replies',
        'Search tweets by keyword',
        'Trending topics based on recent activity',
      ],
      nonFunctional: [
        'Timeline generation latency < 200ms',
        'Support 500M daily active users',
        'Average user follows 200 people, some celebrities have 50M+ followers',
        'Handle 600K tweets/second at peak (during major events)',
        'Eventual consistency acceptable — new tweet visible within 5 seconds',
        'High availability (99.99%) — timeline is the core experience',
      ],
      clarifyingQuestions: [
        'Should the timeline be purely chronological or ranked? (Answer: Ranked by relevance with chronological as fallback)',
        'How do we handle users with 50M+ followers (celebrity problem)? (Answer: Hybrid approach — fan-out on write for normal users, fan-out on read for celebrities)',
        'What is the expected tweet-to-read ratio? (Answer: Each tweet is read ~1000x on average)',
        'Do we need real-time push or pull-based timeline refresh? (Answer: Hybrid — push for active users, pull for inactive)',
        'What media types do we support? (Answer: Text, images, short videos, GIFs)',
        'How far back should the timeline go? (Answer: Show last 800 tweets from followed users)',
      ],
    },
    estimation: {
      assumptions: [
        '500M DAU, average user checks timeline 10x/day = 5B timeline requests/day',
        'Average user posts 2 tweets/day = 1B tweets/day',
        'Average user follows 200 accounts',
        'Average tweet size: 280 bytes text + 500 bytes metadata = ~1KB',
        'Timeline cache: 800 tweet IDs per user x 8 bytes = 6.4KB per user',
        '10% of users are "active" at any given time = 50M concurrent users',
      ],
      calculations: [
        { label: 'Tweet Write QPS', value: '1B / 86400 = ~12,000 tweets/sec (peak: 600K/sec during events)' },
        { label: 'Timeline Read QPS', value: '5B / 86400 = ~58,000 reads/sec' },
        { label: 'Fan-out writes (avg)', value: '12,000 tweets/sec x 200 followers = 2.4M cache writes/sec' },
        { label: 'Tweet storage/day', value: '1B x 1KB = 1TB/day' },
        { label: 'Timeline cache total', value: '500M users x 6.4KB = 3.2TB (Redis cluster)' },
        { label: 'Network bandwidth', value: '58,000 x 50KB (hydrated timeline) = 2.9GB/sec' },
      ],
    },
    highLevel: {
      components: [
        'API Gateway + Load Balancer',
        'Tweet Service (write + storage)',
        'Fan-out Service (timeline materialization)',
        'Timeline Service (read path)',
        'Social Graph Service (follow relationships)',
        'Timeline Cache (Redis cluster)',
        'Tweet Storage (distributed database)',
        'Media Service (image/video upload + CDN)',
        'Search Service (Elasticsearch)',
        'Notification Service',
      ],
      description: 'The architecture uses a hybrid fan-out approach. When a normal user tweets, the Fan-out Service pushes the tweet ID to the cached timelines of all their followers (fan-out on write). For celebrities (>500K followers), we skip fan-out on write — instead, the Timeline Service merges celebrity tweets at read time (fan-out on read). This hybrid approach avoids the latency spike of fanning out to 50M followers while keeping timeline reads fast for most users.',
      diagram: `User posts tweet -> Tweet Service -> Tweet DB (write)
                              |
                              v
                    Fan-out Service -> checks follower count
                              |                    |
                    [Normal user]           [Celebrity >500K]
                              |                    |
                    Push to follower      Skip (handle at read time)
                    timeline caches
                              |
                              v
                    Redis Timeline Cache (per-user sorted sets)

User reads timeline -> Timeline Service -> Redis Cache (get tweet IDs)
                                            |
                                  Merge with celebrity tweets (fan-out on read)
                                            |
                                  Hydrate tweet IDs -> full tweets from Tweet DB
                                            |
                                  Apply ranking model -> return sorted timeline`,
    },
    deepDive: {
      sections: [
        {
          title: 'Fan-out Strategy: The Hybrid Approach',
          content: `The key insight is that not all users are equal:

**Fan-out on Write (Push Model) — for normal users (<500K followers):**
When user A posts a tweet, a fan-out worker looks up A's followers, and appends the tweet ID to each follower's pre-computed timeline cache (Redis sorted set, scored by timestamp). This means reading a timeline is O(1) — just fetch from cache.

Cost: 12,000 tweets/sec x 200 avg followers = 2.4M cache writes/sec. Redis can handle this easily across a cluster.

**Fan-out on Read (Pull Model) — for celebrities (>500K followers):**
If a celebrity with 50M followers posts, we do NOT fan out to 50M timelines. Instead, when a user opens their timeline, the Timeline Service:
1. Fetches their pre-computed timeline from cache (tweets from normal followed users)
2. Fetches recent tweets from the ~5-10 celebrities they follow
3. Merges and ranks them on the fly

This adds ~20ms to read latency but avoids a 50M write fan-out that would take minutes.

**Threshold:** We define "celebrity" as >500K followers. This covers ~0.1% of users but represents the most expensive fan-outs.`,
        },
        {
          title: 'Timeline Cache Design',
          content: `Each user has a Redis sorted set: key = "timeline:{user_id}", members = tweet IDs, scores = timestamps.

We keep only the latest 800 tweet IDs per user (sufficient for scrolling). This keeps memory predictable: 500M users x 800 x 8 bytes = 3.2TB across the Redis cluster.

**Cache invalidation scenarios:**
- User unfollows someone: Remove that user's tweets from the timeline cache (async background job)
- Tweet is deleted: Fan-out a delete command to all followers' caches
- User deactivated: Batch cleanup job

**Cache miss strategy:** If a user's timeline cache is cold (new user, or hasn't been active in 30 days), we rebuild it on-demand by querying the Social Graph Service for their follows, fetching recent tweets from each, merging, and caching.`,
        },
        {
          title: 'Tweet Storage and Data Model',
          content: `**Tweet Table (Cassandra/ScyllaDB):**
- Partition key: tweet_id (Snowflake ID for time-ordering)
- Columns: user_id, text, media_urls[], created_at, reply_to, retweet_of, like_count, retweet_count

**User Timeline Table (for profile pages):**
- Partition key: user_id
- Clustering key: created_at DESC
- This gives O(1) access to any user's recent tweets

**Why Cassandra?** Write-heavy workload (1B tweets/day), time-series access pattern, excellent horizontal scaling. We shard by tweet_id which distributes evenly.

**Media storage:** Images/videos stored in S3, served via CDN. Tweet only stores the media URL references. Transcoding happens async via a media pipeline.`,
        },
        {
          title: 'Feed Ranking Algorithm',
          content: `Pure chronological ordering misses engagement opportunities. We apply a lightweight ranking model:

**Scoring function:** score = recency_weight * time_decay + engagement_weight * (likes + retweets + replies) + affinity_weight * user_interaction_score

**Features:**
- Recency: exponential decay from post time
- Engagement: normalized like/retweet/reply counts
- Affinity: how often the reader interacts with the author (likes their tweets, visits profile)
- Content type: images/videos get a slight boost (higher engagement historically)

**Implementation:** The ranking model runs in the Timeline Service after merging tweet candidates. It's a lightweight model (logistic regression or small neural net) that scores ~800 candidates in <10ms. We pre-compute affinity scores daily in a batch job.

**Fallback:** If ranking adds >50ms latency, fall back to chronological. Users can also toggle to "Latest" (pure chronological).`,
        },
        {
          title: 'Search and Trending Topics',
          content: `**Search:** Tweets are indexed in Elasticsearch within ~2 seconds of creation. We index: text, hashtags, user mentions, timestamps. Elasticsearch handles full-text search with relevance scoring.

**Trending Topics:** A real-time stream processor (Flink) consumes all tweets, extracts hashtags and n-grams, counts occurrences in sliding windows (1 hour, 6 hours, 24 hours). Topics are "trending" if their current velocity exceeds their historical baseline by >2x.

The trending algorithm accounts for:
- Geographic locality (trends per country/city)
- Novelty (sudden spikes rank higher than sustained topics)
- Filtering (remove spam, sensitive content)`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Fan-out strategy',
          option1: 'Pure fan-out on write (pre-compute all timelines)',
          option2: 'Pure fan-out on read (compute timeline at read time)',
          chosen: 'Hybrid (write for normal users, read for celebrities)',
          why: 'Pure write fan-out is impractical for celebrities (50M writes per tweet). Pure read is too slow (fetch from 200 users at read time). Hybrid gives best of both worlds.',
        },
        {
          decision: 'Timeline storage',
          option1: 'Store full tweet objects in timeline cache',
          option2: 'Store only tweet IDs, hydrate at read time',
          chosen: 'Tweet IDs only',
          why: 'Storing full tweets would require ~500x more cache memory. IDs are 8 bytes vs 1KB per tweet. Hydration from a separate tweet cache adds only ~5ms.',
        },
        {
          decision: 'Feed ordering',
          option1: 'Pure chronological (simple, predictable)',
          option2: 'ML-ranked (engagement optimized)',
          chosen: 'ML-ranked with chronological fallback',
          why: 'Ranking increases engagement by 20-30% based on industry data. But user trust requires a "Latest" toggle for transparency.',
        },
        {
          decision: 'Celebrity threshold',
          option1: 'Fixed threshold (>500K followers)',
          option2: 'Dynamic threshold based on system load',
          chosen: 'Fixed threshold with periodic review',
          why: 'Simplicity in implementation. Dynamic thresholds add operational complexity. The 500K cutoff covers 99.9% of the fan-out volume problem.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Fan-out service overwhelmed during major events (World Cup, elections)',
        'Redis cluster memory limits as user base grows',
        'Hot partitions in tweet storage for viral tweets',
        'Timeline Service CPU during celebrity tweet merges at peak',
        'Search index lag during tweet spikes',
      ],
      solutions: [
        'Fan-out service: queue-based with auto-scaling workers. During spikes, accept higher latency (tweets appear in 10s instead of 5s)',
        'Redis: tiered caching — active users in Redis, inactive users reconstructed on demand from DB. Only cache timelines for users active in last 7 days.',
        'Tweet storage: separate hot tweets into a dedicated cache layer. Viral tweet reads go to cache, not DB.',
        'Timeline Service: pre-compute celebrity timelines as a shared cache. All users following Celebrity X read from the same cached timeline of X.',
        'Search: dedicated Elasticsearch cluster with auto-scaling. Accept slightly higher indexing lag (5s instead of 2s) during spikes.',
      ],
    },
  },
  externalLinks: [
    { title: 'Twitter System Design - Gaurav Sen', url: 'https://www.youtube.com/watch?v=wYk0xPP_P_8', type: 'video' },
    { title: 'How Twitter Timeline Works', url: 'https://blog.twitter.com/engineering/en_us/topics/infrastructure/2017/the-infrastructure-behind-twitter-scale', type: 'article' },
    { title: 'Fan-out Service Design', url: 'https://www.infoq.com/presentations/Twitter-Timeline-Scalability/', type: 'article' },
  ],
}
