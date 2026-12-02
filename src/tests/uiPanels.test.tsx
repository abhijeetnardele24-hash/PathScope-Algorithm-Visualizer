// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AlgorithmSelector } from '../components/Sidebar/AlgorithmSelector';
import { GraphTools } from '../components/Sidebar/GraphTools';
import { DataStructureViewer } from '../components/InfoPanel/DataStructureViewer';
import { ComparisonPage } from '../pages/ComparisonPage';
import { TopNav } from '../components/Navigation/TopNav';
import { ResultSummary } from '../components/InfoPanel/ResultSummary';
import { ALGORITHMS_METADATA } from '../data/algorithmsInfo';
import { PRESET_GRAPHS } from '../data/presetGraphs';
import type { StepSnapshot } from '../types/graph';

describe('4-Algorithm UI Panels, Directed Mode & Comparison Compatibility', () => {
  afterEach(() => {
    cleanup();
  });

  it('allows switching between all four algorithms (BFS, DFS, Dijkstra, Floyd-Warshall)', () => {
    const onSelectAlgorithm = vi.fn();
    render(
      <AlgorithmSelector
        selectedAlgorithm="bfs"
        onSelectAlgorithm={onSelectAlgorithm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Depth-First Search/i }));
    expect(onSelectAlgorithm).toHaveBeenCalledWith('dfs');

    fireEvent.click(screen.getByRole('button', { name: /Floyd–Warshall/i }));
    expect(onSelectAlgorithm).toHaveBeenCalledWith('floyd-warshall');
  });

  it('toggles between Undirected and Directed graph modes', () => {
    const setIsDirected = vi.fn();
    const onReset = vi.fn();
    render(
      <GraphTools
        nodes={[]}
        edges={[]}
        setNodes={vi.fn()}
        setEdges={vi.fn()}
        sourceId=""
        targetId=""
        setSourceId={vi.fn()}
        setTargetId={vi.fn()}
        isDirected={false}
        setIsDirected={setIsDirected}
        onResetVisualization={onReset}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Directed$/i }));
    expect(setIsDirected).toHaveBeenCalledWith(true);
    expect(onReset).toHaveBeenCalled();
  });

  it('renders Floyd–Warshall V x V distance matrix and active k/i/j indices', () => {
    const fwSnapshot: StepSnapshot = {
      stepNumber: 3,
      codeLine: 8,
      operation: 'matrix-update',
      explanation: 'Update dist[A][C] via B.',
      currentNode: 'node-B',
      activeVertex: 'node-A',
      inspectedEdgeId: null,
      currentEdge: { source: 'node-A', target: 'node-C' },
      visitedNodes: [],
      visitedEdges: [],
      frontierNodes: [],
      pathNodes: [],
      pathEdges: [],
      distances: { 'node-A': 0, 'node-B': 4, 'node-C': 2 },
      predecessors: {},
      traversalOrder: [],
      previousDistance: 5,
      candidateDistance: 2,
      updatedDistance: 2,
      distanceUpdated: true,
      dataStructure: { type: 'matrix', items: [] },
      status: 'running',
      matrixNodeIds: ['node-A', 'node-B', 'node-C'],
      distanceMatrix: [
        [0, 4, 2],
        [null, 0, -2],
        [null, null, 0],
      ],
      nextMatrix: [
        ['node-A', 'node-B', 'node-B'],
        [null, 'node-B', 'node-C'],
        [null, null, 'node-C'],
      ],
      floydK: 'node-B',
      floydI: 'node-A',
      floydJ: 'node-C',
      negativeCycleDetected: false,
    };

    render(<DataStructureViewer snapshot={fwSnapshot} />);

    expect(screen.getByText('All-Pairs Distance Matrix (V × V)')).toBeDefined();
    expect(screen.getByLabelText('Floyd-Warshall distance matrix')).toBeDefined();
    expect(screen.getByText('-2')).toBeDefined();
    expect(screen.getByText('Next-Hop Matrix (Path Reconstruction)')).toBeDefined();
  });

  it('renders DFS explicit LIFO stack items with depth badges', () => {
    const dfsSnapshot: StepSnapshot = {
      stepNumber: 2,
      codeLine: 12,
      operation: 'push',
      explanation: 'Push B onto stack.',
      currentNode: 'node-B',
      activeVertex: 'node-B',
      inspectedEdgeId: 'e-AB',
      currentEdge: { source: 'node-A', target: 'node-B' },
      visitedNodes: ['node-A', 'node-B'],
      visitedEdges: ['e-AB'],
      frontierNodes: ['node-A', 'node-B'],
      pathNodes: [],
      pathEdges: [],
      distances: { 'node-A': 0, 'node-B': 1 },
      predecessors: { 'node-A': null, 'node-B': 'node-A' },
      traversalOrder: ['node-A', 'node-B'],
      dataStructure: {
        type: 'stack',
        items: [
          { id: 'node-B', label: 'B', priority: 1, extra: 'Top · Depth 1' },
          { id: 'node-A', label: 'A', priority: 0, extra: 'Depth 0' },
        ],
      },
      status: 'running',
    };

    render(<DataStructureViewer snapshot={dfsSnapshot} />);

    expect(screen.getByText('Explicit LIFO Stack')).toBeDefined();
    expect(screen.getByText('Depth 1')).toBeDefined();
    expect(screen.getByText('Discovery order')).toBeDefined();
  });

  it('supports all three comparison modes on ComparisonPage', () => {
    render(
      <MemoryRouter>
        <ComparisonPage theme="light" />
      </MemoryRouter>
    );

    const modeSelect = screen.getByLabelText('Comparison pair') as HTMLSelectElement;
    expect(modeSelect.value).toBe('bfs-vs-dijkstra');

    fireEvent.change(modeSelect, { target: { value: 'bfs-vs-dfs' } });
    expect(screen.getByText(/BFS explores level-by-level/i)).toBeDefined();

    fireEvent.change(modeSelect, { target: { value: 'dijkstra-vs-floyd-warshall' } });
    expect(screen.getByText(/Dijkstra solves single-source/i)).toBeDefined();
  });

  it('renders responsive TopNav with mobile menu toggle', () => {
    const toggleTheme = vi.fn();
    render(
      <MemoryRouter initialEntries={['/']}>
        <TopNav theme="dark" toggleTheme={toggleTheme} />
      </MemoryRouter>
    );

    const menuBtn = screen.getByRole('button', { name: /Open Menu/i });
    fireEvent.click(menuBtn);
    expect(menuBtn.getAttribute('aria-expanded')).toBe('true');
  });

  it('exposes exactly four algorithms and six presets', () => {
    expect(Object.keys(ALGORITHMS_METADATA).sort()).toEqual([
      'bfs',
      'dfs',
      'dijkstra',
      'floyd-warshall',
    ]);
    expect(PRESET_GRAPHS.length).toBe(6);
  });

  it('renders negative-cycle error state in ResultSummary', () => {
    const negCycleSnap: StepSnapshot = {
      stepNumber: 5,
      codeLine: 10,
      operation: 'negative-cycle',
      explanation: 'Negative-weight cycle detected on vertex A.',
      currentNode: 'node-A',
      activeVertex: 'node-A',
      inspectedEdgeId: null,
      currentEdge: null,
      visitedNodes: [],
      visitedEdges: [],
      frontierNodes: [],
      pathNodes: [],
      pathEdges: [],
      distances: {},
      predecessors: {},
      traversalOrder: [],
      dataStructure: { type: 'matrix', items: [] },
      status: 'negative-cycle',
      negativeCycleDetected: true,
    };

    render(<ResultSummary snapshot={negCycleSnap} algorithm="floyd-warshall" />);
    expect(screen.getByText('Negative-Weight Cycle Detected')).toBeDefined();
  });
});
