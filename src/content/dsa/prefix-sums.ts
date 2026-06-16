import { Topic } from '@/types/domain'

export const prefixSums: Topic = {
  slug: 'prefix-sums',
  name: 'Prefix Sums',
  description: 'Precompute cumulative sums for O(1) range queries and subarray sum problems',
  domainSlug: 'dsa',
  category: 'arrays-strings',
  difficulty: 'beginner',
  estimatedMinutes: 30,
  prerequisites: ['hash-maps'],
  relatedTopics: ['sliding-window', 'two-pointers'],
  tags: ['prefix-sum', 'cumulative-sum', 'range-query', 'subarray', 'difference-array'],
  learn: {
    sections: [
      {
        id: 'what-is-prefix-sum',
        title: 'What is a Prefix Sum?',
        type: 'text',
        content: {
          body: 'A prefix sum array stores cumulative sums: prefix[i] = sum of elements from index 0 to i-1. This enables O(1) range sum queries: sum(l, r) = prefix[r+1] - prefix[l]. Build once in O(n), query unlimited times in O(1).',
          keyPoints: [
            'prefix[0] = 0, prefix[i] = prefix[i-1] + nums[i-1] (1-indexed prefix for cleaner formulas)',
            'Range sum [l, r] = prefix[r+1] - prefix[l] — no need to iterate over the range',
            'Precomputation trades O(n) space for O(1) per query (amortized optimization)',
            'Range Sum Query (LC 303): classic application — build prefix array, answer each query in O(1)',
          ],
          realWorld: 'Database aggregate queries, image integral (summed area table), cumulative distribution functions, financial running totals.',
        },
      },
      {
        id: 'subarray-sum-k',
        title: 'Subarray Sum Equals K',
        type: 'text',
        content: {
          body: 'Subarray Sum Equals K (LC 560): count subarrays with sum exactly K. Key insight: if prefix[j] - prefix[i] = K, then subarray [i, j-1] sums to K. Use a hashmap to count prefix sums seen so far, and for each new prefix sum, check if (current - K) exists in the map.',
          keyPoints: [
            'Brute force: O(n^2) checking all subarrays. Prefix sum + hashmap: O(n).',
            'HashMap stores {prefix_sum: count}. Initialize with {0: 1} (empty prefix).',
            'For each index: currentSum += nums[i]. Count += map[currentSum - K]. Then map[currentSum]++.',
            'This works for negative numbers too (unlike sliding window which requires all positives).',
          ],
          realWorld: 'Finding time periods with exact sales target, network packets summing to a threshold, game score analysis.',
        },
      },
      {
        id: 'product-except-self',
        title: 'Product of Array Except Self',
        type: 'text',
        content: {
          body: 'Product of Array Except Self (LC 238): for each index, compute the product of all other elements without using division. Use prefix products (left to right) and suffix products (right to left). result[i] = leftProduct[i] * rightProduct[i].',
          keyPoints: [
            'Left pass: leftProduct[i] = product of all elements to the left of i',
            'Right pass: rightProduct[i] = product of all elements to the right of i',
            'Optimization: use output array for left products, then single variable for running right product',
            'O(n) time, O(1) extra space (output array doesn\'t count)',
          ],
          realWorld: 'Computing relative weights, normalization in statistics, removing a factor from cumulative products.',
        },
      },
      {
        id: '2d-prefix-sums',
        title: '2D Prefix Sums',
        type: 'text',
        content: {
          body: '2D prefix sums extend the concept to matrices. prefix[i][j] = sum of all elements in the submatrix from (0,0) to (i-1,j-1). Query any rectangular submatrix sum in O(1) using inclusion-exclusion.',
          keyPoints: [
            'Build: prefix[i][j] = matrix[i-1][j-1] + prefix[i-1][j] + prefix[i][j-1] - prefix[i-1][j-1]',
            'Query sum from (r1,c1) to (r2,c2): prefix[r2+1][c2+1] - prefix[r1][c2+1] - prefix[r2+1][c1] + prefix[r1][c1]',
            'Build: O(m*n). Each query: O(1). Useful when many queries on a static matrix.',
            'Applications: image blur, heat map regions, submatrix sum problems.',
          ],
          realWorld: 'Image processing (integral images for face detection), geographic information systems (area queries), game board region scoring.',
        },
      },
      {
        id: 'difference-arrays',
        title: 'Difference Arrays',
        type: 'text',
        content: {
          body: 'A difference array is the inverse of prefix sum. To add value V to range [l, r]: diff[l] += V, diff[r+1] -= V. After all operations, compute prefix sum of diff to get final array. This handles multiple range updates in O(1) each.',
          keyPoints: [
            'Range update [l,r] with +V: O(1) by modifying two positions in difference array',
            'After all updates: prefix sum of difference array = actual values',
            'Useful when you have many range updates but only need final state (not intermediate)',
            'Contiguous Array (LC 525): transform 0s to -1s, then find longest subarray with sum 0 (prefix sum + hashmap)',
          ],
          realWorld: 'Bus passenger counting (people board/exit at stops), salary adjustments for departments, temperature change tracking.',
        },
      },
    ],
  },
  visualize: {
    type: 'prefix-sum-viz',
    description: 'Watch prefix sum array being built and used for range queries with animated highlighting',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['range-sum', 'subarray-sum-k', 'difference-array'],
        defaultValue: 'range-sum',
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
        name: 'Range Sum Query',
        description: 'Build prefix sum array and answer range queries in O(1)',
        config: { problem: 'range-sum', speed: 2 },
      },
      {
        name: 'Subarray Sum Equals K',
        description: 'Use prefix sum + hashmap to count subarrays summing to K',
        config: { problem: 'subarray-sum-k', speed: 2 },
      },
      {
        name: 'Difference Array',
        description: 'Apply multiple range updates efficiently and reconstruct final array',
        config: { problem: 'difference-array', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'subarray-sum-equals-k',
        type: 'code',
        difficulty: 'beginner',
        prompt: 'Given an array of integers nums and an integer k, return the total number of subarrays whose sum equals to k. A subarray is a contiguous non-empty sequence of elements. (LeetCode 560: Subarray Sum Equals K)',
        requirements: [
          'Use prefix sum + hashmap approach for O(n) time',
          'Initialize hashmap with {0: 1} to handle subarrays starting from index 0',
          'For each prefix sum, look up (currentSum - k) in the hashmap',
          'Handle negative numbers (this is why sliding window won\'t work here)',
          'Space: O(n) for the hashmap',
        ],
        hints: [
          'Key insight: subarray sum [i..j] = prefix[j+1] - prefix[i]. We want prefix[j+1] - prefix[i] = k, so we need prefix[i] = prefix[j+1] - k.',
          'Maintain a hashmap of {prefix_sum: count}. Start with {0: 1}. As you compute each prefix sum, check how many times (currentSum - k) has appeared before.',
          'Walk through example: nums=[1,2,3], k=3. Prefix sums: 0,1,3,6. At sum=3: check map[3-3]=map[0]=1 → found one subarray [1,2]. At sum=6: check map[6-3]=map[3]=1 → found another [3].',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'prefix-sums-open-ended',
        difficulty: 'beginner',
        question: 'Given a binary array nums, return the maximum length of a contiguous subarray with an equal number of 0s and 1s. Explain how prefix sums help solve this and discuss the connection to Subarray Sum Equals K. (LeetCode 525: Contiguous Array)',
        rubric: [
          { dimension: 'Transformation', criteria: 'Replace 0s with -1s. Now equal 0s and 1s = subarray sum of 0. Problem reduces to "longest subarray with sum 0."' },
          { dimension: 'Prefix sum + hashmap', criteria: 'Compute running sum. Store first occurrence of each sum in a map. If same sum seen again, subarray between those indices sums to 0.' },
          { dimension: 'Connection to LC 560', criteria: 'Same technique: prefix sum + hashmap. LC 560 counts subarrays with sum=k. Here we find the longest with sum=0. Map stores first index instead of count.' },
          { dimension: 'Walk-through', criteria: 'Traces example [0,1,0,1,1,0]: transformed [-1,1,-1,1,1,-1], prefix sums [0,-1,0,-1,0,1,0]. Same sum at indices 0,2,4,6 → max length = 6-0 = 6.' },
          { dimension: 'Complexity', criteria: 'O(n) time (single pass), O(n) space (hashmap stores at most n+1 distinct prefix sums).' },
        ],
        referenceSolution: `**Key Insight:**
Replace every 0 with -1. Now a subarray with equal 0s and 1s has sum = 0 (each 0→-1 cancels with a 1).

**Algorithm:**
\`\`\`
1. Replace 0s with -1s (or just subtract: contribution = nums[i] == 1 ? 1 : -1)
2. Compute running prefix sum
3. HashMap: {sum → first_index_where_this_sum_occurred}
4. Initialize map with {0: -1} (sum 0 occurs "before" the array)
5. For each index i:
   - Update running sum
   - If sum is in map: maxLen = max(maxLen, i - map[sum])
   - Else: map[sum] = i (store first occurrence only)
6. Return maxLen
\`\`\`

**Example: nums = [0, 1, 0, 1, 1, 0]**
- Transform: [-1, 1, -1, 1, 1, -1]
- Running sums: 0, -1, 0, -1, 0, 1, 0
  - Index -1 (init): sum=0, map={0:-1}
  - Index 0: sum=-1, map={0:-1, -1:0}
  - Index 1: sum=0, already in map! length = 1-(-1) = 2. maxLen=2.
  - Index 2: sum=-1, in map at 0! length = 2-0 = 2. maxLen=2.
  - Index 3: sum=0, in map at -1! length = 3-(-1) = 4. maxLen=4.
  - Index 4: sum=1, map={0:-1, -1:0, 1:4}
  - Index 5: sum=0, in map at -1! length = 5-(-1) = 6. maxLen=6.
- Answer: 6 (the entire array has 3 zeros and 3 ones)

**Connection to Subarray Sum Equals K:**
- LC 560 (count subarrays with sum=k): map stores {sum: count}, increment result by map[currentSum-k]
- LC 525 (longest subarray with sum=0): map stores {sum: first_index}, compute length = i - map[currentSum]
- Both use prefix sum + hashmap. The difference is WHAT we store (count vs first index) and WHAT we want (count vs max length).

**Complexity:**
- Time: O(n) — single pass through the array
- Space: O(n) — hashmap stores at most n+1 distinct prefix sums

**Follow-up:** For "maximum subarray size with sum at most K," you'd need a different approach (sorted prefix sums + binary search or monotonic deque).`,
        keyPoints: [
          'Transform 0 → -1 to convert "equal count" into "sum equals zero"',
          'Prefix sum + hashmap: store FIRST occurrence of each sum (for longest subarray, we want earliest start)',
          'Initialize map with {0: -1} — a sum of 0 at index i means the subarray [0..i] itself sums to 0',
          'Same core technique as Subarray Sum Equals K but storing index instead of count',
          'Works in O(n) time single pass — elegant reduction of counting problem to sum problem',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', type: 'leetcode' },
    { title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', type: 'leetcode' },
    { title: 'Range Sum Query - Immutable', url: 'https://leetcode.com/problems/range-sum-query-immutable/', type: 'leetcode' },
    { title: 'Contiguous Array', url: 'https://leetcode.com/problems/contiguous-array/', type: 'leetcode' },
    { title: 'Prefix Sum Technique - CP-Algorithms', url: 'https://cp-algorithms.com/data_structures/prefix_sum.html', type: 'article' },
  ],
}
