import { UseCase } from '@/types/domain'

export const designSearchAutocomplete: UseCase = {
  slug: 'design-search-autocomplete',
  name: 'Design Search Autocomplete',
  description: 'Design a typeahead/autocomplete system for search — covering trie data structures, ranking by popularity, personalization, and sub-50ms response times at global scale.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Google', 'Amazon', 'LinkedIn'],
  relatedTopics: ['caching', 'api-design'],
  tags: ['trie', 'typeahead', 'autocomplete', 'search', 'prefix-matching', 'ranking'],
  flow: {
    requirements: {
      functional: [
        'As user types, show top 10 suggestions matching the prefix',
        'Suggestions ranked by popularity (search frequency)',
        'Support multi-word queries (match on any prefix of the query)',
        'Update suggestion rankings based on new search data',
        'Support personalization (recently searched, user context)',
        'Handle trending queries (fast-rising recent searches)',
      ],
      nonFunctional: [
        'Response time < 50ms (users expect instant suggestions)',
        'Support 10B queries per day (Google scale)',
        'Suggestions update within 15 minutes of trending change',
        'Minimal storage — deduplicate common prefixes',
        'Available globally with low latency (CDN-friendly)',
        'Handle all unicode characters and languages',
      ],
      clarifyingQuestions: [
        'How many unique suggestions should we support? (Answer: ~1B unique queries in the corpus)',
        'How often do suggestions change? (Answer: Popularity scores updated every 15 minutes, new suggestions added hourly)',
        'Do we need spell correction? (Answer: Out of scope — separate service handles "did you mean")',
        'Should suggestions be personalized? (Answer: Yes — blend personal history with global popularity)',
        'What about offensive/dangerous suggestions? (Answer: Blocklist filter applied before returning results)',
        'How many characters before showing suggestions? (Answer: After 1 character typed)',
      ],
    },
    estimation: {
      assumptions: [
        '10B search queries per day',
        'Average query length: 4 words, 20 characters',
        'Average characters typed before selecting suggestion: 8',
        'Each keystroke triggers an autocomplete request (debounced at 100ms)',
        '1B unique queries in the suggestion corpus',
        'Top 10M queries account for 90% of all searches',
      ],
      calculations: [
        { label: 'Autocomplete QPS', value: '10B queries x 8 keystrokes / 86400 = ~925K requests/sec' },
        { label: 'With debouncing (100ms)', value: 'Effective: ~500K requests/sec (many keystrokes filtered)' },
        { label: 'Trie storage (10M popular queries)', value: '10M x 20 chars x 2 bytes = 400MB (fits in memory)' },
        { label: 'Full corpus (1B queries)', value: '1B x 20 chars x 2 bytes = 40GB (tiered storage)' },
        { label: 'Bandwidth per response', value: '10 suggestions x 50 bytes = 500 bytes/response' },
        { label: 'Total bandwidth', value: '500K req/sec x 500B = 250MB/sec' },
      ],
    },
    highLevel: {
      components: [
        'Autocomplete API (serves suggestions)',
        'Trie Service (prefix matching engine)',
        'Ranking Service (popularity scores)',
        'Data Collection Pipeline (aggregates search logs)',
        'Trie Builder (offline, rebuilds trie periodically)',
        'CDN / Edge Cache (cache popular prefixes)',
        'Personalization Layer (user history blending)',
        'Blocklist Filter (content moderation)',
      ],
      description: 'The system maintains a trie (prefix tree) of popular search queries in memory. When a user types a prefix, the service traverses the trie to the prefix node, then returns the top-10 ranked suggestions from that subtree. For ultra-low latency, the most popular prefixes (1-3 characters) are cached at the CDN edge. The trie is rebuilt every 15 minutes from aggregated search logs, allowing trending queries to surface quickly. Personalization blends the top global results with the user\'s recent search history.',
      diagram: `User types "how t" -> Client (debounce 100ms) -> CDN Edge Cache
                                                                    |
                                                            [Cache hit?] -> Return cached suggestions
                                                                    |
                                                            [Cache miss] -> Autocomplete Service
                                                                                |
                                                                    Trie lookup ("how t" prefix)
                                                                                |
                                                                    Top-K ranked results from subtree
                                                                                |
                                                                    Personalization blend (user history)
                                                                                |
                                                                    Blocklist filter
                                                                                |
                                                                    Return top 10 suggestions

Offline pipeline:
Search Logs -> Aggregation (MapReduce) -> Popularity Scores -> Trie Builder -> Deploy new trie (rolling)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Trie Data Structure and Optimization',
          content: `The core data structure is a compressed trie (Patricia trie / radix tree):

**Basic trie:** Each node represents a character. Path from root to leaf = a complete query. Problem: 1B queries x 20 chars = billions of nodes, too much memory.

**Compressed trie (Patricia trie):** Merge single-child chains into a single node. "autocomplete" becomes one node instead of 12. This reduces node count by ~60%.

**Node structure:**
\`\`\`
TrieNode {
  children: Map<char, TrieNode>  // or array[62] for alphanumeric
  isTerminal: boolean
  topSuggestions: string[10]  // pre-computed top-10 for this prefix
  score: number               // aggregate popularity (if terminal)
}
\`\`\`

**Key optimization — pre-computed top-K at each node:**
Instead of traversing the entire subtree to find top-10 at query time (expensive for short prefixes like "a" with millions of completions), we pre-compute and store the top-10 suggestions at every node during trie construction.

Query time becomes O(prefix_length) to traverse + O(1) to read pre-computed results.

**Memory optimization:**
- Store only top 10M queries in the in-memory trie (covers 90% of autocomplete traffic)
- For rare queries (long-tail), fall through to a disk-based index (accept higher latency)
- Use byte-packed node arrays instead of pointer-based trees (cache-friendly)`,
        },
        {
          title: 'Ranking and Popularity Scoring',
          content: `Not all completions are equal — we rank by expected user intent:

**Scoring formula:**
score = frequency_weight * search_frequency + recency_weight * time_decay + trending_weight * velocity

**Components:**
1. **Search frequency:** How often this query is searched (log-scaled to prevent dominance by mega-popular queries)
2. **Time decay:** Recent searches weighted more heavily. Exponential decay with half-life of 7 days.
3. **Trending velocity:** Rate of change in search frequency. A query going from 100/day to 10,000/day in 1 hour gets a massive trending boost.

**Update pipeline (every 15 minutes):**
1. Aggregate raw search logs from last 15 minutes
2. Update frequency counters (increment by count)
3. Apply time decay to all existing scores
4. Detect trending (velocity > 3x baseline)
5. Rebuild top-K lists for affected trie nodes
6. Hot-swap the updated trie (atomic pointer swap)

**Why not real-time updates?** Updating the trie for every single search (10B/day) would cause too much contention. Batch every 15 minutes gives freshness while keeping the data structure stable.

**Preventing gaming:** Rate-limit score contributions from a single user/IP. No single user can artificially boost a query's ranking.`,
        },
        {
          title: 'Personalization Strategy',
          content: `Pure popularity ranking misses individual context. A developer typing "python" likely wants "python documentation" not "python snake facts."

**Personalization signals:**
1. **Recent searches:** If user searched "python flask" yesterday, boost "python flask tutorial" today
2. **Search history categories:** User frequently searches programming topics -> boost tech suggestions
3. **Geographic context:** User in Tokyo -> boost Japanese-language suggestions, local places
4. **Time context:** Morning -> boost "news" and "weather", evening -> boost entertainment

**Blending algorithm:**
final_results = merge(global_top10, personal_top5, trending_top3)
- Take top 10 global results
- Boost any that appear in user's personal history (move up 2-3 positions)
- Insert 1-2 purely personal suggestions (not in global top 10)
- Ensure at least 1 trending suggestion in results

**Personal history storage:**
- Last 1000 searches per user stored in Redis (sorted set, scored by recency)
- On autocomplete request, filter user's history by current prefix
- This adds ~5ms to query time (acceptable within 50ms budget)

**Privacy:** Personal history is per-device by default (stored locally). Cloud sync is opt-in. No cross-user personal data leakage.`,
        },
        {
          title: 'Serving Architecture and Caching',
          content: `With 500K requests/sec, serving infrastructure must be optimized:

**Three-tier serving:**
1. **CDN Edge (Layer 1):** Cache responses for short prefixes (1-2 chars). "a" through "zz" = 702 possible prefixes. These cover ~30% of all autocomplete requests. TTL: 5 minutes.

2. **Regional cache (Layer 2):** Redis cache for 3-4 character prefixes. Key = prefix, Value = JSON array of top-10. Covers another 40% of traffic. TTL: 15 minutes (matches trie rebuild cycle).

3. **Trie servers (Layer 3):** In-memory trie for all other queries. Only handles ~30% of traffic (the long-tail prefixes). Horizontally scaled, each server holds a full copy of the trie.

**Request flow optimization:**
- Client debounces keystrokes (100ms) — don't send request for every character
- Client pre-fetches: after "ho" returns results, speculatively request "how" (next likely character)
- Response includes a "fetch_after" hint: don't query again until prefix changes by 2+ characters if suggestions are stable

**Trie deployment (zero-downtime):**
- New trie built every 15 minutes on build servers
- Deployed via blue-green: new trie loaded into standby servers
- Traffic shifted atomically via load balancer
- Old servers drained and updated

**Memory per server:** 400MB for 10M-query trie. Each server serves from RAM — no disk IO on the hot path.`,
        },
        {
          title: 'Multi-Language and Unicode Support',
          content: `A global autocomplete system must handle all writing systems:

**Challenges:**
- Chinese/Japanese: no spaces between words, input method editors (IME) convert phonetic input to characters
- Arabic/Hebrew: right-to-left, different connecting forms
- Korean: Hangul jamo composition (characters built from components)
- Diacritics: "cafe" should match "cafe" (accent-insensitive)

**Solutions:**
1. **Normalization:** Normalize all inputs to NFC Unicode form. Strip diacritics for matching but preserve in display.
2. **Per-language tries:** Separate tries for different scripts. Route based on detected input language.
3. **IME handling:** For CJK languages, match on both the phonetic input (pinyin for Chinese) and the converted characters. Maintain a pinyin-to-character mapping trie.
4. **Segmentation:** For languages without spaces (Chinese, Japanese), use a statistical word segmenter to identify query boundaries.

**Storage impact:** Unicode characters use 2-4 bytes vs 1 byte for ASCII. Chinese trie with 100M queries at avg 6 characters: 100M x 6 x 3 bytes = 1.8GB. Still fits in memory.

**Query normalization pipeline:** Input -> lowercase -> strip diacritics -> normalize unicode -> language detect -> route to appropriate trie.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Data structure for prefix matching',
          option1: 'Trie with pre-computed top-K (fast reads, expensive rebuilds)',
          option2: 'Inverted index with prefix queries (flexible, slower reads)',
          chosen: 'Trie with pre-computed top-K',
          why: 'O(prefix_length) + O(1) query time is critical for <50ms latency. Inverted index requires scoring at query time. 15-minute rebuild cost is acceptable given the read-heavy workload.',
        },
        {
          decision: 'Suggestion update frequency',
          option1: 'Real-time (update trie on every search)',
          option2: 'Batch every 15 minutes',
          chosen: 'Batch every 15 minutes',
          why: 'Real-time updates to an immutable trie structure would require locks and reduce read throughput. 15-minute batches provide sufficient freshness for trending detection while keeping the read path lock-free.',
        },
        {
          decision: 'Caching strategy',
          option1: 'Cache all prefix results in Redis',
          option2: 'Cache only short prefixes (1-3 chars) at CDN, serve rest from trie',
          chosen: 'Tiered: CDN for 1-2 chars, Redis for 3-4 chars, trie for rest',
          why: 'Short prefixes (1-2 chars) have highest QPS and most stable results — perfect for CDN. Longer prefixes are more diverse and personalized — serve from trie with per-user blending.',
        },
        {
          decision: 'Personalization approach',
          option1: 'Server-side (store history centrally, blend server-side)',
          option2: 'Client-side (send recent searches with request, blend client-side)',
          chosen: 'Server-side with client history as a signal',
          why: 'Server-side allows cross-device personalization and prevents gaming. Client sends last 5 recent queries as context; server uses them plus stored profile for blending.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Trie rebuild time increasing as corpus grows (currently 15 min for 10M queries)',
        'CDN cache invalidation lag when trending queries change rapidly',
        'Memory pressure on trie servers as more languages are added',
        'Personalization lookup adding latency (Redis round-trip for user history)',
        'Query volume spikes during breaking news events (everyone searching the same thing)',
      ],
      solutions: [
        'Trie rebuild: incremental updates — only rebuild affected subtrees, not the entire trie. Delta-based updates reduce rebuild time by 80%.',
        'CDN invalidation: use short TTLs (5 min) for short prefixes. For breaking news, proactively purge and pre-warm CDN with new trending results.',
        'Memory: shard the trie by language/region. Japanese trie only loaded on Japan-serving servers. English trie distributed across all regions.',
        'Personalization: co-locate user history with trie servers (same Redis cluster). Local lookups < 1ms. Pre-load active users\' history into server-local cache.',
        'Traffic spikes: the trie is read-only and horizontally scalable. Auto-scale trie servers based on QPS. CDN absorbs the majority of spike traffic for popular prefixes.',
      ],
    },
  },
  externalLinks: [
    { title: 'Google Autocomplete System Design', url: 'https://www.youtube.com/watch?v=us0qySiUsGU', type: 'video' },
    { title: 'How Search Autocomplete Works', url: 'https://blog.google/products/search/how-google-autocomplete-works-search/', type: 'article' },
    { title: 'Trie Data Structure Deep Dive', url: 'https://en.wikipedia.org/wiki/Trie', type: 'documentation' },
  ],
}
