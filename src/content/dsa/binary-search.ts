import { Topic } from '@/types/domain'

export const binarySearch: Topic = {
  slug: 'binary-search',
  name: 'Binary Search',
  description: 'Divide the search space in half each step to find targets in O(log n)',
  domainSlug: 'dsa',
  category: 'searching',
  difficulty: 'beginner',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['two-pointers', 'sorting'],
  tags: ['searching', 'sorted-arrays', 'O(log n)', 'divide-and-conquer'],
  learn: {
    sections: [
      {
        id: 'what-is-binary-search',
        title: 'What is Binary Search?',
        type: 'text',
        content: {
          body: 'Binary search finds a target value in a sorted array by repeatedly dividing the search space in half. At each step, you compare the middle element to the target and eliminate half the remaining elements.',
          keyPoints: [
            'Requires: sorted array (or monotonic condition)',
            'Each comparison eliminates half the search space',
            'Time: O(log n) — searching 1 billion elements takes ~30 comparisons',
            'Compare to linear scan O(n): for n=1,000,000 → linear takes 1M ops, binary search takes 20',
          ],
          realWorld: 'Used everywhere: database indexes (B-trees), git bisect (find bug-introducing commit), version selection in package managers, dictionary lookup.',
        },
      },
      {
        id: 'basic-template',
        title: 'Basic Template',
        type: 'text',
        content: {
          body: 'The standard binary search template. The key decision is how to handle boundaries and when to use < vs <=.',
          keyPoints: [
            'Initialize: left = 0, right = n-1 (inclusive boundaries)',
            'Loop: while left <= right',
            'Mid: mid = left + (right - left) / 2 (avoids integer overflow)',
            'If nums[mid] == target: found!',
            'If nums[mid] < target: left = mid + 1 (target is in right half)',
            'If nums[mid] > target: right = mid - 1 (target is in left half)',
            'If loop ends without finding: target does not exist',
          ],
          realWorld: 'LC 704: Binary Search. The most basic form — find exact target.',
        },
      },
      {
        id: 'first-last-occurrence',
        title: 'Finding First/Last Occurrence',
        type: 'text',
        content: {
          body: 'When duplicates exist, you may need the first (leftmost) or last (rightmost) occurrence. Modify the template: when you find the target, don\'t stop — continue searching in the left/right half.',
          keyPoints: [
            'First occurrence: when nums[mid] == target, set right = mid - 1 (keep searching left)',
            'Last occurrence: when nums[mid] == target, set left = mid + 1 (keep searching right)',
            'Track the last valid "found" position as you narrow the range',
            'Same O(log n) time — just doesn\'t early-return on first match',
          ],
          realWorld: 'LC 34: Find First and Last Position of Element in Sorted Array. Used in database range queries.',
        },
      },
      {
        id: 'search-on-answer',
        title: 'Binary Search on Answer Space',
        type: 'text',
        content: {
          body: 'The most powerful variant: instead of searching in an array, binary search over the space of possible answers. You need a monotonic condition: if answer=X works, then all answers > X (or < X) also work.',
          keyPoints: [
            'Identify: "minimize the maximum" or "maximize the minimum" = binary search on answer',
            'Define search space: [min possible answer, max possible answer]',
            'Write a feasibility function: canAchieve(answer) → true/false',
            'Binary search: find the boundary where feasibility flips from false to true',
            'Examples: "minimum speed to finish on time", "maximum minimum distance between points"',
          ],
          realWorld: 'LC 875: Koko Eating Bananas (min speed). LC 410: Split Array Largest Sum (min maximum sum). LC 1011: Capacity to Ship Packages.',
        },
      },
      {
        id: 'common-patterns',
        title: 'Binary Search Patterns Summary',
        type: 'text',
        content: {
          body: 'Recognizing which variant to use:',
          keyPoints: [
            'Exact match in sorted array → basic template',
            'First/last occurrence, or insertion point → modified template (don\'t early return)',
            'Rotated sorted array → determine which half is sorted, then decide',
            'Binary search on answer → "minimize maximum" / "maximize minimum" phrasing',
            'Search in 2D sorted matrix → treat as 1D array (index = row*cols + col) or staircase search',
            'Common mistake: infinite loop from wrong mid calculation or boundary update',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'binary-search-viz',
    description: 'Watch binary search narrow down the search space step by step',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['find-target', 'first-occurrence', 'search-on-answer'],
        defaultValue: 'find-target',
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
        name: 'Find Target',
        description: 'Classic binary search — find value 23 in sorted array',
        config: { problem: 'find-target', speed: 2 },
      },
      {
        name: 'First Occurrence',
        description: 'Find the leftmost occurrence of a duplicated value',
        config: { problem: 'first-occurrence', speed: 2 },
      },
      {
        name: 'Binary Search on Answer',
        description: 'Minimize the maximum — find minimum eating speed',
        config: { problem: 'search-on-answer', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'search-rotated',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'There is a sorted array that has been rotated at some unknown pivot (e.g., [4,5,6,7,0,1,2]). Given a target value, return its index or -1 if not found. You must achieve O(log n) time. (LeetCode 33)',
        requirements: [
          'Achieve O(log n) — binary search, not linear scan',
          'Determine which half is sorted at each step',
          'Handle edge cases: single element, target not present, no rotation',
          'Explain your logic for deciding which half to search',
        ],
        hints: [
          'At each step, one half is always sorted. Check: if nums[left] <= nums[mid], left half is sorted; otherwise right half is sorted.',
          'If target is within the sorted half\'s range → search there. Otherwise → search the other half.',
          'Be careful with <= vs < boundaries. Use nums[left] <= nums[mid] (not <) to handle the case where left==mid.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'bs-open-ended',
        difficulty: 'intermediate',
        question: 'Koko loves bananas. There are n piles of bananas, the i-th pile has piles[i] bananas. She can eat at most speed K bananas per hour from one pile. If the pile has fewer than K bananas, she eats the whole pile and waits. She has H hours to eat all bananas. Find the minimum integer K such that she can eat all bananas within H hours. (LeetCode 875). Explain the binary search on answer approach, write the solution, and analyze complexity.',
        rubric: [
          { dimension: 'Identify as BS on answer', criteria: 'Recognizes this as binary search on the answer space (speed K), not on an array' },
          { dimension: 'Search space', criteria: 'Defines bounds: low=1 (minimum speed), high=max(piles) (eat any pile in 1 hour)' },
          { dimension: 'Feasibility function', criteria: 'canFinish(speed): sum of ceil(pile/speed) for each pile ≤ H hours' },
          { dimension: 'Binary search logic', criteria: 'If canFinish(mid): search lower (right=mid). If not: search higher (left=mid+1).' },
          { dimension: 'Complexity', criteria: 'O(n × log(max_pile)) — n piles checked per feasibility call, log(max_pile) binary search iterations' },
        ],
        referenceSolution: `**Key Insight:** This is NOT searching in an array. We're searching over the space of possible speeds [1, max(piles)] to find the minimum speed where Koko can finish in time.

**Monotonicity:** If speed K works (can finish in H hours), then any speed > K also works. If speed K doesn't work, no speed < K will work either. This monotonic property enables binary search.

**Solution:**
\`\`\`python
def minEatingSpeed(piles, H):
    def canFinish(speed):
        hours = 0
        for pile in piles:
            hours += (pile + speed - 1) // speed  # ceil division
        return hours <= H

    left, right = 1, max(piles)
    while left < right:
        mid = (left + right) // 2
        if canFinish(mid):
            right = mid      # mid works, try slower
        else:
            left = mid + 1   # mid too slow, must go faster

    return left
\`\`\`

**Walk-through: piles=[3,6,7,11], H=8**
- Search space: [1, 11]
- mid=6: hours = 1+1+2+2 = 6 ≤ 8 ✓ → right=6
- mid=3: hours = 1+2+3+4 = 10 > 8 ✗ → left=4
- mid=5: hours = 1+2+2+3 = 8 ≤ 8 ✓ → right=5
- mid=4: hours = 1+2+2+3 = 8 ≤ 8 ✓ → right=4
- left==right==4 → answer is 4

**Complexity:**
- Time: O(n × log(max_pile)) — each binary search step calls canFinish which is O(n)
- Space: O(1)

**Template for "Binary Search on Answer":**
1. Define search space [lo, hi] = [minimum possible answer, maximum possible answer]
2. Write feasibility(x) → boolean
3. Binary search for the boundary where feasibility flips`,
        keyPoints: [
          'This is binary search on ANSWER SPACE, not on an array index',
          'Search bounds: [1, max(piles)] — minimum and maximum possible speeds',
          'Feasibility: O(n) check — sum of ceil(pile/speed) ≤ H',
          'Use left < right (not <=) with right = mid (not mid-1) to find leftmost valid',
          'General pattern: "minimize X such that condition holds" = BS on answer space',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Binary Search', url: 'https://leetcode.com/problems/binary-search/', type: 'leetcode' },
    { title: 'Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', type: 'leetcode' },
    { title: 'Koko Eating Bananas', url: 'https://leetcode.com/problems/koko-eating-bananas/', type: 'leetcode' },
    { title: 'Split Array Largest Sum', url: 'https://leetcode.com/problems/split-array-largest-sum/', type: 'leetcode' },
    { title: 'Binary Search 101 - LeetCode Discuss', url: 'https://leetcode.com/discuss/study-guide/786126/Python-Powerful-Ultimate-Binary-Search-Template', type: 'article' },
  ],
}
