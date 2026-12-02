import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Node, Edge } from '@xyflow/react';
import { Loader2, Award, ArrowRight } from 'lucide-react';
import type { AlgorithmType, GraphNodeData, GraphEdgeData, StepSnapshot } from '../types/graph';
import { PRESET_GRAPHS } from '../data/presetGraphs';
import { ALGORITHMS_METADATA } from '../data/algorithmsInfo';
import { executeAlgorithmWasm } from '../wasm/algorithmEngine';
import { SelectField } from '../components/UI/SelectField';

interface ComparisonPageProps {
  theme: 'dark' | 'light';
}

type ComparisonMode = 'bfs-vs-dfs' | 'bfs-vs-dijkstra' | 'dijkstra-vs-floyd-warshall';

interface ModeConfig {
  id: ComparisonMode;
  label: string;
  algoA: AlgorithmType;
  algoB: AlgorithmType;
  insightTitle: string;
  insightBody: string;
}

const COMPARISON_MODES: Record<ComparisonMode, ModeConfig> = {
  'bfs-vs-dfs': {
    id: 'bfs-vs-dfs',
    label: 'BFS vs DFS (Traversal)',
    algoA: 'bfs',
    algoB: 'dfs',
    insightTitle: 'BFS explores level-by-level. DFS explores depth-first with backtracking.',
    insightBody:
      'BFS guarantees the minimum-hop path using a FIFO queue. DFS dives along each branch using a LIFO stack and may discover a longer path depending on neighbor order.',
  },
  'bfs-vs-dijkstra': {
    id: 'bfs-vs-dijkstra',
    label: 'BFS vs Dijkstra (Hops vs Cost)',
    algoA: 'bfs',
    algoB: 'dijkstra',
    insightTitle: 'BFS minimizes the number of edges. Dijkstra minimizes total weight.',
    insightBody:
      'When edges have uniform weights, BFS is optimal and faster. When weights vary, Dijkstra finds lower-cost paths that may traverse more hops.',
  },
  'dijkstra-vs-floyd-warshall': {
    id: 'dijkstra-vs-floyd-warshall',
    label: 'Dijkstra vs Floyd–Warshall',
    algoA: 'dijkstra',
    algoB: 'floyd-warshall',
    insightTitle: 'Dijkstra solves single-source (w ≥ 0). Floyd–Warshall solves all-pairs.',
    insightBody:
      'On compatible non-negative graphs, both find the exact same optimal path cost for the selected pair. Floyd–Warshall also computes all other pairs in O(V³) and handles negative weights.',
  },
};

const formatHops = (count: number | null) =>
  count === null ? '—' : `${count} ${count === 1 ? 'hop' : 'hops'}`;

interface BenchmarkResult {
  id: AlgorithmType;
  name: string;
  pathFound: boolean;
  status: string;
  pathNodes: string[];
  totalCost: number | null;
  hopCount: number | null;
  visitedCount: number;
  stepsCount: number;
  timeComplexity: string;
  spaceComplexity: string;
}

function summarizeSnapshots(
  algo: AlgorithmType,
  snaps: StepSnapshot[]
): BenchmarkResult {
  const meta = ALGORITHMS_METADATA[algo];
  const last = snaps[snaps.length - 1];
  const pathFound = last?.status === 'found';

  let visitedCount = 0;
  if (last) {
    if (algo === 'floyd-warshall') {
      visitedCount = last.matrixNodeIds?.length ?? 0;
    } else {
      visitedCount = new Set(snaps.flatMap((s) => s.visitedNodes)).size;
    }
  }

  return {
    id: algo,
    name: meta.name,
    pathFound,
    status: last?.status ?? 'ready',
    pathNodes: pathFound ? last.pathNodes : [],
    totalCost: pathFound ? (last.totalCost ?? null) : null,
    hopCount: pathFound
      ? (last.hopCount ?? (last.pathNodes.length > 0 ? last.pathNodes.length - 1 : null))
      : null,
    visitedCount,
    stepsCount: snaps.length,
    timeComplexity: meta.timeComplexity.worst,
    spaceComplexity: meta.spaceComplexity,
  };
}

