import { Topic } from '@/types/domain'

export const unionFind: Topic = {
  slug: 'union-find',
  name: 'Union-Find',
  description: 'Use disjoint set union for efficient connected component tracking and cycle detection',
  domainSlug: 'dsa',
  category: 'graphs',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['graphs-dfs', 'trees'],
  relatedTopics: ['graphs-bfs', 'graphs-dfs'],
  tags: ['union-find', 'disjoint-set', 'connected-components', 'path-compression', 'union-by-rank'],
  learn: {
    sections: [
      {
        id: 'what-is-union-find',
        title: 'What is Union-Find?',
        type: 'text',
        content: {
          body: 'Union-Find (Disjoint Set Union / DSU) is a data structure that tracks elements partitioned into disjoint sets. It supports two operations efficiently: Find (which set does element x belong to?) and Union (merge two sets). With path compression and union by rank, both operations run in nearly O(1) amortized time.',
          keyPoints: [
            'Find(x): returns the representative (root) of x\'s set. Used to check if two elements are in the same set.',
            'Union(x, y): merges the sets containing x and y into one set.',
            'Without optimizations: O(n) per operation. With both optimizations: O(alpha(n)) amortized ≈ O(1).',
            'alpha(n) is the inverse Ackermann function — grows so slowly it\'s effectively constant for all practical inputs.',
          ],
          realWorld: 'Kruskal\'s MST algorithm, network connectivity, image segmentation, least common ancestor, percolation theory.',
        },
      },
      {
        id: 'path-compression',
        title: 'Path Compression',
        type: 'text',
        content: {
          body: 'Path compression flattens the tree structure during Find operations. When finding the root of x, make every node on the path point directly to the root. This speeds up future Find calls on the same path.',
          keyPoints: [
            'Implementation: find(x) { if parent[x] != x: parent[x] = find(parent[x]); return parent[x] }',
            'After find(x), all ancestors of x point directly to root — tree becomes nearly flat',
            'Reduces tree height dramatically: subsequent finds on the same elements are O(1)',
            'Path compression alone gives O(log n) amortized per operation',
          ],
          realWorld: 'Path compression is the single most impactful optimization for Union-Find in practice.',
        },
      },
      {
        id: 'union-by-rank',
        title: 'Union by Rank/Size',
        type: 'text',
        content: {
          body: 'Union by rank attaches the shorter tree under the root of the taller tree during Union. This prevents the tree from degenerating into a linked list. Combined with path compression, it achieves O(alpha(n)) per operation.',
          keyPoints: [
            'Rank: approximate tree height. Union: attach lower-rank root under higher-rank root.',
            'If ranks are equal: choose either as new root, increment its rank by 1.',
            'Alternative: union by size (attach smaller set under larger). Same asymptotic complexity.',
            'Without union by rank, worst case is a linear chain (degenerate tree) giving O(n) find.',
          ],
          realWorld: 'Combined with path compression, union by rank ensures near-constant time for all operations regardless of input order.',
        },
      },
      {
        id: 'connected-components-uf',
        title: 'Connected Components with Union-Find',
        type: 'text',
        content: {
          body: 'Union-Find naturally tracks connected components: each set = one component. Process edges one by one; for each edge (u,v), union(u,v). The number of components = n - number of successful unions.',
          keyPoints: [
            'Number of Connected Components (LC 323): start with n components, each union reduces count by 1.',
            'Advantage over DFS: supports dynamic connectivity (edges added over time) without rebuilding.',
            'Find if Path Exists (LC 1971): union all edges, then check if find(source) == find(destination).',
            'Pattern: initialize n components, process each edge, count remaining distinct roots.',
          ],
          realWorld: 'Social network friend groups, network router connectivity monitoring, dynamic graph connectivity.',
        },
      },
      {
        id: 'cycle-detection-uf',
        title: 'Cycle Detection and Accounts Merge',
        type: 'text',
        content: {
          body: 'In an undirected graph, an edge (u,v) creates a cycle if u and v are already in the same component (find(u) == find(v) before union). Accounts Merge (LC 721) uses Union-Find to group accounts sharing emails.',
          keyPoints: [
            'Redundant Connection (LC 684): process edges in order; the first edge where find(u)==find(v) is the redundant one (creates a cycle).',
            'Accounts Merge (LC 721): map each email to an account index. If an email appears in multiple accounts, union those accounts.',
            'After all unions, group emails by their root account. Sort emails within each group.',
            'Union-Find vs DFS for cycles: UF processes edges incrementally; DFS needs full graph upfront.',
          ],
          realWorld: 'Detecting redundant network connections, merging duplicate database records, entity resolution in data pipelines.',
        },
      },
    ],
  },
  visualize: {
    type: 'union-find-viz',
    description: 'Watch Union-Find operations with animated tree structures showing path compression and union by rank',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['connected-components', 'cycle-detection', 'accounts-merge'],
        defaultValue: 'connected-components',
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
        name: 'Connected Components',
        description: 'Process edges and watch components merge using Union-Find',
        config: { problem: 'connected-components', speed: 2 },
      },
      {
        name: 'Cycle Detection',
        description: 'Detect the redundant edge that creates a cycle in an undirected graph',
        config: { problem: 'cycle-detection', speed: 2 },
      },
      {
        name: 'Accounts Merge',
        description: 'Union accounts sharing emails and collect grouped results',
        config: { problem: 'accounts-merge', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'redundant-connection',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'In a graph that started as a tree with n nodes (1 to n, no cycles), one additional edge was added. Find and return the edge that, if removed, would result in a tree. If there are multiple answers, return the one that occurs last in the input. (LeetCode 684: Redundant Connection)',
        requirements: [
          'Implement Union-Find with path compression and union by rank',
          'Process edges in order: for each edge, check if both nodes are already connected',
          'The first edge where find(u) == find(v) creates a cycle — this is the answer',
          'Return the last such edge if multiple exist (but problem guarantees exactly one extra edge)',
          'Time: O(n * alpha(n)) ≈ O(n). Space: O(n) for parent and rank arrays.',
        ],
        hints: [
          'Initialize parent[i] = i and rank[i] = 0 for all nodes 1 to n.',
          'For each edge [u, v]: if find(u) == find(v), this edge creates a cycle — return it. Otherwise, union(u, v).',
          'Path compression in find: parent[x] = find(parent[x]). Union by rank: attach shorter tree under taller tree.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'union-find-open-ended',
        difficulty: 'intermediate',
        question: 'Given a list of accounts where each account is a list [name, email1, email2, ...], merge accounts belonging to the same person. Two accounts belong to the same person if they share at least one common email. Return merged accounts with emails sorted. (LeetCode 721: Accounts Merge)',
        rubric: [
          { dimension: 'Approach', criteria: 'Union-Find on account indices. Map each email to the first account that contains it. If an email is seen again, union the two accounts.' },
          { dimension: 'Implementation', criteria: 'email→accountIndex map. Process all accounts: for each email, if seen before, union current account with previous. Then group emails by root account.' },
          { dimension: 'Result construction', criteria: 'After unions, for each account, find its root. Group emails by root. Prepend name. Sort emails within each group.' },
          { dimension: 'Complexity', criteria: 'Time: O(N * alpha(N) + N log N) where N = total emails. The N log N is for sorting emails in output. Space: O(N).' },
          { dimension: 'Walk-through', criteria: 'Traces example showing how shared email triggers union, and how final groups are assembled.' },
        ],
        referenceSolution: `**Approach:**
Use Union-Find where each account index is a node. If two accounts share an email, union them.

**Algorithm:**
1. Initialize UF with n accounts (0 to n-1).
2. Create emailToAccount map: {email → first account index that owns it}.
3. For each account i, for each email in account i:
   - If email already in map (owned by account j): union(i, j)
   - Else: emailToAccount[email] = i
4. Group emails by root: for each email, find root of its owner, add to root's email list.
5. Format result: for each root with emails, output [name, ...sorted_emails].

**Example:**
\`\`\`
accounts = [
  ["John", "john@a", "john@b"],  // 0
  ["John", "john@b", "john@c"],  // 1
  ["Mary", "mary@a"]             // 2
]
\`\`\`
- Process account 0: map john@a→0, john@b→0
- Process account 1: john@b already mapped to 0 → union(1, 0). map john@c→1.
- Process account 2: map mary@a→2
- Groups: root(0)=0, root(1)=0 (after union). Emails for root 0: john@a, john@b, john@c. Emails for root 2: mary@a.
- Result: [["John","john@a","john@b","john@c"], ["Mary","mary@a"]]

**Complexity:**
- Time: O(N * alpha(N)) for unions + O(N log N) for sorting emails in output. N = total emails.
- Space: O(N) for maps and UF arrays.

**Alternative: DFS/BFS**
Build a graph where emails are nodes connected if they appear in the same account. Find connected components via DFS. Union-Find is often cleaner here because edges are defined implicitly.`,
        keyPoints: [
          'Union-Find on account indices, not on emails — simpler to implement and reason about',
          'Email-to-account map is the key data structure that identifies which accounts to union',
          'After all unions, group emails by their root account using find()',
          'Sort emails within each group and prepend the account name',
          'Time dominated by sorting output: O(N log N) where N = total emails',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Number of Connected Components in an Undirected Graph', url: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/', type: 'leetcode' },
    { title: 'Redundant Connection', url: 'https://leetcode.com/problems/redundant-connection/', type: 'leetcode' },
    { title: 'Accounts Merge', url: 'https://leetcode.com/problems/accounts-merge/', type: 'leetcode' },
    { title: 'Find if Path Exists in Graph', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', type: 'leetcode' },
    { title: 'Union-Find - William Fiset (YouTube)', url: 'https://www.youtube.com/watch?v=ibjEGG7ylHk', type: 'article' },
  ],
}
