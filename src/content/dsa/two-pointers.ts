import { Topic } from '@/types/domain'

export const twoPointers: Topic = {
  slug: 'two-pointers',
  name: 'Two Pointers',
  description: 'Use two pointers to solve array and string problems in O(n) time',
  domainSlug: 'dsa',
  category: 'arrays-strings',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: [],
  relatedTopics: ['sliding-window', 'binary-search'],
  tags: ['arrays', 'strings', 'patterns', 'O(n)'],
  learn: {
    sections: [
      {
        id: 'what-is-two-pointers',
        title: 'What is Two Pointers?',
        type: 'text',
        content: {
          body: 'Two Pointers is a technique where you use two indices (pointers) to traverse an array or string, often from different starting positions or moving at different speeds. It reduces brute-force O(n²) solutions to O(n) by eliminating redundant comparisons.',
          keyPoints: [
            'Opposite direction: one pointer at start, one at end, moving toward each other',
            'Same direction: both start at beginning, one moves faster (fast/slow)',
            'Reduces nested loops to a single pass — O(n²) → O(n)',
            'Works best on sorted arrays or when you need to find pairs/subarrays with a property',
          ],
          realWorld: 'Two pointers is one of the most frequently tested patterns in coding interviews. It appears in ~20% of array/string problems on LeetCode.',
        },
      },
      {
        id: 'opposite-direction',
        title: 'Opposite Direction Pattern',
        type: 'text',
        content: {
          body: 'Place one pointer at the start (left = 0) and one at the end (right = n-1). Move them toward each other based on a condition. Stop when they meet or cross.',
          keyPoints: [
            'Classic use: find two numbers that sum to a target (in sorted array)',
            'Logic: if sum < target → move left pointer right (need larger value)',
            'Logic: if sum > target → move right pointer left (need smaller value)',
            'Works because the array is sorted — movement direction guarantees we don\'t miss solutions',
          ],
          realWorld: 'Container With Most Water (LC 11), Two Sum II (LC 167), Trapping Rain Water (LC 42), Valid Palindrome (LC 125).',
        },
      },
      {
        id: 'same-direction',
        title: 'Same Direction (Fast/Slow) Pattern',
        type: 'text',
        content: {
          body: 'Both pointers start at the same position (usually index 0). The "fast" pointer explores ahead, and the "slow" pointer marks the boundary of a valid region. Used for in-place modifications and partitioning.',
          keyPoints: [
            'Remove Duplicates: slow marks the write position, fast scans ahead to find the next unique element',
            'Move Zeros: slow marks where the next non-zero should go, fast finds non-zeros',
            'Dutch National Flag (Sort Colors): partition array into three sections with two pointers',
            'In-place and O(1) extra space — no need for additional array',
          ],
          realWorld: 'Remove Duplicates from Sorted Array (LC 26), Move Zeroes (LC 283), Sort Colors (LC 75).',
        },
      },
      {
        id: 'when-to-use',
        title: 'When to Recognize Two Pointers',
        type: 'text',
        content: {
          body: 'Pattern recognition signals that suggest two pointers:',
          keyPoints: [
            '"Sorted array" + "find pair with property" → opposite direction',
            '"In-place" + "remove/move elements" → same direction (fast/slow)',
            '"Palindrome check" → opposite direction from both ends',
            '"Container/area" problems → opposite direction, shrink the less promising side',
            'If brute force is O(n²) with two nested loops on the same array → likely two pointers',
            'NOT two pointers: unsorted array + need to find ANY pair (use hash map instead)',
          ],
        },
      },
      {
        id: 'complexity',
        title: 'Complexity Analysis',
        type: 'text',
        content: {
          body: 'Two pointers guarantees O(n) time because each pointer moves at most n times total — they never backtrack.',
          keyPoints: [
            'Time: O(n) — each pointer traverses the array at most once',
            'Space: O(1) — only two integer variables needed',
            'Key insight: pointers only move forward (or inward) — no backtracking means linear time',
            'Compare to brute force: checking all pairs is O(n²), two pointers skips impossible pairs intelligently',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'two-pointers-viz',
    description: 'Watch two pointers solve problems step by step with animated array traversal',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['two-sum-sorted', 'valid-palindrome', 'remove-duplicates'],
        defaultValue: 'two-sum-sorted',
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
        name: 'Two Sum (Sorted)',
        description: 'Find two numbers that add to target — opposite direction pointers',
        config: { problem: 'two-sum-sorted', speed: 2 },
      },
      {
        name: 'Valid Palindrome',
        description: 'Check if string reads same forwards and backwards',
        config: { problem: 'valid-palindrome', speed: 2 },
      },
      {
        name: 'Remove Duplicates',
        description: 'Remove duplicates in-place from sorted array — same direction pointers',
        config: { problem: 'remove-duplicates', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'container-water',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given an array of heights representing vertical lines, find two lines that together with the x-axis form a container that holds the most water. Return the maximum amount of water the container can store. (LeetCode 11: Container With Most Water)',
        requirements: [
          'Use two pointers — O(n) time, O(1) space',
          'Explain why you move the pointer with the shorter height',
          'Handle edge cases (array length 2, all same height)',
          'Prove why this greedy approach doesn\'t miss the optimal solution',
        ],
        hints: [
          'Start with widest container (left=0, right=n-1). Area = min(height[left], height[right]) * (right - left).',
          'Move the shorter side inward — moving the taller side can never increase area (width decreases and height is bounded by the shorter side).',
          'This is greedy: we start with max width and give up width only when we might gain more height. We never need to reconsider a pointer we moved past.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'tp-open-ended',
        difficulty: 'intermediate',
        question: 'Given an array of integers sorted in non-decreasing order, find all unique triplets [a, b, c] such that a + b + c = 0. Your solution must not contain duplicate triplets. Explain your approach, walk through an example, analyze time/space complexity, and discuss how you handle duplicates. (LeetCode 15: 3Sum)',
        rubric: [
          { dimension: 'Approach', criteria: 'Sort + fix one element + two pointers on remaining subarray = O(n²)' },
          { dimension: 'Duplicate handling', criteria: 'Skip duplicate values for the fixed element AND for both pointers after finding a valid triplet' },
          { dimension: 'Walk-through', criteria: 'Traces through a concrete example showing pointer movement and skip logic' },
          { dimension: 'Complexity', criteria: 'Time: O(n²), Space: O(1) extra (excluding output). Explains why.' },
          { dimension: 'Edge cases', criteria: 'Handles: all zeros, no valid triplets, array too short, all negatives/positives' },
        ],
        referenceSolution: `**Approach:**
1. Sort the array: O(n log n)
2. For each index i from 0 to n-3:
   - Skip if nums[i] == nums[i-1] (avoid duplicate triplets)
   - Set left = i+1, right = n-1
   - Two pointers: find pairs where nums[left] + nums[right] = -nums[i]
   - If sum < 0: left++
   - If sum > 0: right--
   - If sum == 0: record triplet, skip duplicates for both left and right, then left++, right--

**Example: [-1, 0, 1, 2, -1, -4]**
- After sort: [-4, -1, -1, 0, 1, 2]
- i=0, nums[i]=-4, target=4: left=1,right=5 → max sum is -1+2=1 < 4 → no triplet
- i=1, nums[i]=-1, target=1: left=2,right=5 → -1+2=1 ✓ → [-1,-1,2]
  - Skip duplicate left (-1→0), left=3,right=4 → 0+1=1 ✓ → [-1,0,1]
- i=2, nums[i]=-1, same as i=1 → skip

**Result:** [[-1,-1,2], [-1,0,1]]

**Complexity:** O(n²) time (sort + n iterations × O(n) two-pointer each). O(1) extra space.

**Edge cases:**
- Array length < 3: return []
- All zeros [0,0,0]: returns [[0,0,0]]
- All positive: no triplet possible (sum always > 0 after first element)
- Early termination: if nums[i] > 0, break (all remaining sums will be > 0)`,
        keyPoints: [
          'Sort first (enables two pointers + duplicate skipping)',
          'Fix one element, reduce to Two Sum II on the rest',
          'Skip duplicates at BOTH levels: the outer loop AND after finding a valid pair',
          'Time is O(n²) not O(n) — the two-pointer inner loop is O(n) and we run it n times',
          'Early termination when nums[i] > 0 is a nice optimization',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Two Sum II - Input Array Is Sorted', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', type: 'leetcode' },
    { title: 'Container With Most Water', url: 'https://leetcode.com/problems/container-with-most-water/', type: 'leetcode' },
    { title: '3Sum', url: 'https://leetcode.com/problems/3sum/', type: 'leetcode' },
    { title: 'Trapping Rain Water', url: 'https://leetcode.com/problems/trapping-rain-water/', type: 'leetcode' },
    { title: 'Two Pointers - NeetCode', url: 'https://neetcode.io/roadmap', type: 'article' },
  ],
}
