import type { Node, Edge } from '@xyflow/react';
import type { AlgorithmType, GraphNodeData, GraphEdgeData } from '../types/graph';

export interface PresetGraph {
  id: string;
  name: string;
  category: string;
  description: string;
  compatibleAlgorithms: AlgorithmType[];
  isDirected: boolean;
  sourceId: string;
  targetId: string;
  nodes: Node<GraphNodeData>[];
  edges: Edge<GraphEdgeData>[];
}

export const PRESET_GRAPHS: PresetGraph[] = [
  {
    id: 'bfs-minimum-hop',
    name: 'BFS Minimum-Hop Example',
    category: 'Unweighted Shortest Path',
    description:
      'Demonstrates how BFS explores layer by layer using a FIFO queue to guarantee the minimum-hop path.',
    compatibleAlgorithms: ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'],
    isDirected: false,
    sourceId: 'node-A',
    targetId: 'node-E',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 80, y: 190 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 250, y: 80 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 250, y: 300 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 450, y: 80 }, data: { label: 'D', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-E', type: 'custom', position: { x: 620, y: 190 }, data: { label: 'E', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-AC', source: 'node-A', target: 'node-C', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-BD', source: 'node-B', target: 'node-D', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-DE', source: 'node-D', target: 'node-E', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-CE', source: 'node-C', target: 'node-E', type: 'custom', data: { weight: 1, state: 'default' } },
    ],
  },
  {
    id: 'dfs-backtracking',
    name: 'DFS Traversal & Backtracking',
    category: 'Depth-First Search',
    description:
      'Illustrates stack-based depth-first exploration hitting a dead end and backtracking before reaching the target.',
    compatibleAlgorithms: ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'],
    isDirected: true,
    sourceId: 'node-A',
    targetId: 'node-F',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 80, y: 200 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 260, y: 90 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 260, y: 310 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 460, y: 50 }, data: { label: 'D', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-E', type: 'custom', position: { x: 460, y: 150 }, data: { label: 'E', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-F', type: 'custom', position: { x: 480, y: 310 }, data: { label: 'F', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-AC', source: 'node-A', target: 'node-C', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-BD', source: 'node-B', target: 'node-D', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-BE', source: 'node-B', target: 'node-E', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-CF', source: 'node-C', target: 'node-F', type: 'custom', data: { weight: 1, state: 'default' } },
    ],
  },
  {
    id: 'bfs-vs-dijkstra-tradeoff',
    name: 'BFS vs Dijkstra Trade-off',
    category: 'Pedagogical Benchmark',
    description:
      'Contrasts BFS choosing a 1-hop edge of cost 18 against Dijkstra choosing a 3-hop path of total cost 7.',
    compatibleAlgorithms: ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'],
    isDirected: false,
    sourceId: 'node-A',
    targetId: 'node-D',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 100, y: 220 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 300, y: 100 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 500, y: 100 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 700, y: 220 }, data: { label: 'D', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AD', source: 'node-A', target: 'node-D', type: 'custom', data: { weight: 18, state: 'default' } },
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 2, state: 'default' } },
      { id: 'e-BC', source: 'node-B', target: 'node-C', type: 'custom', data: { weight: 2, state: 'default' } },
      { id: 'e-CD', source: 'node-C', target: 'node-D', type: 'custom', data: { weight: 3, state: 'default' } },
    ],
  },
  {
    id: 'textbook-dijkstra',
    name: 'Textbook Dijkstra Weighted Graph',
    category: 'Weighted Shortest Path',
    description:
      'Classic 6-vertex non-negative weighted network demonstrating greedy min-heap extraction and edge relaxation.',
    compatibleAlgorithms: ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'],
    isDirected: false,
    sourceId: 'node-A',
    targetId: 'node-F',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 80, y: 200 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 260, y: 90 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 260, y: 310 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 480, y: 90 }, data: { label: 'D', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-E', type: 'custom', position: { x: 480, y: 310 }, data: { label: 'E', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-F', type: 'custom', position: { x: 680, y: 200 }, data: { label: 'F', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 4, state: 'default' } },
      { id: 'e-AC', source: 'node-A', target: 'node-C', type: 'custom', data: { weight: 2, state: 'default' } },
      { id: 'e-BC', source: 'node-B', target: 'node-C', type: 'custom', data: { weight: 1, state: 'default' } },
      { id: 'e-BD', source: 'node-B', target: 'node-D', type: 'custom', data: { weight: 5, state: 'default' } },
      { id: 'e-CD', source: 'node-C', target: 'node-D', type: 'custom', data: { weight: 8, state: 'default' } },
      { id: 'e-CE', source: 'node-C', target: 'node-E', type: 'custom', data: { weight: 10, state: 'default' } },
      { id: 'e-DE', source: 'node-D', target: 'node-E', type: 'custom', data: { weight: 2, state: 'default' } },
      { id: 'e-DF', source: 'node-D', target: 'node-F', type: 'custom', data: { weight: 6, state: 'default' } },
      { id: 'e-EF', source: 'node-E', target: 'node-F', type: 'custom', data: { weight: 3, state: 'default' } },
    ],
  },
  {
    id: 'disconnected-graph',
    name: 'Disconnected Graph',
    category: 'Edge Case & Reachability',
    description:
      'Verifies unreachable-destination handling across all four algorithms when source and target lie in separate components.',
    compatibleAlgorithms: ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'],
    isDirected: false,
    sourceId: 'node-A',
    targetId: 'node-D',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 100, y: 150 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 260, y: 260 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 500, y: 150 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 660, y: 260 }, data: { label: 'D', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 3, state: 'default' } },
      { id: 'e-CD', source: 'node-C', target: 'node-D', type: 'custom', data: { weight: 4, state: 'default' } },
    ],
  },
  {
    id: 'floyd-warshall-directed',
    name: 'Floyd–Warshall Directed Matrix',
    category: 'All-Pairs Shortest Path',
    description:
      'Directed weighted graph with a negative edge weight demonstrating all-pairs matrix relaxation where Dijkstra is inapplicable.',
    compatibleAlgorithms: ['floyd-warshall', 'bfs', 'dfs'],
    isDirected: true,
    sourceId: 'node-A',
    targetId: 'node-D',
    nodes: [
      { id: 'node-A', type: 'custom', position: { x: 100, y: 200 }, data: { label: 'A', isSource: true, isTarget: false, state: 'default' } },
      { id: 'node-B', type: 'custom', position: { x: 300, y: 90 }, data: { label: 'B', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-C', type: 'custom', position: { x: 300, y: 310 }, data: { label: 'C', isSource: false, isTarget: false, state: 'default' } },
      { id: 'node-D', type: 'custom', position: { x: 520, y: 200 }, data: { label: 'D', isSource: false, isTarget: true, state: 'default' } },
    ],
    edges: [
      { id: 'e-AB', source: 'node-A', target: 'node-B', type: 'custom', data: { weight: 4, state: 'default' } },
      { id: 'e-AC', source: 'node-A', target: 'node-C', type: 'custom', data: { weight: 5, state: 'default' } },
      { id: 'e-BC', source: 'node-B', target: 'node-C', type: 'custom', data: { weight: -2, state: 'default' } },
      { id: 'e-CD', source: 'node-C', target: 'node-D', type: 'custom', data: { weight: 3, state: 'default' } },
      { id: 'e-BD', source: 'node-B', target: 'node-D', type: 'custom', data: { weight: 6, state: 'default' } },
    ],
  },
];
