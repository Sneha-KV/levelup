import { Topic } from '@/types/domain'

export const greedy: Topic = {
  slug: 'greedy',
  name: 'Greedy Algorithms',
  description: 'Make locally optimal choices that lead to globally optimal solutions with proof techniques',
  domainSlug: 'dsa',
  category: 'greedy',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['binary-search'],
  relatedTopics: ['dynamic-programming', 'intervals'],
  tags: ['greedy', 'intervals', 'optimization', 'proof', 'scheduling'],
  learn: {
    sections: [
      {
        id: 'what-is-greedy',
        title: 'What is a Greedy Algorithm?',
        type: 'text',
        content: {
          body: 'A greedy algorithm makes the locally optimal choice at each step, hoping this leads to a globally optimal solution. Unlike dynamic programming, greedy never reconsiders past choices. It works only when the problem has the "greedy choice property" and "optimal substructure."',
          keyPoints: [
            'Greedy choice property: a locally optimal choice leads to a globally optimal solution',
            'Optimal substructure: optimal solution contains optimal solutions to subproblems',
            'Greedy is simpler and faster than DP but only works for specific problem types',
            'If greedy doesn\'t work, you likely need DP (e.g., 0/1 knapsack needs DP, fractional knapsack is greedy)',
          ],
          realWorld: 'Huffman coding, Dijkstra\'s shortest path, Prim/Kruskal MST, interval scheduling — all provably optimal greedy algorithms.',
        },
      },
      {
        id: 'interval-scheduling',
        title: 'Interval Scheduling and Activity Selection',
        type: 'text',
        content: {
          body: 'Given a set of intervals/activities, select the maximum number of non-overlapping ones. The greedy strategy: sort by end time, always pick the earliest-ending activity that doesn\'t conflict with the last selected one.',
          keyPoints: [
            'Sort by end time. Pick first interval. For each subsequent interval, pick if start >= last end.',
            'Why sort by end time? Finishing early leaves the most room for future activities.',
            'Non-overlapping Intervals (LC 435): minimum removals = total - maximum non-overlapping count',
            'Time: O(n log n) for sort + O(n) for selection = O(n log n) total',
          ],
          realWorld: 'Conference room scheduling, job scheduling, TV broadcast scheduling, bandwidth allocation.',
        },
      },
      {
        id: 'jump-game',
        title: 'Jump Game Pattern',
        type: 'text',
        content: {
          body: 'Jump Game (LC 55): can you reach the last index? Track the farthest reachable index. Jump Game II (LC 45): minimum jumps to reach the end. Use BFS-like levels where each "level" is the range reachable from current jump count.',
          keyPoints: [
            'Jump Game I: maintain maxReach. Iterate: if i > maxReach, can\'t proceed → false. Update maxReach = max(maxReach, i + nums[i]).',
            'Jump Game II: track currentEnd (farthest in current jump), farthest (farthest in next jump). When i reaches currentEnd, jump++ and currentEnd = farthest.',
            'Greedy works because: taking the jump that extends farthest can never be worse than any other choice.',
            'Both run in O(n) time, O(1) space.',
          ],
          realWorld: 'Network hop optimization, video game level design analysis, pipeline stage optimization.',
        },
      },
      {
        id: 'proof-techniques',
        title: 'Proving Greedy Correctness',
        type: 'text',
        content: {
          body: 'Two main proof techniques for greedy algorithms: (1) Exchange Argument: show you can transform any optimal solution into the greedy solution without worsening it. (2) Stays-Ahead: show the greedy solution is at least as good as any other at every step.',
          keyPoints: [
            'Exchange argument: assume OPT differs from GREEDY. Show swapping one decision to match GREEDY doesn\'t hurt OPT.',
            'Stays-ahead: show by induction that at step k, greedy has made at least as many/good selections as OPT at step k.',
            'If you can\'t prove greedy works, it probably doesn\'t — consider DP instead.',
            'Common mistake: "greedy seems to work on examples" is not a proof. Counter-examples can be subtle.',
          ],
          realWorld: 'In interviews, you don\'t need a formal proof but should explain the intuition: "choosing X first can never be worse because..."',
        },
      },
      {
        id: 'greedy-patterns',
        title: 'Common Greedy Patterns',
        type: 'text',
        content: {
          body: 'Recognizing when greedy applies: sorting by some criterion then making one-pass decisions. Common patterns include earliest deadline first, most frequent first, smallest/largest first.',
          keyPoints: [
            'Sort by end time: interval scheduling, minimum platforms, meeting rooms',
            'Sort by start time: merge intervals, insert interval',
            'Process largest/smallest first: assign cookies, boats to save people, task scheduler',
            'Minimum Arrows (LC 452): sort by end, one arrow covers all balloons overlapping at the end point',
            'Key signal: "minimum number of X to cover Y" or "maximum number of non-conflicting Y"',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'greedy-viz',
    description: 'Watch greedy algorithms make locally optimal choices with animated decision process',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['interval-scheduling', 'jump-game', 'minimum-arrows'],
        defaultValue: 'interval-scheduling',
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
        name: 'Interval Scheduling',
        description: 'Select maximum non-overlapping intervals by sorting by end time',
        config: { problem: 'interval-scheduling', speed: 2 },
      },
      {
        name: 'Jump Game II',
        description: 'Find minimum jumps to reach the end with BFS-like level tracking',
        config: { problem: 'jump-game', speed: 2 },
      },
      {
        name: 'Minimum Arrows',
        description: 'Burst all balloons with minimum arrows using greedy endpoint selection',
        config: { problem: 'minimum-arrows', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'non-overlapping-intervals',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given an array of intervals where intervals[i] = [starti, endi], return the minimum number of intervals you need to remove to make the rest non-overlapping. (LeetCode 435: Non-overlapping Intervals)',
        requirements: [
          'Sort intervals by end time (greedy criterion)',
          'Iterate through intervals, counting non-overlapping ones (start >= last selected end)',
          'Answer = total intervals - maximum non-overlapping count',
          'Explain why sorting by end time is optimal (exchange argument intuition)',
          'Handle edge cases: empty array, single interval, all overlapping',
        ],
        hints: [
          'This is equivalent to: find the MAXIMUM number of non-overlapping intervals. Removals = total - max_non_overlapping.',
          'Sort by end time. Initialize end = -infinity, count = 0. For each interval: if interval.start >= end, select it (count++, end = interval.end).',
          'Why end time? Selecting the earliest-ending interval leaves the most room for future intervals. Any other choice would finish later, potentially blocking more intervals.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'greedy-open-ended',
        difficulty: 'intermediate',
        question: 'Given an array of non-negative integers nums, you are initially positioned at the first index. Each element represents your maximum jump length from that position. Return the minimum number of jumps to reach the last index. You can assume you can always reach the last index. Explain your greedy approach and why it gives the optimal answer. (LeetCode 45: Jump Game II)',
        rubric: [
          { dimension: 'Approach', criteria: 'BFS-like greedy: track current jump boundary and farthest reachable. When you hit the boundary, increment jumps and extend to farthest.' },
          { dimension: 'Variables', criteria: 'Clearly defines: jumps (count), currentEnd (end of current level), farthest (max reach from current level). Updates farthest as you scan.' },
          { dimension: 'Walk-through', criteria: 'Traces example [2,3,1,1,4]: currentEnd=0→2→4, farthest=2→4→4, jumps=0→1→2.' },
          { dimension: 'Why greedy works', criteria: 'Explanation: within current reachable range, the choice that extends farthest is always at least as good as any other (stays-ahead argument).' },
          { dimension: 'Complexity', criteria: 'O(n) time (single pass), O(1) space. Compares to BFS O(n) and DP O(n^2).' },
        ],
        referenceSolution: `**Approach:**
Think of it as BFS on an implicit graph: level 0 = index 0, level 1 = all indices reachable in 1 jump, etc. We want the first level that includes the last index.

**Algorithm:**
\`\`\`
jumps = 0, currentEnd = 0, farthest = 0
for i from 0 to n-2:
    farthest = max(farthest, i + nums[i])
    if i == currentEnd:  // reached end of current level
        jumps++
        currentEnd = farthest
        if currentEnd >= n-1: break
return jumps
\`\`\`

**Example: nums = [2, 3, 1, 1, 4]**
- i=0: farthest = max(0, 0+2) = 2. i == currentEnd(0) → jumps=1, currentEnd=2
- i=1: farthest = max(2, 1+3) = 4. i != currentEnd(2).
- i=2: farthest = max(4, 2+1) = 4. i == currentEnd(2) → jumps=2, currentEnd=4. 4 >= 4 → break.
- Answer: 2 jumps (0→1→4)

**Why greedy is optimal (stays-ahead argument):**
At each jump, we choose the landing spot that maximizes our next reach. Any other choice at this jump would give a currentEnd that is <= our greedy currentEnd. So at every level, our greedy has at least as much reach as any alternative. By induction, greedy uses the minimum number of levels (jumps).

**Complexity:**
- Time: O(n) — single pass through the array
- Space: O(1) — three variables

**Comparison:**
- BFS (explicit queue): O(n) time, O(n) space — simulates levels with a queue
- DP: dp[i] = min jumps to reach i. O(n^2) time. Greedy is strictly better.
- This greedy approach is essentially BFS but recognizes that level boundaries are intervals [prevEnd+1, currentEnd], so no queue needed.`,
        keyPoints: [
          'Model as BFS levels: jumps = levels, each level = range of indices reachable with that many jumps',
          'Track farthest reachable within current level. When you finish the level (i==currentEnd), jump and extend.',
          'Greedy works because maximizing farthest reach at each level can never require MORE jumps than any alternative',
          'O(n) time single pass — no queue needed because levels form contiguous ranges',
          'Stop early when currentEnd >= n-1 (already can reach the end)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Non-overlapping Intervals', url: 'https://leetcode.com/problems/non-overlapping-intervals/', type: 'leetcode' },
    { title: 'Jump Game', url: 'https://leetcode.com/problems/jump-game/', type: 'leetcode' },
    { title: 'Jump Game II', url: 'https://leetcode.com/problems/jump-game-ii/', type: 'leetcode' },
    { title: 'Minimum Number of Arrows to Burst Balloons', url: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/', type: 'leetcode' },
    { title: 'Greedy Algorithms - Abdul Bari (YouTube)', url: 'https://www.youtube.com/watch?v=ARvQcqJ_-NY', type: 'article' },
  ],
}