export const ComparisonPage: React.FC<ComparisonPageProps> = () => {
  const [mode, setMode] = useState<ComparisonMode>('bfs-vs-dijkstra');
  const modeConfig = COMPARISON_MODES[mode];

  const compatiblePresets = useMemo(
    () =>
      PRESET_GRAPHS.filter(
        (p) =>
          p.compatibleAlgorithms.includes(modeConfig.algoA) &&
          p.compatibleAlgorithms.includes(modeConfig.algoB)
      ),
    [modeConfig.algoA, modeConfig.algoB]
  );

  const [selectedPresetId, setSelectedPresetId] = useState<string>('bfs-vs-dijkstra-tradeoff');
  const currentPreset = useMemo(
    () =>
      compatiblePresets.find((p) => p.id === selectedPresetId) ||
      compatiblePresets[0] ||
      PRESET_GRAPHS[0],
    [compatiblePresets, selectedPresetId]
  );

  const [sourceId, setSourceId] = useState<string>(currentPreset.sourceId);
  const [targetId, setTargetId] = useState<string>(currentPreset.targetId);

  const handleModeChange = (nextMode: ComparisonMode) => {
    setMode(nextMode);
    const nextCfg = COMPARISON_MODES[nextMode];
    const nextCompat = PRESET_GRAPHS.filter(
      (p) =>
        p.compatibleAlgorithms.includes(nextCfg.algoA) &&
        p.compatibleAlgorithms.includes(nextCfg.algoB)
    );
    const stillValid = nextCompat.find((p) => p.id === selectedPresetId);
    if (!stillValid && nextCompat.length > 0) {
      setSelectedPresetId(nextCompat[0].id);
      setSourceId(nextCompat[0].sourceId);
      setTargetId(nextCompat[0].targetId);
    }
  };

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = compatiblePresets.find((item) => item.id === presetId);
    if (p) {
      setSourceId(p.sourceId);
      setTargetId(p.targetId);
    }
  };

  const [snapshotsA, setSnapshotsA] = useState<StepSnapshot[]>([]);
  const [snapshotsB, setSnapshotsB] = useState<StepSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    let isCancelled = false;
    const runBenchmarks = async () => {
      setIsLoading(true);
      try {
        const nodes: Node<GraphNodeData>[] = currentPreset.nodes;
        const edges: Edge<GraphEdgeData>[] = currentPreset.edges;
        const directed = currentPreset.isDirected;

        const [resA, resB] = await Promise.all([
          executeAlgorithmWasm(modeConfig.algoA, nodes, edges, sourceId, targetId, directed),
          executeAlgorithmWasm(modeConfig.algoB, nodes, edges, sourceId, targetId, directed),
        ]);

        if (!isCancelled) {
          setSnapshotsA(resA);
          setSnapshotsB(resB);
        }
      } catch (err) {
        console.error('Error executing comparison benchmarks via C++ WASM:', err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    runBenchmarks();

    return () => {
      isCancelled = true;
    };
  }, [currentPreset, sourceId, targetId, modeConfig.algoA, modeConfig.algoB]);

  const nodeMap = useMemo(() => {
    return new Map(
      currentPreset.nodes.map((n) => [n.id, (n.data.label || n.id).replace(/^node-/, '')])
    );
  }, [currentPreset.nodes]);

  const cleanNodeLabel = (id: string) => nodeMap.get(id) || id.replace(/^node-/, '');

  const resultA = useMemo(
    () => summarizeSnapshots(modeConfig.algoA, snapshotsA),
    [modeConfig.algoA, snapshotsA]
  );
  const resultB = useMemo(
    () => summarizeSnapshots(modeConfig.algoB, snapshotsB),
    [modeConfig.algoB, snapshotsB]
  );

  const isAFewerHops =
    resultA.hopCount !== null &&
    resultB.hopCount !== null &&
    resultA.hopCount < resultB.hopCount;
  const isBFewerHops =
    resultA.hopCount !== null &&
    resultB.hopCount !== null &&
    resultB.hopCount < resultA.hopCount;

  const isALowerCost =
    resultA.totalCost !== null &&
    resultB.totalCost !== null &&
    resultA.totalCost < resultB.totalCost;
  const isBLowerCost =
    resultA.totalCost !== null &&
    resultB.totalCost !== null &&
    resultB.totalCost < resultA.totalCost;

  const renderPathChips = (res: BenchmarkResult) => {
    if (res.status === 'invalid' || res.status === 'negative-cycle') {
      return <span className="text-xs font-medium text-[var(--danger)]">Incompatible ({res.status})</span>;
    }
    if (res.pathNodes.length === 0) {
      return <span className="text-xs italic text-[var(--text-muted)]">Unreachable / No path</span>;
    }
    return (
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
        {res.pathNodes.map((id, idx) => (
          <React.Fragment key={`${id}-${idx}`}>
            <span
              className="px-2 py-0.5 rounded border font-semibold"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {cleanNodeLabel(id)}
            </span>
            {idx < res.pathNodes.length - 1 && (
              <ArrowRight className="w-3 h-3 text-[var(--text-muted)] shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const modeOptions = Object.values(COMPARISON_MODES).map((m) => ({
    value: m.id,
    label: m.label,
  }));
  const presetOptions = compatiblePresets.map((p) => ({ value: p.id, label: p.name }));
  const nodeOptions = currentPreset.nodes.map((n) => ({
    value: n.id,
    label: `Vertex ${cleanNodeLabel(n.id)}`,
  }));

  return (
    <div
      className="h-full min-h-0 overflow-y-auto overscroll-y-contain px-6 pt-6 pb-10 select-none"
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1
            className="text-2xl sm:text-3xl font-heading font-[750] tracking-[-0.025em] leading-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Algorithm Comparison
          </h1>
          <p
            className="mt-1 text-sm sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Compare compatible algorithms side by side on identical graphs executed in C++17 WebAssembly.
          </p>
        </div>

        {/* Educational Insight Banner */}
        <div
          className="p-5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 border mt-0.5"
              style={{
                backgroundColor: 'var(--primary-subtle)',
                borderColor: 'var(--primary-action)',
                color: 'var(--primary-action)',
              }}
            >
              <Award className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {modeConfig.insightTitle}
              </p>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {modeConfig.insightBody}
              </p>
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--primary-action)] shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Running in C++...</span>
            </div>
          )}
        </div>

        {/* Comparison Mode & Graph Controls */}
        <div
          className="p-5 rounded-xl border space-y-3"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <SelectField
                id="compare-mode"
                label="Comparison pair"
                value={mode}
                onChange={(e) => handleModeChange(e.target.value as ComparisonMode)}
                options={modeOptions}
              />
            </div>

            <div className="lg:col-span-4">
              <SelectField
                id="compare-preset"
                label="Compatible preset"
                value={currentPreset.id}
                onChange={(e) => handlePresetChange(e.target.value)}
                options={presetOptions}
              />
            </div>

            <div className="lg:col-span-2">
              <SelectField
                id="compare-source"
                label="Start vertex"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                options={nodeOptions}
              />
            </div>

            <div className="lg:col-span-2">
              <SelectField
                id="compare-target"
                label="Destination vertex"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                options={nodeOptions}
              />
            </div>
          </div>

          <div
            className="pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-medium" style={{ color: 'var(--text-secondary)' }}>
                {currentPreset.isDirected ? 'Directed' : 'Undirected'} · {currentPreset.nodes.length} vertices
              </span>
              {mode === 'dijkstra-vs-floyd-warshall' && (
                <span>
                  (Negative-weight presets are excluded because Dijkstra requires w ≥ 0.)
                </span>
              )}
            </div>
            <Link
              to={`/visualizer?algo=${modeConfig.algoB}`}
              className="font-medium inline-flex items-center gap-1 hover:underline"
              style={{ color: 'var(--primary-action)' }}
            >
              <span>Open in Visualizer</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Desktop Comparison Table */}
        <div
          className="hidden md:block rounded-xl border overflow-hidden shadow-xs"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div
            className="grid grid-cols-12 border-b text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--background-secondary)',
              borderColor: 'var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            <div className="col-span-3 p-4">Metric</div>
            <div className="col-span-4 p-4 text-[var(--text-primary)]">{resultA.name}</div>
            <div className="col-span-5 p-4 text-[var(--text-primary)]">{resultB.name}</div>
          </div>

          <div className="divide-y text-xs" style={{ borderColor: 'var(--border)' }}>
            {/* Result / Path */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Result / Path</div>
              <div className="col-span-4">{renderPathChips(resultA)}</div>
              <div className="col-span-5">{renderPathChips(resultB)}</div>
            </div>

            {/* Hop count */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Hop count</div>
              <div className="col-span-4 font-mono text-sm">
                <span
                  className={
                    isAFewerHops
                      ? 'inline-block px-2 py-0.5 rounded font-bold bg-[var(--primary-subtle)] text-[var(--primary-action)] border border-[var(--primary-action)]'
                      : 'inline-block font-semibold'
                  }
                >
                  {formatHops(resultA.hopCount)}
                  {isAFewerHops && ' (Fewer hops)'}
                </span>
              </div>
              <div className="col-span-5 font-mono text-sm">
                <span
                  className={
                    isBFewerHops
                      ? 'inline-block px-2 py-0.5 rounded font-bold bg-[var(--primary-subtle)] text-[var(--primary-action)] border border-[var(--primary-action)]'
                      : 'inline-block font-semibold'
                  }
                >
                  {formatHops(resultB.hopCount)}
                  {isBFewerHops && ' (Fewer hops)'}
                </span>
              </div>
            </div>

            {/* Path cost */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Path cost</div>
              <div className="col-span-4 font-mono text-sm">
                <span
                  className={
                    isALowerCost
                      ? 'inline-block px-2 py-0.5 rounded font-bold bg-[var(--primary-subtle)] text-[var(--primary-action)] border border-[var(--primary-action)]'
                      : 'inline-block font-semibold'
                  }
                >
                  {resultA.totalCost !== null ? `${resultA.totalCost}` : '—'}
                  {isALowerCost && ' (Lower cost)'}
                </span>
              </div>
              <div className="col-span-5 font-mono text-sm">
                <span
                  className={
                    isBLowerCost
                      ? 'inline-block px-2 py-0.5 rounded font-bold bg-[var(--primary-subtle)] text-[var(--primary-action)] border border-[var(--primary-action)]'
                      : 'inline-block font-semibold'
                  }
                >
                  {resultB.totalCost !== null ? `${resultB.totalCost}` : '—'}
                  {isBLowerCost && ' (Optimal cost)'}
                </span>
              </div>
            </div>

            {/* Processed states (Observed) */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Observed states</div>
              <div className="col-span-4 font-mono">
                {resultA.stepsCount} snapshots ({resultA.visitedCount} vertices)
              </div>
              <div className="col-span-5 font-mono">
                {resultB.stepsCount} snapshots ({resultB.visitedCount} vertices)
              </div>
            </div>

            {/* Theoretical Time complexity */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Theoretical time</div>
              <div className="col-span-4 font-mono">{resultA.timeComplexity}</div>
              <div className="col-span-5 font-mono">{resultB.timeComplexity}</div>
            </div>

            {/* Theoretical Space complexity */}
            <div className="grid grid-cols-12 p-4 items-center">
              <div className="col-span-3 font-medium text-[var(--text-secondary)]">Theoretical space</div>
              <div className="col-span-4 font-mono">{resultA.spaceComplexity}</div>
              <div className="col-span-5 font-mono">{resultB.spaceComplexity}</div>
            </div>
          </div>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="block md:hidden space-y-4">
          {[resultA, resultB].map((res) => (
            <div
              key={res.id}
              className="p-5 rounded-xl border space-y-3"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="font-bold text-sm">{res.name}</span>
                <span className="font-mono text-xs">{res.timeComplexity}</span>
              </div>
              <div>
                <span className="text-xs text-[var(--text-muted)] block mb-1">Path:</span>
                {renderPathChips(res)}
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                <div>
                  <span className="text-[var(--text-muted)] block">Hops:</span>
                  <span className="font-mono font-bold">{res.hopCount !== null ? `${res.hopCount}` : '—'}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Cost:</span>
                  <span className="font-mono font-bold">{res.totalCost !== null ? `${res.totalCost}` : '—'}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">States:</span>
                  <span className="font-mono">{res.stepsCount}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComparisonPage;
