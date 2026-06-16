import { Topic } from '@/types/domain'

export const sorting: Topic = {
  slug: 'sorting',
  name: 'Sorting Algorithms',
  description: 'Master comparison and non-comparison sorts with stability analysis and custom comparators',
  domainSlug: 'dsa',
  category: 'sorting',
  difficulty: 'beginner',
  estimatedMinutes: 40,
  prerequisites: [],
  relatedTopics: ['two-pointers', 'binary-search'],
  tags: ['sorting', 'quicksort', 'mergesort', 'counting-sort', 'comparators', 'stability'],
  learn: {
    sections: [
      {
        id: 'sorting-overview',
        title: 'Sorting Fundamentals',
        type: 'text',
        content: {
          body: 'Sorting arranges elements in a defined order. Comparison-based sorts (quicksort, mergesort) have an O(n log n) lower bound. Non-comparison sorts (counting, radix, bucket) can achieve O(n) for specific data types. Understanding sort properties helps choose the right algorithm.',
          keyPoints: [
            'Comparison sorts: O(n log n) optimal worst case (proven via decision tree argument)',
            'Stability: stable sorts preserve relative order of equal elements (mergesort is stable, quicksort is not)',
            'In-place: sorts using O(1) extra space (quicksort is in-place, mergesort is not — for arrays)',
            'Adaptive: faster on partially sorted data (Timsort, insertion sort)',
          ],
          realWorld: 'Every language\'s standard sort: Python uses Timsort (hybrid merge+insertion), Java uses dual-pivot quicksort for primitives and Timsort for objects.',
        },
      },
      {
        id: 'quicksort',
        title: 'Quicksort',
        type: 'text',
        content: {
          body: 'Quicksort partitions the array around a pivot: elements < pivot go left, elements > pivot go right. Recursively sort left and right partitions. Average O(n log n) but O(n^2) worst case (already sorted with bad pivot). Randomized pivot eliminates worst case in practice.',
          keyPoints: [
            'Partition: choose pivot, rearrange so all elements < pivot are left, > pivot are right. Pivot is in final position.',
            'Lomuto partition: single pointer scan from left. Hoare partition: two pointers from both ends (faster in practice).',
            'Worst case O(n^2): occurs when pivot is always min/max. Fix: random pivot or median-of-three.',
            'Sort Colors (LC 75) uses Dutch National Flag partition: 3-way partition for arrays with 3 distinct values.',
          ],
          realWorld: 'In-place and cache-friendly (better than mergesort in practice for arrays). Used in C qsort and Java Arrays.sort for primitives.',
        },
      },
      {
        id: 'mergesort',
        title: 'Mergesort',
        type: 'text',
        content: {
          body: 'Mergesort divides the array in half, recursively sorts each half, then merges the two sorted halves. Guaranteed O(n log n) time. Stable. Requires O(n) extra space for arrays but O(1) extra for linked lists.',
          keyPoints: [
            'Merge: two pointers on sorted halves, compare and pick smaller, advance that pointer.',
            'Guaranteed O(n log n) — no worst case degradation (unlike quicksort).',
            'Sort List (LC 148): merge sort on linked list is O(1) extra space using slow/fast pointer to find middle.',
            'Used as the foundation for external sorting (merge sorted chunks from disk).',
          ],
          realWorld: 'Preferred when stability is required. Timsort (Python, Java objects) is optimized mergesort that detects existing runs.',
        },
      },
      {
        id: 'non-comparison-sorts',
        title: 'Counting Sort, Radix Sort, Bucket Sort',
        type: 'text',
        content: {
          body: 'Non-comparison sorts break the O(n log n) barrier by exploiting properties of the data. They achieve O(n) or O(n*k) time but require assumptions about the input (bounded range, numeric, uniform distribution).',
          keyPoints: [
            'Counting sort: O(n + k) time/space where k = range of values. Count occurrences, compute positions, place elements.',
            'Radix sort: sort digit by digit (LSD or MSD) using a stable sub-sort (counting sort). O(d * (n + b)) where d=digits, b=base.',
            'Bucket sort: distribute into buckets (ranges), sort each bucket, concatenate. O(n) average if uniform distribution.',
            'Largest Number (LC 179): custom comparator — compare a+b vs b+a as strings to determine order.',
          ],
          realWorld: 'Sorting IP addresses (radix), age distribution analysis (counting), uniform random data (bucket).',
        },
      },
      {
        id: 'custom-comparators',
        title: 'Custom Comparators and Stability',
        type: 'text',
        content: {
          body: 'Custom comparators define non-standard ordering. A comparator returns negative (a before b), zero (equal), or positive (b before a). Stability matters when equal elements have meaningful original order.',
          keyPoints: [
            'Largest Number (LC 179): compare(a,b) by which concatenation is larger: (b+a) vs (a+b) as strings.',
            'Sort by multiple keys: primary sort by one field, secondary sort by another (stable sort preserves secondary order).',
            'Stability is crucial when sorting by multiple criteria in separate passes.',
            'Interview tip: always clarify if relative order of equal elements matters — it guides algorithm choice.',
          ],
          realWorld: 'Database ORDER BY multiple columns, spreadsheet sorting, ranking with tiebreakers.',
        },
      },
    ],
  },
  visualize: {
    type: 'sorting-viz',
    description: 'Watch sorting algorithms animate on arrays with comparisons and swaps highlighted',
    controls: [
      {
        id: 'algorithm',
        type: 'select',
        label: 'Algorithm',
        options: ['quicksort', 'mergesort', 'counting-sort'],
        defaultValue: 'quicksort',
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
        name: 'Quicksort',
        description: 'Watch partition-based sorting with pivot selection and recursive subdivision',
        config: { algorithm: 'quicksort', speed: 2 },
      },
      {
        name: 'Mergesort',
        description: 'See divide-and-conquer splitting and ordered merging of subarrays',
        config: { algorithm: 'mergesort', speed: 2 },
      },
      {
        name: 'Counting Sort',
        description: 'Non-comparison sort counting occurrences and placing elements directly',
        config: { algorithm: 'counting-sort', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'sort-colors',
        type: 'code',
        difficulty: 'beginner',
        prompt: 'Given an array nums with n objects colored red (0), white (1), or blue (2), sort them in-place so that objects of the same color are adjacent, in the order red, white, and blue. You must solve this without using the sort function. (LeetCode 75: Sort Colors)',
        requirements: [
          'Use Dutch National Flag algorithm (3-way partition): O(n) time, O(1) space, single pass',
          'Maintain three pointers: low (boundary of 0s), mid (current), high (boundary of 2s)',
          'Handle all elements in one scan: swap 0s to front, 2s to back, 1s stay in middle',
          'Do NOT use counting sort (follow-up asks for single-pass solution)',
          'Handle edge cases: all same color, already sorted, two colors only',
        ],
        hints: [
          'Three pointers: low=0 (next position for 0), mid=0 (current element), high=n-1 (next position for 2).',
          'While mid <= high: if nums[mid]==0, swap(low,mid), low++, mid++. If nums[mid]==2, swap(mid,high), high-- (don\'t advance mid — swapped element needs checking). If nums[mid]==1, mid++.',
          'Key insight: we don\'t advance mid when swapping with high because the swapped-in element from high hasn\'t been examined yet. But when swapping with low, the swapped-in element is already examined (it must be 1 since low <= mid).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'sorting-open-ended',
        difficulty: 'beginner',
        question: 'Given a list of non-negative integers nums, arrange them such that they form the largest number and return it as a string. For example, [10, 2] should return "210" not "102". Explain your custom comparator approach, prove it produces a valid total ordering, and discuss edge cases. (LeetCode 179: Largest Number)',
        rubric: [
          { dimension: 'Comparator', criteria: 'Compare two numbers a,b by: (b+a) vs (a+b) as strings. If b+a > a+b, then b should come first.' },
          { dimension: 'Proof/Transitivity', criteria: 'Explains that this comparator is transitive: if a > b and b > c under this ordering, then a > c. Required for a valid sort.' },
          { dimension: 'Implementation', criteria: 'Convert numbers to strings. Sort with custom comparator. Join result. Handle leading zeros.' },
          { dimension: 'Edge cases', criteria: 'All zeros → "0" (not "000"). Single element. Numbers with common prefixes (e.g., [3, 30, 34]).' },
          { dimension: 'Complexity', criteria: 'O(n log n * k) where k = average digit count (string comparison cost). Space: O(n*k) for string conversion.' },
        ],
        referenceSolution: `**Approach:**
Custom sort: for any two numbers a and b, compare the concatenations "a"+"b" vs "b"+"a". Place whichever makes the larger concatenation first.

**Algorithm:**
\`\`\`
1. Convert all numbers to strings
2. Sort with comparator: (a, b) => compare(b+a, a+b)
   - If b+a > a+b: b comes first
   - If a+b > b+a: a comes first
3. Join sorted strings
4. Edge case: if result starts with "0", return "0"
\`\`\`

**Example: [3, 30, 34, 5, 9]**
- Compare 9 vs 5: "95" vs "59" → 9 first
- Compare 5 vs 34: "534" vs "345" → 5 first
- Compare 34 vs 3: "343" vs "334" → 34 first
- Compare 3 vs 30: "330" vs "303" → 3 first
- Sorted order: [9, 5, 34, 3, 30] → "9534330"

**Proof of transitivity:**
If a ≥ b (meaning ab ≥ ba as numbers) and b ≥ c (meaning bc ≥ cb), we need to show ac ≥ ca.
This can be proven by treating concatenation as: ab = a * 10^(digits_of_b) + b. The proof uses algebraic manipulation to show the ordering is a valid total order.

**Edge cases:**
- [0, 0] → "0" (not "00") — check if first char of result is "0"
- [10, 2] → "210" — "210" > "102" so 2 comes before 10
- [1] → "1" — single element is already the answer

**Complexity:**
- Time: O(n log n * k) — sort is n log n comparisons, each comparison is O(k) for string concatenation/comparison
- Space: O(n * k) for storing string representations`,
        keyPoints: [
          'Custom comparator: compare concatenations (a+b vs b+a) to decide relative ordering',
          'This defines a valid total ordering (reflexive, antisymmetric, transitive)',
          'Critical edge case: all zeros should return "0" not "000..."',
          'Convert to strings first — numeric comparison won\'t work (10 > 2 but "2"+"10" > "10"+"2")',
          'Time is O(n log n * k) because each comparison involves string operations of length O(k)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', type: 'leetcode' },
    { title: 'Sort List', url: 'https://leetcode.com/problems/sort-list/', type: 'leetcode' },
    { title: 'Largest Number', url: 'https://leetcode.com/problems/largest-number/', type: 'leetcode' },
    { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', type: 'leetcode' },
    { title: 'Sorting Algorithms Visualized - VisuAlgo', url: 'https://visualgo.net/en/sorting', type: 'article' },
  ],
}
