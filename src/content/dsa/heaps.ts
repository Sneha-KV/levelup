import { Topic } from '@/types/domain'

export const heaps: Topic = {
  slug: 'heaps',
  name: 'Heaps / Priority Queues',
  description: 'Use heaps for efficient top-K selection, merging sorted streams, and scheduling',
  domainSlug: 'dsa',
  category: 'heaps',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['trees', 'binary-search'],
  relatedTopics: ['graphs-bfs', 'intervals'],
  tags: ['heaps', 'priority-queue', 'top-k', 'min-heap', 'max-heap'],
  learn: {
    sections: [
      {
        id: 'what-is-heap',
        title: 'What is a Heap?',
        type: 'text',
        content: {
          body: 'A heap is a complete binary tree stored as an array that satisfies the heap property: in a min-heap, every parent is smaller than or equal to its children (root is minimum). A priority queue is the abstract data type; a heap is its most common implementation.',
          keyPoints: [
            'Min-heap: parent <= children. Root = minimum element. Used for "find/remove smallest".',
            'Max-heap: parent >= children. Root = maximum element. Used for "find/remove largest".',
            'Array storage: for node at index i, left child = 2i+1, right child = 2i+2, parent = floor((i-1)/2)',
            'Operations: insert O(log n), extract-min/max O(log n), peek O(1), heapify array O(n)',
          ],
          realWorld: 'Priority queues power Dijkstra\'s algorithm, OS process schedulers, event-driven simulations, and streaming top-K computation.',
        },
      },
      {
        id: 'heapify',
        title: 'Heapify and Building a Heap',
        type: 'text',
        content: {
          body: 'Building a heap from an unsorted array in O(n) is called heapify. Start from the last non-leaf node and sift-down each node. This is faster than inserting n elements one by one (which would be O(n log n)).',
          keyPoints: [
            'Sift-down (bubble-down): swap node with its smallest child until heap property is restored',
            'Sift-up (bubble-up): used during insert — swap with parent until heap property is restored',
            'Build heap: start from index n/2 - 1 down to 0, sift-down each. O(n) total (not O(n log n))',
            'Why O(n): most nodes are near the bottom and sift down very little; mathematical proof via geometric series',
          ],
          realWorld: 'Heapsort uses heapify to sort in O(n log n) in-place. Python\'s heapq.heapify() runs in O(n).',
        },
      },
      {
        id: 'top-k-problems',
        title: 'Top-K Problems',
        type: 'text',
        content: {
          body: 'To find the K largest elements, maintain a min-heap of size K. For each new element, if it\'s larger than the heap\'s minimum, replace the minimum. After processing all elements, the heap contains the K largest.',
          keyPoints: [
            'Kth Largest (LC 215): maintain min-heap of size K; root = Kth largest at any time',
            'Why min-heap for K largest? The smallest element in our K-sized heap is the Kth largest overall',
            'Time: O(n log K) — much better than O(n log n) sort when K << n',
            'Alternative: Quickselect gives O(n) average but O(n²) worst case',
          ],
          realWorld: 'Real-time leaderboards, trending topics, recommendation engines — all need efficient top-K.',
        },
      },
      {
        id: 'merge-k-sorted',
        title: 'Merge K Sorted Lists/Arrays',
        type: 'text',
        content: {
          body: 'To merge K sorted lists into one sorted output: put the head of each list into a min-heap. Extract-min gives the globally smallest element. Insert the next element from that same list. Repeat until heap is empty.',
          keyPoints: [
            'Merge K Sorted Lists (LC 23): heap contains one node from each list at all times',
            'Time: O(N log K) where N = total elements across all lists, K = number of lists',
            'Space: O(K) for the heap',
            'This is the fundamental pattern behind external sort (merging sorted runs from disk)',
          ],
          realWorld: 'Database merge joins, external sorting of files too large for memory, merging log streams from K servers.',
        },
      },
      {
        id: 'two-heaps-median',
        title: 'Two Heaps Pattern (Streaming Median)',
        type: 'text',
        content: {
          body: 'Maintain a max-heap for the lower half and a min-heap for the upper half. The median is the top of the max-heap (or average of both tops). Balance the heaps so their sizes differ by at most 1.',
          keyPoints: [
            'Find Median from Data Stream (LC 295): addNum in O(log n), findMedian in O(1)',
            'Insert: add to max-heap, then move max-heap\'s top to min-heap if needed for balance',
            'Balance rule: |maxHeap.size - minHeap.size| <= 1',
            'Meeting Rooms II (LC 253): use min-heap of end times to track room usage — if earliest ending room is free, reuse it',
          ],
          realWorld: 'Streaming analytics (median latency), quantile estimation, and scheduling problems all use the two-heap pattern.',
        },
      },
    ],
  },
  visualize: {
    type: 'heap-viz',
    description: 'Watch heap operations with animated tree structure and array representation',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['top-k', 'merge-k-sorted', 'streaming-median'],
        defaultValue: 'top-k',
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
        name: 'Top-K Elements',
        description: 'Maintain a min-heap of size K to track K largest elements in a stream',
        config: { problem: 'top-k', speed: 2 },
      },
      {
        name: 'Merge K Sorted Lists',
        description: 'Use a min-heap to merge multiple sorted lists into one sorted output',
        config: { problem: 'merge-k-sorted', speed: 2 },
      },
      {
        name: 'Streaming Median',
        description: 'Two heaps maintaining the running median of a data stream',
        config: { problem: 'streaming-median', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'kth-largest',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Find the kth largest element in an unsorted array. Note that it is the kth largest element in sorted order, not the kth distinct element. You must solve it in O(n) average time. (LeetCode 215: Kth Largest Element in an Array)',
        requirements: [
          'Implement a heap-based solution: maintain a min-heap of size K, final root = answer. O(n log K)',
          'Discuss the Quickselect alternative: O(n) average, O(n^2) worst case',
          'Handle duplicates correctly (kth largest, not kth distinct)',
          'Explain why a min-heap of size K works: everything in the heap is >= kth largest, root is exactly kth',
        ],
        hints: [
          'Min-heap approach: iterate through array, push each element. If heap size > k, pop the minimum. After all elements, root = kth largest.',
          'Quickselect: partition around a pivot. If pivot index = n-k, we found it. If pivot < n-k, search right. If pivot > n-k, search left.',
          'For the heap approach, the key insight is: a min-heap of size K always has the K largest seen so far, with the smallest of those K at the root (= the Kth largest).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'heaps-open-ended',
        difficulty: 'intermediate',
        question: 'Design a data structure that supports addNum(int num) to add an integer from a data stream, and findMedian() to return the median of all elements added so far. findMedian should run in O(1) time. Explain your approach, data structure choice, and handle even/odd counts. (LeetCode 295: Find Median from Data Stream)',
        rubric: [
          { dimension: 'Data structure', criteria: 'Two heaps: max-heap for lower half, min-heap for upper half. Median from their tops.' },
          { dimension: 'Insert logic', criteria: 'Add to appropriate heap, then rebalance. Clear rules for when to move elements between heaps.' },
          { dimension: 'Balance invariant', criteria: 'Sizes differ by at most 1. If sizes equal, median = average of both tops. If unequal, median = top of larger heap.' },
          { dimension: 'Complexity', criteria: 'addNum: O(log n) due to heap insert. findMedian: O(1). Space: O(n).' },
          { dimension: 'Edge cases', criteria: 'First element, two elements (average), all same values, negative numbers, integer overflow in average.' },
        ],
        referenceSolution: `**Data Structure:**
- maxHeap (lower half): stores all elements <= median. Root = largest of lower half.
- minHeap (upper half): stores all elements > median. Root = smallest of upper half.

**addNum(num):**
1. If maxHeap is empty or num <= maxHeap.peek(): push to maxHeap
2. Else: push to minHeap
3. Rebalance: if maxHeap.size > minHeap.size + 1: move maxHeap top to minHeap
4. If minHeap.size > maxHeap.size: move minHeap top to maxHeap

**findMedian():**
- If sizes equal: return (maxHeap.peek() + minHeap.peek()) / 2.0
- If maxHeap larger: return maxHeap.peek()

**Example: stream = [5, 2, 8, 1, 9]**
- Add 5: maxHeap=[5], minHeap=[] → median = 5
- Add 2: maxHeap=[2,5]→rebalance→ maxHeap=[2], minHeap=[5] → median = (2+5)/2 = 3.5
  Wait, let me redo: 2 <= 5 (maxHeap top), push to maxHeap. maxHeap=[5,2], minHeap=[]. Size diff=2, rebalance: move 5 to minHeap. maxHeap=[2], minHeap=[5]. median = (2+5)/2 = 3.5
- Add 8: 8 > 2 (maxHeap top), push to minHeap. maxHeap=[2], minHeap=[5,8]. minHeap larger, move 5 to maxHeap. maxHeap=[5,2], minHeap=[8]. median = 5
- Add 1: 1 <= 5, push to maxHeap. maxHeap=[5,2,1], minHeap=[8]. Size diff=2, move 5 to minHeap. maxHeap=[2,1], minHeap=[5,8]. median = (2+5)/2 = 3.5
- Add 9: 9 > 2, push to minHeap. maxHeap=[2,1], minHeap=[5,8,9]. minHeap larger, move 5 to maxHeap. maxHeap=[5,2,1], minHeap=[8,9]. median = 5

**Complexity:**
- addNum: O(log n) — at most 3 heap operations
- findMedian: O(1) — just peek at roots
- Space: O(n)

**Language notes:**
- Python: heapq is min-heap only; negate values for max-heap
- Java: PriorityQueue is min-heap; use Collections.reverseOrder() for max-heap
- JavaScript: no built-in heap; implement or use a library`,
        keyPoints: [
          'Two heaps split the data at the median: max-heap for lower half, min-heap for upper half',
          'The balance invariant (sizes differ by at most 1) ensures O(1) median access',
          'Insert is O(log n) due to heap push/pop operations during rebalancing',
          'In languages without max-heap, negate values or use a custom comparator',
          'Follow-up: if 99% of numbers are between 0-100, use counting sort + two pointers for O(1) amortized insert',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', type: 'leetcode' },
    { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', type: 'leetcode' },
    { title: 'Find Median from Data Stream', url: 'https://leetcode.com/problems/find-median-from-data-stream/', type: 'leetcode' },
    { title: 'Meeting Rooms II', url: 'https://leetcode.com/problems/meeting-rooms-ii/', type: 'leetcode' },
    { title: 'Heap Data Structure - Programiz', url: 'https://www.programiz.com/dsa/heap-data-structure', type: 'article' },
  ],
}
