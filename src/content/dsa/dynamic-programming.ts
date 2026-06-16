import { Topic } from '@/types/domain'

export const dynamicProgramming: Topic = {
  slug: 'dynamic-programming',
  name: 'Dynamic Programming',
  description: 'Master overlapping subproblems, memoization vs tabulation, 1D DP, and 2D DP patterns',
  domainSlug: 'dsa',
  category: 'dynamic-programming',
  difficulty: 'advanced',
  estimatedMinutes: 60,
  prerequisites: ['two-pointers', 'binary-search'],
  relatedTopics: ['trees', 'hash-maps'],
  tags: ['dynamic-programming', 'memoization', 'tabulation', '1D-DP', '2D-DP', 'optimization'],
  learn: {
    sections: [
      {
        id: 'dp-fundamentals',
        title: 'What is Dynamic Programming?',
        type: 'text',
        content: {
          body: 'Dynamic Programming (DP) is an optimization technique for problems with two properties: (1) optimal substructure — the optimal solution contains optimal solutions to subproblems, and (2) overlapping subproblems — the same subproblems are solved multiple times. DP computes each subproblem once and stores the result, avoiding redundant work.',
          keyPoints: [
            'Optimal substructure: solution to the problem can be built from solutions to smaller instances of the same problem',
            'Overlapping subproblems: naive recursion solves the same subproblem exponentially many times (e.g., Fibonacci: fib(5) computes fib(3) twice)',
            'DP = recursion + caching. Without overlapping subproblems, it\'s just divide and conquer (e.g., merge sort)',
            'Key question to identify DP: "Can I express the answer in terms of answers to smaller subproblems?" If yes AND subproblems repeat → use DP',
            'DP does NOT mean "hard" — Climbing Stairs (LC 70) is a DP problem equivalent to Fibonacci',
          ],
          realWorld: 'DP appears in ~20% of medium/hard LeetCode problems. Mastering the framework (define state → recurrence → base case → order) makes them systematic rather than magical.',
        },
      },
      {
        id: 'memoization-vs-tabulation',
        title: 'Memoization vs Tabulation',
        type: 'interactive-comparison',
        content: {
          body: 'There are two approaches to implementing DP: top-down (memoization) and bottom-up (tabulation). Both compute each subproblem exactly once — they differ in direction and trade-offs.',
          comparisons: [
            {
              name: 'Top-Down (Memoization)',
              description: 'Start from the original problem, recurse into subproblems, cache results in a memo table (hash map or array). Only computes subproblems that are actually needed.',
              pros: ['Natural translation from recursive thinking', 'Only computes reachable subproblems (lazy)', 'Easier to write initially — just add caching to recursion'],
              cons: ['Function call overhead + recursion stack', 'Risk of stack overflow for deep recursion', 'Hash map lookups can be slower than array indexing'],
            },
            {
              name: 'Bottom-Up (Tabulation)',
              description: 'Fill a DP table iteratively from smallest subproblems to largest. Use loops instead of recursion, building answers from base cases up.',
              pros: ['No recursion overhead or stack overflow risk', 'Array-based — cache-friendly and fast', 'Easier to apply space optimization (only keep last row/few values)'],
              cons: ['Must determine computation order (topological order of subproblems)', 'May compute subproblems you don\'t need', 'Can be less intuitive to derive initially'],
            },
          ],
          keyPoints: [
            'Both have the same time complexity — they compute the same subproblems',
            'Memoization is usually easier to code first (add @cache to recursion). Convert to tabulation for space optimization.',
            'Space optimization: if dp[i] only depends on dp[i-1] (or dp[i-1] and dp[i-2]), you only need O(1) variables instead of the full array',
            'Interview tip: start with memoization to get a working solution, then optimize to tabulation if asked',
          ],
          realWorld: 'Python @functools.cache makes memoization trivial. Bottom-up is preferred in production for large inputs (no stack overflow).',
        },
      },
      {
        id: '1d-dp-patterns',
        title: '1D DP Patterns',
        type: 'text',
        content: {
          body: '1D DP problems have a single dimension of state — typically dp[i] represents the answer for the first i elements, or the answer ending at index i. The recurrence relates dp[i] to previous entries.',
          keyPoints: [
            'Climbing Stairs (LC 70): dp[i] = dp[i-1] + dp[i-2]. Ways to reach step i = ways to reach (i-1) + ways to reach (i-2). Same as Fibonacci.',
            'House Robber (LC 198): dp[i] = max(dp[i-1], dp[i-2] + nums[i]). At each house: skip it (take dp[i-1]) or rob it (take dp[i-2] + current value).',
            'Longest Increasing Subsequence (LC 300): dp[i] = max length of increasing subsequence ending at index i. dp[i] = max(dp[j] + 1) for all j < i where nums[j] < nums[i]. O(n^2) or O(n log n) with binary search.',
            'Coin Change (LC 322): dp[amount] = min coins to make that amount. dp[a] = min(dp[a - coin] + 1) for each coin denomination.',
            'Space optimization: if dp[i] only depends on previous 1-2 values, replace array with variables',
          ],
          realWorld: 'Climbing Stairs (LC 70), House Robber (LC 198), Coin Change (LC 322), Longest Increasing Subsequence (LC 300), Maximum Subarray (LC 53).',
        },
      },
      {
        id: '2d-dp-patterns',
        title: '2D DP Patterns',
        type: 'text',
        content: {
          body: '2D DP problems have two dimensions of state — typically dp[i][j] represents the answer for a subproblem defined by two parameters (e.g., first i characters of string 1 and first j characters of string 2, or a grid position (i, j)).',
          keyPoints: [
            'Grid Paths (LC 62): dp[i][j] = number of ways to reach (i,j) from (0,0). dp[i][j] = dp[i-1][j] + dp[i][j-1] (come from above or left)',
            'Longest Common Subsequence (LC 1143): dp[i][j] = LCS of first i chars of s1 and first j chars of s2. If s1[i]==s2[j]: dp[i-1][j-1]+1. Else: max(dp[i-1][j], dp[i][j-1])',
            'Edit Distance (LC 72): dp[i][j] = min operations to convert s1[0..i] to s2[0..j]. Three choices: insert, delete, replace',
            '0/1 Knapsack: dp[i][w] = max value using first i items with capacity w. Take or skip each item.',
            'Space optimization: if dp[i][j] only depends on row i-1, keep only two rows (or even one row processed right-to-left)',
          ],
          realWorld: 'Unique Paths (LC 62), Longest Common Subsequence (LC 1143), Edit Distance (LC 72), Minimum Path Sum (LC 64), 0/1 Knapsack (classic).',
        },
      },
      {
        id: 'dp-problem-solving-framework',
        title: 'DP Problem-Solving Framework',
        type: 'text',
        content: {
          body: 'Follow this systematic framework for any DP problem. Do NOT try to "see" the recurrence immediately — build it step by step:',
          keyPoints: [
            'Step 1 — Define the state: What does dp[i] (or dp[i][j]) represent? State must capture enough info to make future decisions without knowing the past.',
            'Step 2 — Recurrence relation: How does dp[i] relate to smaller subproblems? List all choices at step i and write the formula for each.',
            'Step 3 — Base cases: What are the smallest subproblems with known answers? (e.g., dp[0] = 0 or dp[0][0] = 1)',
            'Step 4 — Computation order: Fill table so that when you compute dp[i], all needed dp[j] values are already computed (usually left→right, top→bottom)',
            'Step 5 — Answer location: Where in the table is the final answer? (e.g., dp[n], dp[n][m], max over all dp[i])',
            'Debugging tip: if your answer is wrong, print the DP table and trace back the optimal path — see where the recurrence breaks',
          ],
          realWorld: 'This framework works for 90%+ of interview DP problems. The hardest part is Step 1 (defining the right state) — if the state is wrong, everything else falls apart.',
        },
      },
    ],
  },
  visualize: {
    type: 'dp-viz',
    description: 'Watch DP tables fill up cell by cell — see how each subproblem builds on previously computed values',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['fibonacci', 'coin-change', 'longest-common-subsequence', 'grid-paths'],
        defaultValue: 'coin-change',
      },
      {
        id: 'speed',
        type: 'slider',
        label: 'Speed',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
      {
        id: 'showRecursionTree',
        type: 'toggle',
        label: 'Show Recursion Tree',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Coin Change (1D)',
        description: 'Watch dp[amount] fill left to right — each cell considers all coin denominations',
        config: { problem: 'coin-change', speed: 2, showRecursionTree: false },
      },
      {
        name: 'Longest Common Subsequence (2D)',
        description: 'See the 2D table fill as characters are compared — trace the LCS path from dp[m][n] back to dp[0][0]',
        config: { problem: 'longest-common-subsequence', speed: 2, showRecursionTree: false },
      },
      {
        name: 'Fibonacci with Recursion Tree',
        description: 'Compare naive recursion tree (exponential) vs memoized (linear) — see duplicate subproblems highlighted',
        config: { problem: 'fibonacci', speed: 2, showRecursionTree: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'coin-change',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'You are given an integer array coins representing coin denominations and an integer amount representing a total amount of money. Return the fewest number of coins needed to make up that amount. If that amount cannot be made up by any combination of the coins, return -1. You may use each coin denomination an unlimited number of times. (LeetCode 322: Coin Change)',
        requirements: [
          'Define the DP state clearly: what does dp[i] represent?',
          'Write the recurrence relation and explain why it is correct',
          'Handle the impossible case (amount cannot be formed) — use infinity or amount+1 as sentinel',
          'Achieve O(amount * len(coins)) time and O(amount) space',
          'Trace through an example: coins=[1,5,11], amount=15 → answer is 3 (5+5+5), not 4 (11+1+1+1+1)',
        ],
        hints: [
          'State: dp[a] = minimum number of coins to make amount a. Answer is dp[amount]. Base case: dp[0] = 0 (zero coins needed for amount 0).',
          'Recurrence: dp[a] = min(dp[a - coin] + 1) for each coin where a - coin >= 0. We try using each coin denomination and take the option requiring fewest coins.',
          'Initialize dp[1..amount] = amount + 1 (impossible sentinel, since you can never need more than amount coins with coin=1). After filling, if dp[amount] > amount, return -1.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'dp-lcs',
        difficulty: 'advanced',
        question: 'Given two strings text1 and text2, return the length of their longest common subsequence (LCS). A subsequence is a sequence that can be derived from another sequence by deleting some or no elements without changing the order of the remaining elements. Explain the full DP approach: define states, write the recurrence, provide code, trace through an example (e.g., text1="abcde", text2="ace"), explain how to reconstruct the actual LCS string (not just its length), and discuss space optimization. (LeetCode 1143: Longest Common Subsequence)',
        rubric: [
          { dimension: 'State definition', criteria: 'dp[i][j] = length of LCS of text1[0..i-1] and text2[0..j-1]. Explains the 1-indexed convention to simplify base cases (dp[0][j] = dp[i][0] = 0).' },
          { dimension: 'Recurrence relation', criteria: 'If text1[i-1] == text2[j-1]: dp[i][j] = dp[i-1][j-1] + 1. Else: dp[i][j] = max(dp[i-1][j], dp[i][j-1]). Explains why: match extends LCS, no match takes best of excluding one char from either string.' },
          { dimension: 'Walk-through', criteria: 'Fills the complete DP table for text1="abcde", text2="ace", shows dp[5][3]=3, and traces the LCS "ace" back through the table.' },
          { dimension: 'Reconstruction', criteria: 'Traces back from dp[m][n]: if chars match → include char, move diagonally. Else → move in direction of larger value. Produces the actual LCS string.' },
          { dimension: 'Space optimization', criteria: 'Since dp[i] only depends on dp[i-1], use two rows (or one row with careful ordering). Reduces O(mn) space to O(min(m,n)). Notes that reconstruction requires full table or O(m+n) with Hirschberg.' },
        ],
        referenceSolution: `**State:** dp[i][j] = length of longest common subsequence of text1[0..i-1] and text2[0..j-1]

**Base cases:** dp[0][j] = 0 for all j, dp[i][0] = 0 for all i (empty string has LCS 0 with anything)

**Recurrence:**
- If text1[i-1] == text2[j-1]: dp[i][j] = dp[i-1][j-1] + 1 (characters match, extend the LCS)
- Else: dp[i][j] = max(dp[i-1][j], dp[i][j-1]) (characters don't match, skip one from either string)

**Intuition:** When characters match, they must be part of the LCS (taking them is never worse). When they don't match, the LCS doesn't include both — try excluding each and take the better result.

**Example: text1="abcde", text2="ace"**

\`\`\`
    ""  a  c  e
""   0  0  0  0
a    0  1  1  1
b    0  1  1  1
c    0  1  2  2
d    0  1  2  2
e    0  1  2  3
\`\`\`

dp[5][3] = 3. The LCS has length 3.

**Reconstruction (tracing back):**
- dp[5][3]: text1[4]='e' == text2[2]='e' → include 'e', move to dp[4][2]
- dp[4][2]: text1[3]='d' != text2[1]='c' → dp[3][2]=2 > dp[4][1]=1, move to dp[3][2]
- dp[3][2]: text1[2]='c' == text2[1]='c' → include 'c', move to dp[2][1]
- dp[2][1]: text1[1]='b' != text2[0]='a' → dp[1][1]=1 > dp[2][0]=0, move to dp[1][1]
- dp[1][1]: text1[0]='a' == text2[0]='a' → include 'a', move to dp[0][0]
- Collected (reverse): "ace" ✓

\`\`\`python
def longestCommonSubsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i-1] == text2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])

    return dp[m][n]

# Reconstruction:
def get_lcs_string(text1, text2, dp):
    i, j = len(text1), len(text2)
    result = []
    while i > 0 and j > 0:
        if text1[i-1] == text2[j-1]:
            result.append(text1[i-1])
            i -= 1
            j -= 1
        elif dp[i-1][j] >= dp[i][j-1]:
            i -= 1
        else:
            j -= 1
    return ''.join(reversed(result))
\`\`\`

**Space Optimization:**
Since row i only depends on row i-1, keep two arrays (prev and curr):
\`\`\`python
def lcs_optimized(text1, text2):
    m, n = len(text1), len(text2)
    if m < n: text1, text2, m, n = text2, text1, n, m  # use shorter as columns
    prev = [0] * (n + 1)
    for i in range(1, m + 1):
        curr = [0] * (n + 1)
        for j in range(1, n + 1):
            if text1[i-1] == text2[j-1]:
                curr[j] = prev[j-1] + 1
            else:
                curr[j] = max(prev[j], curr[j-1])
        prev = curr
    return prev[n]
\`\`\`

**Complexity:**
- Time: O(m * n) — fill each of m*n cells in O(1)
- Space: O(m * n) for full table (needed for reconstruction), O(min(m,n)) with space optimization (length only)
- Reconstruction with O(m+n) space: Hirschberg's algorithm (divide and conquer + space-optimized LCS)`,
        keyPoints: [
          'dp[i][j] is 1-indexed to simplify base cases — dp[0][*] and dp[*][0] are naturally 0',
          'Match → diagonal + 1 is the key insight: matching characters always extend the LCS optimally',
          'No match → max(skip from text1, skip from text2) captures all possibilities',
          'Reconstruction follows the decisions backward: match = diagonal, else = direction of larger value',
          'Space optimization to O(min(m,n)) is straightforward but loses the ability to reconstruct the actual LCS string without Hirschberg',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', type: 'leetcode' },
    { title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', type: 'leetcode' },
    { title: 'Longest Common Subsequence', url: 'https://leetcode.com/problems/longest-common-subsequence/', type: 'leetcode' },
    { title: 'Longest Increasing Subsequence', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', type: 'leetcode' },
    { title: 'Edit Distance', url: 'https://leetcode.com/problems/edit-distance/', type: 'leetcode' },
    { title: 'Dynamic Programming Patterns - LeetCode Discuss', url: 'https://leetcode.com/discuss/study-guide/458695/Dynamic-Programming-Patterns', type: 'article' },
  ],
}
