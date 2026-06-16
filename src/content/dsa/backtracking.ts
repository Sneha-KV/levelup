import { Topic } from '@/types/domain'

export const backtracking: Topic = {
  slug: 'backtracking',
  name: 'Backtracking',
  description: 'Generate permutations, combinations, and subsets by exploring and pruning decision trees',
  domainSlug: 'dsa',
  category: 'recursion',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['trees', 'stacks'],
  relatedTopics: ['graphs-dfs', 'dynamic-programming'],
  tags: ['backtracking', 'recursion', 'permutations', 'combinations', 'subsets', 'pruning'],
  learn: {
    sections: [
      {
        id: 'what-is-backtracking',
        title: 'What is Backtracking?',
        type: 'text',
        content: {
          body: 'Backtracking is a systematic way to explore all possible solutions by building candidates incrementally and abandoning a candidate ("backtracking") as soon as you determine it cannot lead to a valid solution. It is essentially DFS on a decision tree with pruning.',
          keyPoints: [
            'Build solution incrementally: at each step, make a choice, recurse, then undo the choice',
            'Pruning: skip branches that cannot possibly lead to valid solutions (key optimization)',
            'Template: choose → explore → unchoose (add to path, recurse, remove from path)',
            'Generates all solutions (exhaustive search) — exponential time in worst case but pruning helps',
          ],
          realWorld: 'Constraint satisfaction problems (Sudoku, crosswords), combinatorial optimization, compiler code generation, and AI game tree search all use backtracking.',
        },
      },
      {
        id: 'subsets-pattern',
        title: 'Subsets Pattern',
        type: 'text',
        content: {
          body: 'Generate all 2^n subsets of an array. At each element, you have two choices: include it or skip it. The decision tree has depth n with branching factor 2.',
          keyPoints: [
            'Subsets (LC 78): for each element, branch into "include" and "don\'t include"',
            'Base case: when index reaches array length, add current subset to results',
            'For subsets with duplicates: sort first, skip consecutive duplicates at the same decision level',
            'Time: O(2^n * n) — 2^n subsets, each takes O(n) to copy into results',
          ],
          realWorld: 'Power set generation is fundamental to combinatorics. Used in feature selection (ML), test case generation, and network subnet calculations.',
        },
      },
      {
        id: 'permutations-pattern',
        title: 'Permutations Pattern',
        type: 'text',
        content: {
          body: 'Generate all n! permutations. At each position, choose from remaining unused elements. Use a "used" boolean array or swap elements to track availability.',
          keyPoints: [
            'Permutations (LC 46): at each level, try each unused element in the current position',
            'Track used elements with: (a) boolean array, (b) swap-based approach, or (c) remove/add from list',
            'For duplicates: sort first, skip elements equal to the previous one at the same level (if previous wasn\'t used)',
            'Time: O(n! * n) — n! permutations, each takes O(n) to copy',
          ],
          realWorld: 'Anagram generation, scheduling permutations, cryptographic key exploration.',
        },
      },
      {
        id: 'combinations-pattern',
        title: 'Combinations and Combination Sum',
        type: 'text',
        content: {
          body: 'Choose k elements from n (combinations) or find combinations that sum to a target. Key difference from permutations: order doesn\'t matter, so we always pick elements in increasing index to avoid duplicates.',
          keyPoints: [
            'Combination Sum (LC 39): candidates can be reused unlimited times. Recurse with same index (not i+1).',
            'Combination Sum II: each candidate used at most once. Sort and skip duplicates at same level.',
            'Key insight: start the next recursive call at index i (reuse) or i+1 (no reuse) — never go backwards',
            'Pruning: if current sum exceeds target, stop exploring that branch (requires sorted input)',
          ],
          realWorld: 'Coin change variants, knapsack-like problems, team formation, exam question selection.',
        },
      },
      {
        id: 'constraint-satisfaction',
        title: 'Constraint Satisfaction (N-Queens, Sudoku)',
        type: 'text',
        content: {
          body: 'N-Queens (LC 51) and Sudoku Solver (LC 37) are classic constraint satisfaction problems. Place elements one at a time, checking constraints after each placement. Backtrack immediately when a constraint is violated.',
          keyPoints: [
            'N-Queens: place queens row by row. Track attacked columns, diagonals (row-col), and anti-diagonals (row+col).',
            'Sudoku: fill cells left-to-right, top-to-bottom. For each empty cell, try digits 1-9, check row/col/box constraints.',
            'Pruning quality determines performance: good pruning makes exponential problems tractable',
            'Forward checking: after placing, immediately detect if remaining choices are impossible (prune earlier)',
          ],
          realWorld: 'SAT solvers, scheduling (assign time slots without conflicts), register allocation in compilers.',
        },
      },
    ],
  },
  visualize: {
    type: 'backtracking-viz',
    description: 'Watch the backtracking decision tree expand and prune as solutions are found',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['subsets', 'permutations', 'n-queens'],
        defaultValue: 'subsets',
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
        name: 'Subsets',
        description: 'Generate all subsets of [1,2,3] showing include/exclude decisions',
        config: { problem: 'subsets', speed: 2 },
      },
      {
        name: 'Permutations',
        description: 'Generate all permutations showing choices at each position',
        config: { problem: 'permutations', speed: 2 },
      },
      {
        name: 'N-Queens',
        description: 'Place queens on a 4x4 board with constraint checking and backtracking',
        config: { problem: 'n-queens', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'combination-sum',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given an array of distinct integers candidates and a target integer target, return all unique combinations of candidates where the chosen numbers sum to target. The same number may be chosen unlimited times. Return the combinations in any order. (LeetCode 39: Combination Sum)',
        requirements: [
          'Use backtracking with the "start index" pattern to avoid duplicate combinations',
          'Allow reuse of elements: recurse with the same index, not i+1',
          'Prune branches where current sum exceeds target (sort candidates first)',
          'Return all valid combinations without duplicates',
          'Analyze time complexity: O(N^(T/M)) where T=target, M=min candidate',
        ],
        hints: [
          'Sort candidates. Define backtrack(start, currentSum, path). Base case: if currentSum == target, add path copy to results.',
          'For i from start to end: if candidates[i] + currentSum > target, break (pruning, since array is sorted). Otherwise, add candidates[i] to path, recurse with (i, currentSum + candidates[i], path), remove last element.',
          'Key: recurse with index i (not i+1) because we can reuse the same element. We never go to indices before i, which prevents duplicate combinations like [2,3] and [3,2].',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'backtracking-open-ended',
        difficulty: 'intermediate',
        question: 'The N-Queens problem asks you to place n queens on an n x n chessboard such that no two queens attack each other (same row, column, or diagonal). Return all distinct solutions. Explain your backtracking approach, pruning strategy, and time complexity. (LeetCode 51: N-Queens)',
        rubric: [
          { dimension: 'Approach', criteria: 'Place queens row by row (one per row guaranteed). For each row, try all columns. Backtrack if placement violates constraints.' },
          { dimension: 'Constraint tracking', criteria: 'Track three sets: columns, diagonals (row-col), anti-diagonals (row+col). O(1) conflict check per placement.' },
          { dimension: 'Pruning', criteria: 'Skip columns already attacked. This eliminates n-1 options per placed queen, drastically reducing the search space.' },
          { dimension: 'Complexity', criteria: 'Time: O(n!) roughly — first row has n choices, second has n-2, etc. Space: O(n) for recursion + sets.' },
          { dimension: 'Walk-through', criteria: 'Traces n=4 showing backtracking when column 2 in row 2 is attacked, trying column 3, etc.' },
        ],
        referenceSolution: `**Approach:**
Place one queen per row (since each row must have exactly one queen). For each row, try each column. Before placing, check if the column, diagonal, or anti-diagonal is already under attack.

**Data Structures:**
- \`cols\`: Set of columns with queens
- \`diags\`: Set of (row - col) values — identifies each \\ diagonal
- \`antiDiags\`: Set of (row + col) values — identifies each / diagonal

**Algorithm:**
\`\`\`
function solveNQueens(n):
    results = []
    backtrack(0, [], cols={}, diags={}, antiDiags={})
    return results

function backtrack(row, board, cols, diags, antiDiags):
    if row == n:
        results.add(formatBoard(board))
        return
    for col in 0..n-1:
        if col in cols or (row-col) in diags or (row+col) in antiDiags:
            continue  // pruning
        board.push(col)
        cols.add(col), diags.add(row-col), antiDiags.add(row+col)
        backtrack(row+1, board, cols, diags, antiDiags)
        board.pop()
        cols.remove(col), diags.remove(row-col), antiDiags.remove(row+col)
\`\`\`

**Example n=4:**
- Row 0: try col 0. Place Q at (0,0). cols={0}, diags={0}, antiDiags={0}
- Row 1: col 0 (in cols), col 1 (diag 0 = 1-1), col 2: safe! Place Q at (1,2). cols={0,2}, diags={0,-1}, antiDiags={0,3}
- Row 2: col 0 (antiDiag 2+0=2, not blocked... but diag 2-0=2, not blocked... and col 0 is blocked!) → skip. col 1: diag=2-1=1, antiDiag=2+1=3 (blocked!) → skip. col 2: col blocked. col 3: diag=2-3=-1 (blocked!) → skip.
- Backtrack to row 1, try col 3. Eventually find: [(1,0),(3,1),(0,2),(2,3)] and [(2,0),(0,1),(3,2),(1,3)]

**Complexity:**
- Time: approximately O(n!) — much less than O(n^n) due to column/diagonal pruning
- Space: O(n) for recursion depth and sets
- For n=8, only 92 solutions exist out of C(64,8) = 4.4 billion possible placements`,
        keyPoints: [
          'Place one queen per row — this automatically satisfies the row constraint',
          'Track columns and both diagonal directions with sets for O(1) conflict detection',
          'Diagonal encoding: same \\ diagonal has same (row-col), same / diagonal has same (row+col)',
          'Pruning is what makes this tractable: without it, n^n possibilities; with it, approximately n!',
          'Backtracking template: place → recurse → remove (choose → explore → unchoose)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', type: 'leetcode' },
    { title: 'Permutations', url: 'https://leetcode.com/problems/permutations/', type: 'leetcode' },
    { title: 'Combination Sum', url: 'https://leetcode.com/problems/combination-sum/', type: 'leetcode' },
    { title: 'N-Queens', url: 'https://leetcode.com/problems/n-queens/', type: 'leetcode' },
    { title: 'Backtracking - NeetCode', url: 'https://neetcode.io/roadmap', type: 'article' },
  ],
}
