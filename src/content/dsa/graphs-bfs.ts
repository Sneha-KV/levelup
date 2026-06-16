import { Topic } from '@/types/domain'

export const graphsBfs: Topic = {
  slug: 'graphs-bfs',
  name: 'Graphs - BFS',
  description: 'Use breadth-first search to find shortest paths and explore graphs level by level',
  domainSlug: 'dsa',
  category: 'graphs',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['trees', 'hash-maps'],
  relatedTopics: ['graphs-dfs', 'heaps'],
  tags: ['graphs', 'BFS', 'shortest-path', 'queue', 'level-order'],
  learn: {
    sections: [
      {
        id: 'what-is-bfs',
        title: 'What is Breadth-First Search?',
        type: 'text',
        content: {
          body: 'BFS explores a graph layer by layer, visiting all neighbors at the current depth before moving to nodes at the next depth level. It uses a queue (FIFO) to track the frontier. BFS guarantees the shortest path in unweighted graphs.',
          keyPoints: [
            'Uses a queue: enqueue starting node, dequeue to process, enqueue unvisited neighbors',
            'Visits nodes in order of their distance from the source',
            'Guarantees shortest path in unweighted graphs (each edge has cost 1)',
            'Time: O(V + E), Space: O(V) for the queue and visited set',
          ],
          realWorld: 'BFS is used in social networks (degrees of separation), GPS navigation (unweighted grid), web crawlers, and network broadcast protocols.',
        },
      },
      {
        id: 'level-order-traversal',
        title: 'Level-Order Traversal',
        type: 'text',
        content: {
          body: 'Level-order traversal processes all nodes at depth d before any node at depth d+1. Track levels by recording queue size at the start of each iteration, then processing exactly that many nodes.',
          keyPoints: [
            'At each step: levelSize = queue.length, process levelSize nodes, each enqueues its neighbors',
            'This groups nodes by distance from source — useful for "minimum steps" problems',
            'Can track depth explicitly by incrementing a counter after processing each level',
            'Tree level-order is a special case (no cycles, no visited set needed)',
          ],
          realWorld: 'Rotting Oranges (LC 994) uses multi-source level-order BFS: all rotten oranges start in the queue, each level = 1 minute of spreading.',
        },
      },
      {
        id: 'multi-source-bfs',
        title: 'Multi-Source BFS',
        type: 'text',
        content: {
          body: 'Instead of starting from a single source, enqueue ALL source nodes at once. This finds the shortest distance from any source to every other node simultaneously — equivalent to adding a virtual super-source connected to all real sources.',
          keyPoints: [
            'Initialize queue with all source nodes (distance 0)',
            'Process normally — the first time a cell is reached is its shortest distance to any source',
            'Avoids running BFS from each source independently (which would be O(k * V+E))',
            'Classic problems: Rotting Oranges, Walls and Gates, 01 Matrix',
          ],
          realWorld: 'Walls and Gates (LC 286): start BFS from all gates simultaneously. Each empty room gets filled with its distance to the nearest gate.',
        },
      },
      {
        id: 'zero-one-bfs',
        title: '0-1 BFS',
        type: 'text',
        content: {
          body: '0-1 BFS handles graphs where edge weights are only 0 or 1. Use a deque instead of a queue: push weight-0 edges to the front, weight-1 edges to the back. This gives shortest paths in O(V+E) without Dijkstra.',
          keyPoints: [
            'Deque-based: 0-cost neighbors go to front, 1-cost neighbors go to back',
            'Maintains the invariant that the deque is sorted by distance (like a priority queue for free)',
            'Faster than Dijkstra for binary-weight graphs: O(V+E) vs O((V+E) log V)',
            'Example: grid where some cells cost 0 to enter and others cost 1',
          ],
          realWorld: 'Shortest Path in Binary Matrix (LC 1091) can be adapted to 0-1 BFS when obstacles have varying costs. Also used in network routing with free/paid links.',
        },
      },
      {
        id: 'bfs-complexity-patterns',
        title: 'BFS Patterns and Complexity',
        type: 'text',
        content: {
          body: 'BFS is optimal for "minimum moves/steps/transformations" in unweighted settings. Recognize it when: you need shortest path with uniform cost, the state space forms an implicit graph, or you need to process layer by layer.',
          keyPoints: [
            'Time: O(V + E) — each node and edge visited once',
            'Space: O(V) — queue can hold up to one full level (worst case: all nodes)',
            'BFS on grids: V = rows*cols, E = 4*V (4 directions)',
            'BFS on implicit graphs (word ladder): V = all valid states, E = transitions between states',
            'If edges have different weights > 1, use Dijkstra instead of BFS',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'graph-bfs-viz',
    description: 'Watch BFS explore a graph level by level with animated queue and visited set',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['grid-shortest-path', 'rotting-oranges', 'word-ladder'],
        defaultValue: 'grid-shortest-path',
      },
      {
        id: 'speed',
        type: 'slider',
        label: 'Speed',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
    ],
    scenarios: [
      {
        name: 'Grid Shortest Path',
        description: 'Find shortest path from top-left to bottom-right in a binary grid',
        config: { problem: 'grid-shortest-path', speed: 2 },
      },
      {
        name: 'Rotting Oranges',
        description: 'Multi-source BFS spreading rot from all initial rotten oranges',
        config: { problem: 'rotting-oranges', speed: 2 },
      },
      {
        name: 'Word Ladder',
        description: 'BFS on implicit graph — transform one word to another changing one letter at a time',
        config: { problem: 'word-ladder', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'rotting-oranges',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'You are given an m x n grid where each cell can be empty (0), a fresh orange (1), or a rotten orange (2). Every minute, any fresh orange adjacent (4-directional) to a rotten orange becomes rotten. Return the minimum number of minutes until no fresh orange remains. If impossible, return -1. (LeetCode 994: Rotting Oranges)',
        requirements: [
          'Use multi-source BFS — enqueue all initially rotten oranges',
          'Track the number of fresh oranges; decrement as they rot',
          'Return the number of BFS levels processed (minutes elapsed)',
          'Return -1 if fresh oranges remain unreachable',
          'Handle edge cases: no fresh oranges (return 0), no rotten oranges but fresh exist (return -1)',
        ],
        hints: [
          'Initialize the queue with all cells containing 2. Count all cells containing 1.',
          'Process BFS level by level. Each level = 1 minute. For each rotten orange, rot its 4 neighbors if they are fresh.',
          'After BFS completes, if freshCount > 0 return -1, otherwise return minutes (be careful: minutes starts at 0 when the initial rotten oranges are processed).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'bfs-open-ended',
        difficulty: 'intermediate',
        question: 'Given a beginWord, endWord, and a wordList, find the length of the shortest transformation sequence from beginWord to endWord such that only one letter can be changed at a time, and each transformed word must exist in the wordList. Return 0 if no such sequence exists. Explain your approach, discuss time complexity, and handle edge cases. (LeetCode 127: Word Ladder)',
        rubric: [
          { dimension: 'Approach', criteria: 'BFS on implicit graph where nodes are words and edges connect words differing by one letter. Returns depth of first reaching endWord.' },
          { dimension: 'Graph construction', criteria: 'Discusses either: checking all 26 replacements per position O(26*L), or precomputing wildcard patterns (h*t → hot, hat, hit). Analyzes trade-offs.' },
          { dimension: 'Walk-through', criteria: 'Traces a concrete example (e.g., hit → hot → dot → dog → cog) showing queue state at each level' },
          { dimension: 'Complexity', criteria: 'Time: O(M² * N) where M = word length, N = wordList size. Space: O(M * N) for visited set and queue.' },
          { dimension: 'Edge cases', criteria: 'endWord not in wordList → return 0. beginWord equals endWord. Large wordList optimization with bidirectional BFS.' },
        ],
        referenceSolution: `**Approach:**
BFS from beginWord. At each level, try all single-character mutations of every word in the current frontier. If a mutation exists in the wordList and hasn't been visited, enqueue it.

**Algorithm:**
1. Add all words to a Set for O(1) lookup
2. If endWord not in set, return 0
3. Queue = [beginWord], visited = {beginWord}, level = 1
4. For each level:
   - For each word in current level:
     - For each position i in word:
       - Try all 26 characters: if new word is in wordList and not visited, check if it's endWord (return level+1), else enqueue
5. If queue empties, return 0

**Example: hit → cog, wordList = [hot, dot, dog, lot, log, cog]**
- Level 1: {hit}
- Level 2: {hot} (hit→hot, change i to o)
- Level 3: {dot, lot} (hot→dot, hot→lot)
- Level 4: {dog, log} (dot→dog, lot→log)
- Level 5: {cog} (dog→cog or log→cog) → return 5

**Complexity:**
- Time: O(M² * N) — N words, for each word try M positions × 26 chars, string creation is O(M)
- Space: O(M * N) — storing all words in set and queue

**Optimizations:**
- Bidirectional BFS: search from both ends, meet in the middle. Reduces time from O(b^d) to O(b^(d/2))
- Wildcard pattern map: precompute "h*t" → [hot, hat, hit] for O(M*N) preprocessing but faster neighbor lookup

**Edge cases:**
- endWord not in wordList → 0
- beginWord == endWord → 1 (or 0 depending on problem definition)
- No path exists → BFS exhausts queue, return 0`,
        keyPoints: [
          'BFS guarantees shortest path — DFS would find A path but not necessarily the shortest',
          'The graph is implicit: nodes are words, edges connect single-letter-different words in the list',
          'For each word, generate neighbors by trying all 26 chars at each position: O(26 * M) per word',
          'Use a visited set to avoid revisiting words (prevents infinite loops)',
          'Bidirectional BFS is a powerful optimization that reduces the search space exponentially',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', type: 'leetcode' },
    { title: 'Word Ladder', url: 'https://leetcode.com/problems/word-ladder/', type: 'leetcode' },
    { title: 'Walls and Gates', url: 'https://leetcode.com/problems/walls-and-gates/', type: 'leetcode' },
    { title: 'Shortest Path in Binary Matrix', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', type: 'leetcode' },
    { title: 'BFS - William Fiset (YouTube)', url: 'https://www.youtube.com/watch?v=oDqjPvD54Ss', type: 'article' },
  ],
}
