import type { AlgorithmMetadata, AlgorithmType } from '../types/graph';

export const ALGORITHMS_METADATA: Record<AlgorithmType, AlgorithmMetadata> = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    shortDescription:
      'Explores the graph layer by layer using a FIFO Queue. Guarantees the shortest path in terms of minimum number of edges (hops) on unweighted/unit-cost graphs.',
    category: 'Graph Traversal / Unweighted Shortest Path',
    guarantee: 'Guarantees minimum hops (edge count). Numeric weights are ignored.',
    warning:
      'Note: BFS treats each edge as exactly 1 hop, ignoring numeric edge weights. In weighted graphs, the BFS path may have fewer hops but a higher total numeric cost than Dijkstra.',
    timeComplexity: {
      worst: 'O(V + E)',
      average: 'O(V + E)',
      best: 'O(1) (Target is Source)',
    },
    spaceComplexity: 'O(V) auxiliary space',
    dataStructureName: 'FIFO Queue',
    pseudocode: [
      { line: 1, text: 'function BFS(graph, source, target):', indent: 0 },
      { line: 2, text: 'let queue = new Queue()', indent: 1 },
      { line: 3, text: 'let visited = new Set([source])', indent: 1 },
      { line: 4, text: 'queue.enqueue(source)', indent: 1 },
      { line: 5, text: 'while queue is not empty:', indent: 1 },
      { line: 6, text: 'current = queue.dequeue()', indent: 2 },
      { line: 7, text: 'if current == target: return reconstructPath(target)', indent: 2 },
      { line: 8, text: 'for neighbor in graph.neighbors(current):', indent: 2 },
      { line: 9, text: 'if neighbor not in visited:', indent: 3 },
      { line: 10, text: 'visited.add(neighbor)', indent: 4 },
      { line: 11, text: 'parent[neighbor] = current', indent: 4 },
      { line: 12, text: 'queue.enqueue(neighbor)', indent: 4 },
      { line: 13, text: 'return "Target Unreachable"', indent: 1 },
    ],
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    shortDescription:
      'Explores as far as possible along each branch before backtracking using an explicit LIFO Stack. Useful for reachability, cycle detection, and traversal order analysis.',
    category: 'Graph Traversal / Backtracking',
    guarantee: 'Guarantees finding a path if one exists, but does not guarantee minimum hops or minimum weight.',
    warning:
      'Note: DFS explores depth-first and may return a longer or higher-cost path than BFS or Dijkstra.',
    timeComplexity: {
      worst: 'O(V + E)',
      average: 'O(V + E)',
      best: 'O(1) (Target is Source)',
    },
    spaceComplexity: 'O(V) auxiliary space',
    dataStructureName: 'Explicit LIFO Stack',
    pseudocode: [
      { line: 1, text: 'function DFS(graph, source, target):', indent: 0 },
      { line: 2, text: 'let stack = new Stack()', indent: 1 },
      { line: 3, text: 'let visited = new Set([source])', indent: 1 },
      { line: 4, text: 'stack.push(source)', indent: 1 },
      { line: 5, text: 'while stack is not empty:', indent: 1 },
      { line: 6, text: 'current = stack.peek()', indent: 2 },
      { line: 7, text: 'if current == target: return reconstructPath(target)', indent: 2 },
      { line: 8, text: 'for neighbor in graph.neighbors(current):', indent: 2 },
      { line: 9, text: 'if neighbor not in visited:', indent: 3 },
      { line: 10, text: 'visited.add(neighbor)', indent: 4 },
      { line: 11, text: 'parent[neighbor] = current', indent: 4 },
      { line: 12, text: 'stack.push(neighbor)', indent: 4 },
      { line: 13, text: 'if all neighbors explored: stack.pop() // backtrack', indent: 2 },
      { line: 14, text: 'return "Target Unreachable"', indent: 1 },
    ],
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path Algorithm",
    shortDescription:
      'Greedy shortest path algorithm for graphs with non-negative edge weights. Always expands the vertex with the lowest tentative distance using a Min-Heap Priority Queue.',
    category: 'Single-Source Shortest Path (Non-Negative Weights)',
    guarantee: 'Guarantees optimal (minimum total weight) shortest path for non-negative weights (w ≥ 0).',
    warning:
      'Requires non-negative edge weights (w ≥ 0). Negative weights are detected and rejected by the C++ engine before execution.',
    timeComplexity: {
      worst: 'O((V + E) log V)',
      average: 'O((V + E) log V)',
      best: 'O(log V) (Target is Source)',
    },
    spaceComplexity: 'O(V + E) practical storage',
    dataStructureName: 'Binary Min-Heap Priority Queue',
    pseudocode: [
      { line: 1, text: 'function Dijkstra(graph, source, target):', indent: 0 },
      { line: 2, text: 'dist = { v: ∞ for v in graph.vertices }; dist[source] = 0', indent: 1 },
      { line: 3, text: 'pq = new MinPriorityQueue(); pq.push(source, 0)', indent: 1 },
      { line: 4, text: 'while pq is not empty:', indent: 1 },
      { line: 5, text: '(current, currentDist) = pq.pop()', indent: 2 },
      { line: 6, text: 'if current == target: return reconstructPath(target)', indent: 2 },
      { line: 7, text: 'if currentDist > dist[current]: continue (stale entry)', indent: 2 },
      { line: 8, text: 'for (neighbor, weight) in graph.neighbors(current):', indent: 2 },
      { line: 9, text: 'newDist = dist[current] + weight', indent: 3 },
      { line: 10, text: 'if newDist < dist[neighbor]:', indent: 3 },
      { line: 11, text: 'dist[neighbor] = newDist; parent[neighbor] = current', indent: 4 },
      { line: 12, text: 'pq.push(neighbor, newDist)', indent: 4 },
      { line: 13, text: 'return "Target Unreachable"', indent: 1 },
    ],
  },
  'floyd-warshall': {
    id: 'floyd-warshall',
    name: 'Floyd–Warshall All-Pairs Shortest Path',
    shortDescription:
      'Dynamic programming algorithm that computes shortest paths between all pairs of vertices simultaneously by testing every intermediate vertex k. Supports negative edge weights and detects negative cycles.',
    category: 'All-Pairs Shortest Path (Dynamic Programming)',
    guarantee:
      'Guarantees optimal all-pairs shortest paths when no negative-weight cycle exists.',
    warning:
      'Time complexity is O(V³). Negative edge weights are supported, and negative-weight cycles are detected via negative diagonal entries (dist[v][v] < 0).',
    timeComplexity: {
      worst: 'O(V³)',
      average: 'O(V³)',
      best: 'O(V³)',
    },
    spaceComplexity: 'O(V²) distance & next-hop matrices',
    dataStructureName: 'V × V Distance & Next-Hop Matrix',
    pseudocode: [
      { line: 1, text: 'function FloydWarshall(graph):', indent: 0 },
      { line: 2, text: 'init dist[u][v] = weight(u,v), dist[v][v] = 0, else ∞', indent: 1 },
      { line: 3, text: 'for k in vertices:', indent: 1 },
      { line: 4, text: 'for i in vertices:', indent: 2 },
      { line: 5, text: 'for j in vertices:', indent: 3 },
      { line: 6, text: 'candidate = dist[i][k] + dist[k][j]', indent: 4 },
      { line: 7, text: 'if candidate < dist[i][j]:', indent: 4 },
      { line: 8, text: 'dist[i][j] = candidate; next[i][j] = next[i][k]', indent: 5 },
      { line: 9, text: 'for v in vertices:', indent: 1 },
      { line: 10, text: 'if dist[v][v] < 0: return "Negative Cycle Detected"', indent: 2 },
      { line: 11, text: 'return dist, reconstructPath(source, target)', indent: 1 },
      { line: 12, text: 'if dist[source][target] == ∞: return "Target Unreachable"', indent: 1 },
    ],
  },
};

