import { describe, it, expect } from 'vitest';
import type { Node, Edge } from '@xyflow/react';
import type { GraphNodeData, GraphEdgeData } from '../types/graph';
import { executeAlgorithmWasm } from '../wasm/algorithmEngine';

describe('C++ WebAssembly DFS Engine', () => {
  it('should explore depth-first with explicit stack and backtrack when hitting dead ends', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 100, y: 100 }, data: { label: 'C', isSource: false, isTarget: false } },
      { id: 'D', position: { x: 200, y: 0 }, data: { label: 'D', isSource: false, isTarget: false } },
      { id: 'E', position: { x: 200, y: 100 }, data: { label: 'E', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 1 } },
      { id: 'e-AC', source: 'A', target: 'C', data: { weight: 1 } },
      { id: 'e-BD', source: 'B', target: 'D', data: { weight: 1 } },
      { id: 'e-CE', source: 'C', target: 'E', data: { weight: 1 } },
    ];

    const snapshots = await executeAlgorithmWasm('dfs', nodes, edges, 'A', 'E', true);
    expect(snapshots.length).toBeGreaterThan(0);

    const backtrackSnap = snapshots.find((s) => s.operation === 'backtrack');
    expect(backtrackSnap).toBeDefined();

    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('found');
    expect(finalSnap.dataStructure.type).toBe('stack');
    expect(finalSnap.pathNodes).toEqual(['A', 'C', 'E']);
    expect(finalSnap.traversalOrder).toEqual(['A', 'B', 'D', 'C', 'E']);
  });

  it('should handle disconnected graphs cleanly', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 1 } },
    ];

    const snapshots = await executeAlgorithmWasm('dfs', nodes, edges, 'A', 'C', false);
    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('unreachable');
    expect(finalSnap.pathNodes).toEqual([]);
  });

  it('should handle cycles safely and respect directed mode', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 1 } },
      { id: 'e-BC', source: 'B', target: 'C', data: { weight: 1 } },
      { id: 'e-CA', source: 'C', target: 'A', data: { weight: 1 } },
    ];

    const forward = await executeAlgorithmWasm('dfs', nodes, edges, 'A', 'C', true);
    expect(forward[forward.length - 1].status).toBe('found');

    const reverse = await executeAlgorithmWasm('dfs', nodes, edges, 'C', 'B', true);
    // In directed cycle C -> A -> B, C can reach B
    expect(reverse[reverse.length - 1].status).toBe('found');
    expect(reverse[reverse.length - 1].pathNodes).toEqual(['C', 'A', 'B']);
  });
});
