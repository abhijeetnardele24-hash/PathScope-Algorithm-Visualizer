import { describe, it, expect } from 'vitest';
import type { Node, Edge } from '@xyflow/react';
import type { GraphNodeData, GraphEdgeData } from '../types/graph';
import { executeAlgorithmWasm } from '../wasm/algorithmEngine';

describe('C++ WebAssembly Floyd–Warshall Engine', () => {
  it('should compute all-pairs distance matrix and reconstruct selected path', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: false } },
      { id: 'D', position: { x: 300, y: 0 }, data: { label: 'D', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 3 } },
      { id: 'e-BC', source: 'B', target: 'C', data: { weight: 2 } },
      { id: 'e-CD', source: 'C', target: 'D', data: { weight: 1 } },
      { id: 'e-AD', source: 'A', target: 'D', data: { weight: 10 } },
    ];

    const snapshots = await executeAlgorithmWasm('floyd-warshall', nodes, edges, 'A', 'D', true);
    expect(snapshots.length).toBeGreaterThan(0);

    const updateSnap = snapshots.find((s) => s.operation === 'matrix-update');
    expect(updateSnap).toBeDefined();
    expect(updateSnap?.distanceUpdated).toBe(true);

    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('found');
    expect(finalSnap.dataStructure.type).toBe('matrix');
    expect(finalSnap.totalCost).toBe(6);
    expect(finalSnap.hopCount).toBe(3);
    expect(finalSnap.pathNodes).toEqual(['A', 'B', 'C', 'D']);
    expect(finalSnap.matrixNodeIds).toEqual(['A', 'B', 'C', 'D']);
    expect(finalSnap.distanceMatrix?.[0][3]).toBe(6);
  });

  it('should support negative edge weights without negative cycles', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 4 } },
      { id: 'e-BC', source: 'B', target: 'C', data: { weight: -2 } },
      { id: 'e-AC', source: 'A', target: 'C', data: { weight: 5 } },
    ];

    const snapshots = await executeAlgorithmWasm('floyd-warshall', nodes, edges, 'A', 'C', true);
    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('found');
    expect(finalSnap.negativeCycleDetected).toBe(false);
    expect(finalSnap.totalCost).toBe(2);
    expect(finalSnap.pathNodes).toEqual(['A', 'B', 'C']);
  });

  it('should detect negative-weight cycles', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 1 } },
      { id: 'e-BC', source: 'B', target: 'C', data: { weight: -3 } },
      { id: 'e-CA', source: 'C', target: 'A', data: { weight: 1 } },
    ];

    const snapshots = await executeAlgorithmWasm('floyd-warshall', nodes, edges, 'A', 'C', true);
    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('negative-cycle');
    expect(finalSnap.operation).toBe('negative-cycle');
    expect(finalSnap.negativeCycleDetected).toBe(true);
  });

  it('should report unreachable destination pairs with null in matrix', async () => {
    const nodes: Node<GraphNodeData>[] = [
      { id: 'A', position: { x: 0, y: 0 }, data: { label: 'A', isSource: true, isTarget: false } },
      { id: 'B', position: { x: 100, y: 0 }, data: { label: 'B', isSource: false, isTarget: false } },
      { id: 'C', position: { x: 200, y: 0 }, data: { label: 'C', isSource: false, isTarget: true } },
    ];
    const edges: Edge<GraphEdgeData>[] = [
      { id: 'e-AB', source: 'A', target: 'B', data: { weight: 2 } },
    ];

    const snapshots = await executeAlgorithmWasm('floyd-warshall', nodes, edges, 'A', 'C', true);
    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.status).toBe('unreachable');
    expect(finalSnap.pathNodes).toEqual([]);
    expect(finalSnap.distanceMatrix?.[0][2]).toBeNull();
  });
});
