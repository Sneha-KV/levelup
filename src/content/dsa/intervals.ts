import { Topic } from '@/types/domain'

export const intervals: Topic = {
  slug: 'intervals',
  name: 'Intervals',
  description: 'Merge, insert, and schedule intervals using sorting and sweep line techniques',
  domainSlug: 'dsa',
  category: 'arrays-strings',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['binary-search', 'two-pointers'],
  relatedTopics: ['greedy', 'heaps'],
  tags: ['intervals', 'merge', 'sweep-line', 'sorting', 'scheduling'],
  learn: {
    sections: [
      {
        id: 'what-are-intervals',
        title: 'What are Interval Problems?',
        type: 'text',
        content: {
          body: 'Interval problems involve ranges [start, end] and require operations like merging overlaps, finding intersections, or scheduling without conflicts. The key insight: sort intervals by start (or end) time, then process sequentially to detect overlaps.',
          keyPoints: [
            'Two intervals [a,b] and [c,d] overlap if a <= d AND c <= b (neither ends before the other starts)',
            'Sort by start time for merge/insert. Sort by end time for scheduling (greedy).',
            'After sorting, overlapping intervals are always adjacent — one pass suffices.',
            'Interval problems frequently appear in interviews: merge, insert, meeting rooms, job scheduling.',
          ],
          realWorld: 'Calendar scheduling, resource allocation, network bandwidth management, database range queries, genomic interval analysis.',
        },
      },
      {
        id: 'merge-intervals',
        title: 'Merge Intervals',
        type: 'text',
        content: {
          body: 'Merge Intervals (LC 56): sort by start time, then iterate. If current interval overlaps with the last merged one, extend the end. Otherwise, start a new merged interval.',
          keyPoints: [
            'Sort by start time. Initialize result with first interval.',
            'For each interval: if start <= result.last.end → overlap, update end = max(end, interval.end)',
            'If start > result.last.end → no overlap, push new interval to result.',
            'Time: O(n log n) for sort. Space: O(n) for output (O(1) extra if done in-place).',
          ],
          realWorld: 'Merging overlapping meeting times, consolidating date ranges in databases, defragmenting memory blocks.',
        },
      },
      {
        id: 'insert-interval',
        title: 'Insert Interval',
        type: 'text',
        content: {
          body: 'Insert Interval (LC 57): given a sorted non-overlapping list and a new interval, insert it and merge if necessary. Three phases: (1) add all intervals that come before, (2) merge overlapping ones, (3) add all intervals that come after.',
          keyPoints: [
            'Phase 1: while intervals[i].end < newInterval.start → add to result (no overlap)',
            'Phase 2: while intervals[i].start <= newInterval.end → merge (extend newInterval start/end)',
            'Phase 3: add remaining intervals unchanged',
            'Time: O(n) — no sorting needed since input is already sorted. Space: O(n) for output.',
          ],
          realWorld: 'Adding a new booking to a calendar system, inserting a reservation into a time-slot schedule.',
        },
      },
      {
        id: 'sweep-line',
        title: 'Sweep Line Technique',
        type: 'text',
        content: {
          body: 'The sweep line (or event-based) approach converts intervals into start/end events, sorts them, then sweeps left to right tracking active intervals. This elegantly solves "maximum overlap" and "minimum resources" problems.',
          keyPoints: [
            'Create events: (time, +1) for start, (time, -1) for end. Sort events by time.',
            'Sweep: maintain counter. Add +1 at starts, -1 at ends. Max counter = max concurrent intervals.',
            'Meeting Rooms II (LC 253): max concurrent meetings = minimum rooms needed.',
            'Tie-breaking: if start and end have same time, process end first (meeting ending frees room before new one starts).',
          ],
          realWorld: 'Finding peak server load, minimum conference rooms, computing maximum bandwidth usage over time.',
        },
      },
      {
        id: 'job-scheduling',
        title: 'Weighted Job Scheduling',
        type: 'text',
        content: {
          body: 'Maximum Profit in Job Scheduling (LC 1235): each job has start, end, and profit. Select non-overlapping jobs to maximize total profit. This combines sorting, binary search, and DP — not pure greedy because jobs have different weights.',
          keyPoints: [
            'Sort by end time. DP: dp[i] = max profit considering first i jobs.',
            'For job i: either skip it (dp[i-1]) or take it (profit[i] + dp[last non-conflicting job])',
            'Use binary search to find the last job that ends before job i starts.',
            'Time: O(n log n) — sort + binary search per job. Space: O(n) for DP array.',
          ],
          realWorld: 'Freelancer project selection, advertisement slot scheduling, equipment rental optimization.',
        },
      },
    ],
  },
  visualize: {
    type: 'intervals-viz',
    description: 'Watch interval operations with animated timeline showing merges, overlaps, and sweep events',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['merge-intervals', 'meeting-rooms', 'job-scheduling'],
        defaultValue: 'merge-intervals',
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
        name: 'Merge Intervals',
        description: 'Sort intervals and merge overlapping ones into consolidated ranges',
        config: { problem: 'merge-intervals', speed: 2 },
      },
      {
        name: 'Meeting Rooms II',
        description: 'Sweep line counting maximum concurrent meetings for minimum rooms',
        config: { problem: 'meeting-rooms', speed: 2 },
      },
      {
        name: 'Job Scheduling',
        description: 'DP + binary search to select maximum profit non-overlapping jobs',
        config: { problem: 'job-scheduling', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'merge-intervals-practice',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input. (LeetCode 56: Merge Intervals)',
        requirements: [
          'Sort intervals by start time',
          'Iterate and merge: extend end when overlapping, start new interval otherwise',
          'Handle edge cases: single interval, no overlaps, all overlapping into one',
          'Time O(n log n), Space O(n) for output',
          'Clearly define the overlap condition: current.start <= lastMerged.end',
        ],
        hints: [
          'Sort by start time. If two intervals overlap (next.start <= current.end), they merge into [current.start, max(current.end, next.end)].',
          'Initialize result with the first interval. For each subsequent interval, compare with result[result.length - 1].',
          'The key insight: after sorting by start, overlapping intervals are always consecutive. You never need to look back more than one interval.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'intervals-open-ended',
        difficulty: 'intermediate',
        question: 'Given an array of meeting time intervals where intervals[i] = [starti, endi], find the minimum number of conference rooms required. Explain multiple approaches (sorting, heap, sweep line) and their trade-offs. (LeetCode 253: Meeting Rooms II)',
        rubric: [
          { dimension: 'Sweep line approach', criteria: 'Create start/end events, sort, sweep maintaining active count. Max active = answer.' },
          { dimension: 'Heap approach', criteria: 'Sort by start. Min-heap of end times. For each meeting: if heap.min <= start, pop (reuse room). Push new end. Heap size = rooms.' },
          { dimension: 'Two-pointer approach', criteria: 'Separate sorted start[] and end[] arrays. Two pointers: if start[i] < end[j] → need room; else → free room.' },
          { dimension: 'Complexity', criteria: 'All approaches: O(n log n) time, O(n) space. Explains why sorting dominates.' },
          { dimension: 'Walk-through', criteria: 'Traces concrete example showing room allocation and deallocation step by step.' },
        ],
        referenceSolution: `**Approach 1: Sweep Line (Event-based)**
\`\`\`
events = []
for [start, end] in intervals:
    events.push((start, +1))  // meeting starts
    events.push((end, -1))    // meeting ends
sort events by time (tie-break: -1 before +1 if same time)
maxRooms = 0, current = 0
for (time, delta) in events:
    current += delta
    maxRooms = max(maxRooms, current)
return maxRooms
\`\`\`

**Approach 2: Min-Heap of End Times**
\`\`\`
sort intervals by start time
heap = min-heap()
for [start, end] in intervals:
    if heap not empty and heap.peek() <= start:
        heap.pop()  // earliest ending meeting is over, reuse room
    heap.push(end)
return heap.size  // each element = one active room
\`\`\`

**Approach 3: Two Pointers**
\`\`\`
starts = sorted([start for start,end in intervals])
ends = sorted([end for start,end in intervals])
rooms = 0, endPtr = 0
for s in starts:
    if s < ends[endPtr]:
        rooms++  // need a new room
    else:
        endPtr++  // reuse a room (one meeting ended)
return rooms
\`\`\`

**Example: [[0,30],[5,10],[15,20]]**
- Sweep: events = (0,+1),(5,+1),(10,-1),(15,+1),(20,-1),(30,-1). Counts: 1,2,1,2,1,0. Max = 2.
- Heap: [30], then 5<30 so add [10,30], then 15>10 so pop 10, add [20,30]. Max heap size = 2.
- Two pointers: starts=[0,5,15], ends=[10,20,30]. s=0<10→rooms=1. s=5<10→rooms=2. s=15>10→endPtr++. Answer=2.

**Complexity:** All three are O(n log n) time (dominated by sort), O(n) space.

**Trade-offs:**
- Sweep line: most general (works for any weighted events). Slightly more code.
- Heap: intuitive simulation of room allocation. Easy to extend (e.g., which room to assign).
- Two pointers: simplest code, but harder to extend to track which meetings are in which rooms.`,
        keyPoints: [
          'Three equivalent approaches: sweep line (events), min-heap of end times, two sorted arrays',
          'All achieve O(n log n) time — sorting is the bottleneck in every approach',
          'Sweep line is most versatile: generalizes to weighted intervals and arbitrary events',
          'Heap approach simulates actual room assignment — useful if you need to know WHICH room',
          'Key insight: minimum rooms = maximum number of overlapping meetings at any point in time',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/', type: 'leetcode' },
    { title: 'Insert Interval', url: 'https://leetcode.com/problems/insert-interval/', type: 'leetcode' },
    { title: 'Meeting Rooms II', url: 'https://leetcode.com/problems/meeting-rooms-ii/', type: 'leetcode' },
    { title: 'Maximum Profit in Job Scheduling', url: 'https://leetcode.com/problems/maximum-profit-in-job-scheduling/', type: 'leetcode' },
    { title: 'Interval Problems - Techie Delight', url: 'https://www.techiedelight.com/interval-scheduling-problems/', type: 'article' },
  ],
}
