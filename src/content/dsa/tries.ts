import { Topic } from '@/types/domain'

export const tries: Topic = {
  slug: 'tries',
  name: 'Tries',
  description: 'Use trie data structures for efficient prefix matching, autocomplete, and word search',
  domainSlug: 'dsa',
  category: 'trees',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['trees', 'hash-maps'],
  relatedTopics: ['backtracking', 'graphs-dfs'],
  tags: ['trie', 'prefix-tree', 'autocomplete', 'strings', 'word-search'],
  learn: {
    sections: [
      {
        id: 'what-is-trie',
        title: 'What is a Trie?',
        type: 'text',
        content: {
          body: 'A trie (prefix tree) is a tree-like data structure where each node represents a character. Paths from root to marked nodes form complete words. Tries enable O(L) lookup, insert, and prefix search where L is the word length — independent of how many words are stored.',
          keyPoints: [
            'Each node has up to 26 children (for lowercase English) or a hashmap for arbitrary characters',
            'A boolean flag (isEnd/isWord) marks nodes where a complete word ends',
            'Shared prefixes share path: "cat", "car", "card" share the path c→a',
            'Space: O(N * L * alphabet_size) in worst case; much less with shared prefixes',
          ],
          realWorld: 'Autocomplete in search engines, spell checkers, IP routing tables (longest prefix match), phone dictionaries.',
        },
      },
      {
        id: 'insert-search-prefix',
        title: 'Insert, Search, and StartsWith',
        type: 'text',
        content: {
          body: 'The three core operations: Insert walks down the trie creating nodes for missing characters and marks the final node. Search walks down checking each character exists and verifies isEnd at the last character. StartsWith (prefix search) is like search but doesn\'t require isEnd.',
          keyPoints: [
            'Insert("apple"): create nodes a→p→p→l→e, mark e.isEnd = true',
            'Search("app"): traverse a→p→p, but p.isEnd is false → return false',
            'StartsWith("app"): traverse a→p→p, all nodes exist → return true',
            'All three operations: O(L) time where L = word/prefix length',
          ],
          realWorld: 'Implement Trie (LC 208) tests exactly these three operations. Foundation for all trie-based problems.',
        },
      },
      {
        id: 'word-search-trie',
        title: 'Word Search II - Trie + Backtracking',
        type: 'text',
        content: {
          body: 'Word Search II (LC 212): given a grid and a list of words, find all words present in the grid (adjacent cells, no reuse). Build a trie from all words, then DFS from each cell using the trie to prune paths that don\'t match any word prefix.',
          keyPoints: [
            'Without trie: try each word independently → O(words * m*n * 4^L). With trie: single DFS checks all words simultaneously.',
            'DFS from each cell: if current trie node has a child matching the cell character, continue DFS; otherwise prune.',
            'When reaching a node with isEnd=true, add the word to results. Optionally remove the word to avoid duplicates.',
            'Optimization: remove trie leaf nodes after finding a word (prune dead branches)',
          ],
          realWorld: 'Boggle solvers, crossword puzzle assistants, and real-time word detection in text all use trie + DFS.',
        },
      },
      {
        id: 'autocomplete',
        title: 'Autocomplete and Search Suggestions',
        type: 'text',
        content: {
          body: 'For autocomplete: navigate trie to the prefix node, then DFS/BFS from that node to collect all words below it. For top-K suggestions, store frequency at each word-end node and use a heap or pre-sorted list.',
          keyPoints: [
            'Search Suggestions System (LC 1268): for each prefix of the search word, suggest up to 3 lexicographically smallest products',
            'Approach 1: trie + DFS to collect all matching words per prefix',
            'Approach 2: sort products, binary search for prefix (simpler but less reusable)',
            'Enhancement: store top-K words at each node (precomputed) for O(1) suggestion retrieval',
          ],
          realWorld: 'Google search suggestions, IDE code completion, command-line tab completion all use variants of trie-based autocomplete.',
        },
      },
      {
        id: 'compressed-trie',
        title: 'Compressed Trie (Radix Tree)',
        type: 'text',
        content: {
          body: 'A compressed trie (radix tree) merges chains of single-child nodes into one edge labeled with a string. This dramatically reduces space for sparse tries while maintaining the same time complexity.',
          keyPoints: [
            'Standard trie: one character per edge. Radix tree: multiple characters per edge (when path doesn\'t branch).',
            'Example: "romane", "romanus", "romulus" → "rom" is one edge, then branches to "an" and "ulus"',
            'Reduces node count from O(total characters) to O(number of strings)',
            'Used in practice: Linux kernel routing tables, Redis internals, text editors',
          ],
          realWorld: 'IP routing uses Patricia tries (a form of radix tree) for longest prefix matching in O(address length) time.',
        },
      },
    ],
  },
  visualize: {
    type: 'trie-viz',
    description: 'Watch words being inserted into a trie with animated node creation and prefix highlighting',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['insert-search', 'autocomplete', 'word-search'],
        defaultValue: 'insert-search',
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
        name: 'Insert and Search',
        description: 'Build a trie from words and search for keys and prefixes',
        config: { problem: 'insert-search', speed: 2 },
      },
      {
        name: 'Autocomplete',
        description: 'Type a prefix and see all matching words highlighted in the trie',
        config: { problem: 'autocomplete', speed: 2 },
      },
      {
        name: 'Word Search',
        description: 'Trie-guided DFS on a grid finding all dictionary words',
        config: { problem: 'word-search', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'implement-trie',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a trie with insert, search, and startsWith methods. insert(word) inserts word into the trie. search(word) returns true if word is in the trie. startsWith(prefix) returns true if any word in the trie starts with the given prefix. (LeetCode 208: Implement Trie)',
        requirements: [
          'Define a TrieNode class with children map and isEnd boolean',
          'insert: O(L) time, create nodes for each character',
          'search: O(L) time, return true only if path exists AND final node.isEnd is true',
          'startsWith: O(L) time, return true if path exists (isEnd not required)',
          'Handle empty string edge case',
        ],
        hints: [
          'TrieNode has: children (Map or object/array of 26), isEnd (boolean). Trie class has a root TrieNode.',
          'insert: start at root, for each char create child node if missing, move to child. Mark final node isEnd=true.',
          'search vs startsWith: identical traversal logic, only difference is search checks node.isEnd at the end while startsWith does not.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'tries-open-ended',
        difficulty: 'intermediate',
        question: 'Given an m x n board of characters and a list of strings words, return all words that can be formed by sequentially adjacent cells (horizontally or vertically). The same cell may not be used more than once per word. Explain how you\'d combine a trie with DFS for an efficient solution. (LeetCode 212: Word Search II)',
        rubric: [
          { dimension: 'Trie construction', criteria: 'Build trie from the word list. Each leaf/end node stores the complete word for easy collection.' },
          { dimension: 'DFS + Trie pruning', criteria: 'DFS from each cell, guided by trie. Only continue if current path matches a trie prefix. Prune entire branches that don\'t match.' },
          { dimension: 'Optimization', criteria: 'Remove found words from trie (prune leaves). Mark cells visited during DFS (restore after backtracking).' },
          { dimension: 'Complexity', criteria: 'Time: O(m*n * 4^L) worst case but trie pruning makes it much faster in practice. Space: O(total chars in all words) for trie.' },
          { dimension: 'Walk-through', criteria: 'Traces example showing how trie prevents exploring paths that can\'t form any remaining word.' },
        ],
        referenceSolution: `**Approach:**
1. Build a trie from all words in the dictionary
2. For each cell in the grid, start DFS using the trie to guide exploration
3. At each cell, check if trie has a child matching the current character
4. If yes, continue DFS in 4 directions. If the current trie node marks a word end, add it to results.
5. Prune: after finding a word, remove it from trie to avoid duplicates and reduce future search space.

**Algorithm:**
\`\`\`
function findWords(board, words):
    trie = buildTrie(words)  // store full word at end nodes
    results = []
    for each cell (r, c) in board:
        dfs(board, r, c, trie.root, results)
    return results

function dfs(board, r, c, node, results):
    if out of bounds or visited or board[r][c] not in node.children: return
    char = board[r][c]
    nextNode = node.children[char]
    if nextNode.word:
        results.add(nextNode.word)
        nextNode.word = null  // avoid duplicates
    board[r][c] = '#'  // mark visited
    dfs in 4 directions with nextNode
    board[r][c] = char  // restore
    // Optimization: if nextNode has no children, remove it from node.children
\`\`\`

**Example: board = [["o","a","a"],["e","t","a"]], words = ["oath","eat","oat"]**
- Trie: o→a→t (word:"oat"), o→a→t→h (word:"oath"), e→a→t (word:"eat")
- DFS from (0,0)='o': trie has 'o' child → continue
  - (1,0)='e': trie node for 'o' has no 'e' child → prune
  - (0,1)='a': trie has 'a' under 'o' → continue
    - (1,1)='t': trie has 't' under 'oa' → found "oat"! Continue for 'h'...
    - (0,2)='a': no 'a' under 'oa' in trie → prune

**Complexity:**
- Time: O(m*n * 4^maxWordLength) worst case. Trie pruning is key: once all words sharing a prefix are found, that entire subtree is removed.
- Space: O(sum of word lengths) for trie + O(maxWordLength) for recursion stack`,
        keyPoints: [
          'Trie enables searching for ALL words simultaneously — single DFS pass checks all word prefixes',
          'Without trie: O(W * m*n * 4^L). With trie: single pass prunes aggressively',
          'Store the complete word at end nodes so you don\'t need to reconstruct it from the path',
          'Prune trie leaves after finding words — reduces future search space',
          'Mark cells visited during DFS (modify in-place), restore on backtrack',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Implement Trie (Prefix Tree)', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', type: 'leetcode' },
    { title: 'Word Search II', url: 'https://leetcode.com/problems/word-search-ii/', type: 'leetcode' },
    { title: 'Search Suggestions System', url: 'https://leetcode.com/problems/search-suggestions-system/', type: 'leetcode' },
    { title: 'Design Add and Search Words', url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', type: 'leetcode' },
    { title: 'Trie Data Structure - Algorithms Visualized', url: 'https://www.cs.usfca.edu/~galles/visualization/Trie.html', type: 'article' },
  ],
}
