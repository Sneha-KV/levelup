import { Topic } from '@/types/domain'

export const graphsDfs: Topic = {
  slug: 'graphs-dfs',
  name: 'Graphs - DFS',
  description: 'Use depth-first search for connected components, cycle detection, and topological sorting',
  domainSlug: 'dsa',
  category: 'graphs',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['trees', 'stacks'],
  relatedTopics: ['graphs-bfs', 'backtracking'],
  tags: ['graphs', 'DFS', 'topological-sort', 'cycle-detection', 'recursion'],
  learn: {
    sections: [
      {
        id: 'what-is-dfs',
        title: 'What is Depth-First Search?',
        type: 'text',
        content: {
          body: 'DFS explores a graph by going as deep as possible along each branch before backtracking. It uses a stack (explicit or the call stack via recursion) and is the foundation for topological sort, cycle detection, and connected component discovery.',
          keyPoints: [
            'Uses recursion (implicit stack) or explicit stack: push start, pop to process, push unvisited neighbors',
            'Explores one path completely before trying alternatives — good for exhaustive search',
            'Does NOT guarantee shortest path (unlike BFS)',
            'Time: O(V + E), Space: O(V) for visited set + O(V) for recursion stack in worst case',
          ],
          realWorld: 'DFS powers maze solving, garbage collection (mark phase), dependency resolution in build systems, and finding articulation points in networks.',
        },
      },
      {
        id: 'connected-components',
        title: 'Connected Components',
        type: 'text',
        content: {
          body: 'To find all connected components in an undirected graph: iterate through all nodes; if a node is unvisited, run DFS/BFS from it — all nodes reached form one component. Increment the component count each time you start a new search.',
          keyPoints: [
            'Number of Islands (LC 200): treat each unvisited land cell as a new component, DFS to mark all connected land',
            'Component count = number of times DFS is initiated from the outer loop',
            'For grids: 4-directional (up/down/left/right) or 8-directional depending on problem',
            'Mark visited by modifying grid in-place (set to 0) or using a separate visited set',
          ],
          realWorld: 'Number of Islands is one of the most popular interview problems. Understanding connected components is fundamental to graph theory.',
        },
      },
      {
        id: 'cycle-detection',
        title: 'Cycle Detection',
        type: 'text',
        content: {
          body: 'Detecting cycles differs between directed and undirected graphs. In directed graphs, use DFS with three states: unvisited, in-progress (on current path), and completed. A back edge to an in-progress node means a cycle exists.',
          keyPoints: [
            'Directed graph: track node states (WHITE/GRAY/BLACK or 0/1/2). Cycle = edge to GRAY node',
            'Undirected graph: cycle if you visit an already-visited node that is NOT the parent of current node',
            'Course Schedule (LC 207): model courses as directed graph, detect cycle = impossible to finish all courses',
            'DFS coloring: WHITE=unvisited, GRAY=in current DFS path, BLACK=fully processed',
          ],
          realWorld: 'Cycle detection is essential for dependency resolution (deadlock detection), build systems (circular dependencies), and transaction processing.',
        },
      },
      {
        id: 'topological-sort',
        title: 'Topological Sort',
        type: 'text',
        content: {
          body: 'Topological sort orders nodes in a DAG such that for every directed edge u→v, u comes before v. Two approaches: DFS-based (reverse post-order) and Kahn\'s algorithm (BFS with in-degree tracking).',
          keyPoints: [
            'DFS approach: run DFS, add node to result AFTER all descendants are processed, then reverse',
            'Kahn\'s (BFS): start with all in-degree-0 nodes in queue, remove edges as you process, enqueue new 0-degree nodes',
            'If result has fewer than V nodes, a cycle exists (not a valid DAG)',
            'Course Schedule II (LC 210): return a valid course ordering or empty array if impossible',
          ],
          realWorld: 'Build systems (Make, Gradle), course prerequisites, task scheduling, compilation order — all require topological sort.',
        },
      },
      {
        id: 'grid-dfs-backtracking',
        title: 'Grid DFS and Backtracking on Graphs',
        type: 'text',
        content: {
          body: 'DFS on grids explores all reachable cells recursively. For problems like Pacific Atlantic Water Flow, run DFS from boundary cells inward. Backtracking on graphs explores all paths by marking/unmarking visited nodes.',
          keyPoints: [
            'Pacific Atlantic Water Flow (LC 417): DFS from Pacific edges AND from Atlantic edges, answer = cells reachable by both',
            'Grid DFS base cases: out of bounds, already visited, or cell doesn\'t meet criteria',
            'Backtracking differs from standard DFS: unmark visited after returning (explore ALL paths, not just reachability)',
            'Standard DFS: mark visited permanently. Backtracking: mark visited, recurse, unmark. Use backtracking only when counting/finding all paths.',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'graph-dfs-viz',
    description: 'Watch DFS explore graphs with animated recursion stack and node coloring',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['number-of-islands', 'cycle-detection', 'topological-sort'],
        defaultValue: 'number-of-islands',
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
        name: 'Number of Islands',
        description: 'DFS flood-fill to count connected components on a grid',
        config: { problem: 'number-of-islands', speed: 2 },
      },
      {
        name: 'Cycle Detection',
        description: 'DFS with 3-color marking to detect cycles in a directed graph',
        config: { problem: 'cycle-detection', speed: 2 },
      },
      {
        name: 'Topological Sort',
        description: 'DFS-based topological ordering with reverse post-order',
        config: { problem: 'topological-sort', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'course-schedule',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'There are numCourses courses labeled from 0 to numCourses-1. You are given an array prerequisites where prerequisites[i] = [ai, bi] means you must take course bi before course ai. Return true if you can finish all courses, false otherwise. (LeetCode 207: Course Schedule)',
        requirements: [
          'Build an adjacency list from prerequisites',
          'Use DFS with 3-state cycle detection (unvisited, in-progress, completed)',
          'Return false if any cycle is detected',
          'Handle disconnected components (check all nodes as potential DFS start points)',
          'Analyze time O(V+E) and space O(V+E) complexity',
        ],
        hints: [
          'Build adjacency list: for each [a,b], add edge b→a (b is prerequisite of a).',
          'Use a state array with 3 values: 0=unvisited, 1=visiting (in current DFS path), 2=visited (fully processed). If you encounter state 1, there is a cycle.',
          'Run DFS from each unvisited node. If any DFS finds a cycle, return false immediately. Mark nodes as state 2 after all their descendants are processed.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'dfs-open-ended',
        difficulty: 'intermediate',
        question: 'Given an m x n matrix of non-negative integers representing heights, find all cells that can flow to both the Pacific ocean (top/left edges) and the Atlantic ocean (bottom/right edges). Water can flow from a cell to an adjacent cell (4 directions) if the adjacent cell\'s height is less than or equal to the current cell\'s height. Explain your approach and complexity. (LeetCode 417: Pacific Atlantic Water Flow)',
        rubric: [
          { dimension: 'Approach', criteria: 'Reverse DFS/BFS from ocean borders inward (go uphill). Cells reachable from both oceans are the answer.' },
          { dimension: 'Why reverse', criteria: 'Explains that forward DFS from each cell is O(mn * mn). Reverse from borders is O(mn) total — each cell visited at most twice.' },
          { dimension: 'Walk-through', criteria: 'Traces DFS from Pacific and Atlantic borders on a small example, showing which cells are marked reachable by each.' },
          { dimension: 'Complexity', criteria: 'Time: O(m*n) — each cell visited at most twice (once per ocean). Space: O(m*n) for two visited matrices.' },
          { dimension: 'Implementation', criteria: 'DFS from all Pacific-border cells marking pacific-reachable. Same for Atlantic. Return intersection.' },
        ],
        referenceSolution: `**Approach:**
Instead of DFS from every cell (expensive), reverse the problem: DFS from ocean borders going UPHILL.

**Algorithm:**
1. Create two boolean matrices: pacific[m][n] and atlantic[m][n]
2. DFS from all Pacific border cells (row 0 and col 0): mark reachable cells where neighbor height >= current height
3. DFS from all Atlantic border cells (last row and last col): same logic
4. Result = all cells where pacific[r][c] AND atlantic[r][c] are both true

**Example:**
\`\`\`
Pacific ~   ~   ~   ~
       [1,  2,  2,  3]
       [3,  2,  3,  4]  ~
       [2,  4,  5,  3]  ~ Atlantic
       [6,  7,  1,  4]  ~
\`\`\`
- Pacific DFS from top/left: reaches cells with increasing paths from border
- Atlantic DFS from bottom/right: reaches cells with increasing paths from border
- Intersection: cells like (1,3)=4, (2,2)=5, (3,0)=6, (3,1)=7 that can reach both

**Complexity:**
- Time: O(m*n) — each cell visited at most once per ocean DFS
- Space: O(m*n) — two visited matrices + recursion stack O(m*n) worst case

**Why reverse DFS works:**
If water flows downhill from cell A to the Pacific border, then our reverse DFS (going uphill from border) will reach A. The equivalence holds because we reverse the inequality direction.`,
        keyPoints: [
          'Reverse the problem: instead of "can this cell reach the ocean?" ask "can the ocean reach this cell going uphill?"',
          'Two separate DFS passes (one per ocean) reduces complexity from O((mn)^2) to O(mn)',
          'Start DFS from ALL border cells of each ocean (similar concept to multi-source BFS)',
          'The answer is the intersection of both reachable sets',
          'This pattern of reversing direction appears in many graph problems (e.g., reachability, dominators)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', type: 'leetcode' },
    { title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', type: 'leetcode' },
    { title: 'Course Schedule II', url: 'https://leetcode.com/problems/course-schedule-ii/', type: 'leetcode' },
    { title: 'Pacific Atlantic Water Flow', url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', type: 'leetcode' },
    { title: 'Graph Algorithms - NeetCode', url: 'https://neetcode.io/roadmap', type: 'article' },
  ],
}
