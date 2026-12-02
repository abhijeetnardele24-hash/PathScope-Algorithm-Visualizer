import React, { useEffect, useMemo, useState } from 'react';

type NodeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
type EdgeId = 'AB' | 'AC' | 'BD' | 'CE' | 'DF' | 'EF' | 'BE';

interface PreviewStep {
  status: string;
  activeNode: NodeId | null;
  settledNodes: NodeId[];
  inspectedEdge: EdgeId | null;
  relaxedEdges: EdgeId[];
  pathNodes: NodeId[];
  pathEdges: EdgeId[];
  distances: Partial<Record<NodeId, number>>;
}

interface PreviewNode {
  id: NodeId;
  x: number;
  y: number;
}

interface PreviewEdge {
  id: EdgeId;
  from: NodeId;
  to: NodeId;
  weight: number;
  dashed?: boolean;
  badgeX: number;
  badgeY: number;
}

const STEP_DURATION_MS = 1200;
const RESULT_HOLD_MS = 2400;

const NODES: PreviewNode[] = [
  { id: 'A', x: 80, y: 110 },
  { id: 'B', x: 220, y: 50 },
  { id: 'C', x: 220, y: 170 },
  { id: 'D', x: 360, y: 50 },
  { id: 'E', x: 360, y: 170 },
  { id: 'F', x: 460, y: 110 },
];

const NODE_LOOKUP = Object.fromEntries(NODES.map((node) => [node.id, node])) as Record<
  NodeId,
  PreviewNode
>;

const EDGES: PreviewEdge[] = [
  { id: 'AB', from: 'A', to: 'B', weight: 8, badgeX: 136, badgeY: 68 },
  { id: 'AC', from: 'A', to: 'C', weight: 2, badgeX: 136, badgeY: 148 },
  { id: 'BD', from: 'B', to: 'D', weight: 5, badgeX: 290, badgeY: 40 },
  { id: 'CE', from: 'C', to: 'E', weight: 3, badgeX: 290, badgeY: 170 },
  { id: 'DF', from: 'D', to: 'F', weight: 6, badgeX: 410, badgeY: 68 },
  { id: 'EF', from: 'E', to: 'F', weight: 1, badgeX: 410, badgeY: 148 },
  { id: 'BE', from: 'B', to: 'E', weight: 7, dashed: true, badgeX: 300, badgeY: 106 },
];

const STEPS: PreviewStep[] = [
  {
    status: 'Initialize distances from source A',
    activeNode: 'A',
    settledNodes: [],
    inspectedEdge: null,
    relaxedEdges: [],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0 },
  },
  {
    status: 'Inspect edge A–B with weight 8',
    activeNode: 'A',
    settledNodes: ['A'],
    inspectedEdge: 'AB',
    relaxedEdges: [],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8 },
  },
  {
    status: 'Relax A–C: update distance to 2',
    activeNode: 'C',
    settledNodes: ['A'],
    inspectedEdge: 'AC',
    relaxedEdges: ['AC'],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8, C: 2 },
  },
  {
    status: 'Settle C as the nearest unvisited vertex',
    activeNode: 'C',
    settledNodes: ['A', 'C'],
    inspectedEdge: null,
    relaxedEdges: ['AC'],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8, C: 2 },
  },
  {
    status: 'Relax C–E: update distance to 5',
    activeNode: 'E',
    settledNodes: ['A', 'C'],
    inspectedEdge: 'CE',
    relaxedEdges: ['AC', 'CE'],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8, C: 2, E: 5 },
  },
  {
    status: 'Settle E and continue toward destination F',
    activeNode: 'E',
    settledNodes: ['A', 'C', 'E'],
    inspectedEdge: null,
    relaxedEdges: ['AC', 'CE'],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8, C: 2, E: 5 },
  },
  {
    status: 'Relax E–F: update destination distance to 6',
    activeNode: 'F',
    settledNodes: ['A', 'C', 'E'],
    inspectedEdge: 'EF',
    relaxedEdges: ['AC', 'CE', 'EF'],
    pathNodes: [],
    pathEdges: [],
    distances: { A: 0, B: 8, C: 2, E: 5, F: 6 },
  },
  {
    status: 'Optimal path found: A → C → E → F',
    activeNode: null,
    settledNodes: ['A', 'C', 'E', 'F'],
    inspectedEdge: null,
    relaxedEdges: ['AC', 'CE', 'EF'],
    pathNodes: ['A', 'C', 'E', 'F'],
    pathEdges: ['AC', 'CE', 'EF'],
    distances: { A: 0, B: 8, C: 2, E: 5, F: 6 },
  },
];

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener?.('change', updatePreference);
    return () => media.removeEventListener?.('change', updatePreference);
  }, []);

  return reducedMotion;
}

export const LiveGraphPreview: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(() => (reducedMotion ? STEPS.length - 1 : 0));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const visibleStepIndex = reducedMotion ? STEPS.length - 1 : stepIndex;

  useEffect(() => {
    if (reducedMotion) return;
    if (paused) return;

    const delay = stepIndex === STEPS.length - 1 ? RESULT_HOLD_MS : STEP_DURATION_MS;
    const timer = window.setTimeout(() => {
      setStepIndex((current) => (current + 1) % STEPS.length);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [paused, reducedMotion, stepIndex]);

  const step = STEPS[visibleStepIndex];
  const isComplete = visibleStepIndex === STEPS.length - 1;

  const edgeStates = useMemo(() => {
    const states = new Map<EdgeId, 'default' | 'inspected' | 'relaxed' | 'path'>();
    for (const edge of EDGES) states.set(edge.id, 'default');
    for (const edgeId of step.relaxedEdges) states.set(edgeId, 'relaxed');
    if (step.inspectedEdge) states.set(step.inspectedEdge, 'inspected');
    for (const edgeId of step.pathEdges) states.set(edgeId, 'path');
    return states;
  }, [step]);

  const getNodeState = (nodeId: NodeId) => {
    if (step.pathNodes.includes(nodeId)) return 'path';
    if (step.activeNode === nodeId) return 'active';
    if (step.settledNodes.includes(nodeId)) return 'settled';
    if (step.distances[nodeId] !== undefined) return 'discovered';
    return 'default';
  };

  const getNodeColors = (nodeId: NodeId) => {
    const state = getNodeState(nodeId);
    if (state === 'path') {
      return { fill: 'var(--primary-subtle)', stroke: 'var(--state-path, #15803D)', width: 3.5 };
    }
    if (state === 'active') {
      return { fill: 'var(--warning-subtle, #FFF7E6)', stroke: 'var(--state-active, #D97706)', width: 3.5 };
    }
    if (state === 'settled') {
      return { fill: 'var(--primary-subtle)', stroke: 'var(--primary-action)', width: 3 };
    }
    if (state === 'discovered') {
      return { fill: 'var(--surface-elevated)', stroke: 'var(--primary-action)', width: 2.5 };
    }
    if (nodeId === 'A') {
      return { fill: 'var(--surface)', stroke: 'var(--state-start, #1E4D3A)', width: 3 };
    }
    if (nodeId === 'F') {
      return { fill: 'var(--surface)', stroke: 'var(--state-target, #A33B2E)', width: 3 };
    }
    return { fill: 'var(--surface)', stroke: 'var(--border-strong)', width: 2 };
  };

  return (
    <div
      role="region"
      aria-label="Live Dijkstra algorithm preview"
      aria-describedby="live-graph-preview-status"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      className="mt-12 p-5 sm:p-7 rounded-xl border max-w-2xl mx-auto shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex items-center justify-between gap-4 mb-2 text-[11px] font-mono">
        <span className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: paused ? 'var(--text-muted)' : 'var(--state-path, #15803D)' }}
          />
          {paused ? 'Preview paused' : reducedMotion ? 'Dijkstra preview' : 'Dijkstra · Live'}
        </span>
        <span style={{ color: 'var(--text-muted)' }}>Step {visibleStepIndex + 1} of {STEPS.length}</span>
      </div>

      <svg
        viewBox="0 0 540 220"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Animated Dijkstra preview from vertex A to vertex F"
      >
        {EDGES.map((edge) => {
          const from = NODE_LOOKUP[edge.from];
          const to = NODE_LOOKUP[edge.to];
          const state = edgeStates.get(edge.id) ?? 'default';
          const isPath = state === 'path';
          const isInspected = state === 'inspected';
          const isRelaxed = state === 'relaxed';
          const stroke = isPath || isRelaxed
            ? 'var(--state-path, #15803D)'
            : isInspected
              ? 'var(--state-active, #D97706)'
              : 'var(--border)';
          const strokeWidth = isPath ? 4 : isInspected || isRelaxed ? 3.5 : 2.5;

          return (
            <g key={edge.id} data-edge={edge.id} data-state={state}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={edge.dashed ? '5 5' : undefined}
                strokeLinecap="round"
                style={{ transition: 'stroke 420ms ease, stroke-width 420ms ease' }}
              />
              <g transform={`translate(${edge.badgeX}, ${edge.badgeY})`}>
                <rect
                  x="-14"
                  y="-10"
                  width="28"
                  height="20"
                  rx="4"
                  fill={isPath || isRelaxed ? 'var(--primary-subtle)' : isInspected ? 'var(--warning-subtle, #FFF7E6)' : 'var(--surface-elevated)'}
                  stroke={stroke}
                  strokeWidth={isPath || isInspected || isRelaxed ? 1.5 : 1}
                  style={{ transition: 'fill 420ms ease, stroke 420ms ease' }}
                />
                <text
                  textAnchor="middle"
                  y="4"
                  fontSize="12"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                  fill={isPath || isRelaxed ? 'var(--state-path, #15803D)' : isInspected ? 'var(--state-active, #D97706)' : 'var(--text-secondary)'}
                >
                  {edge.weight}
                </text>
              </g>
            </g>
          );
        })}

        {NODES.map((node) => {
          const colors = getNodeColors(node.id);
          const nodeState = getNodeState(node.id);
          const distance = step.distances[node.id];
          const radius = node.id === 'A' || node.id === 'F' ? 26 : 24;

          return (
            <g key={node.id} data-node={node.id} data-state={nodeState}>
              {step.activeNode === node.id && !reducedMotion && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius + 7}
                  fill="none"
                  stroke="var(--state-active, #D97706)"
                  strokeWidth="1.5"
                  opacity="0.45"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={radius}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={colors.width}
                style={{ transition: 'fill 420ms ease, stroke 420ms ease, stroke-width 420ms ease' }}
              />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                fontSize="16"
                fontWeight="750"
                fill="var(--text-primary)"
              >
                {node.id}
              </text>
              {distance !== undefined && (
                <g transform={`translate(${node.x}, ${node.y + radius + 16})`}>
                  <rect x="-18" y="-9" width="36" height="18" rx="4" fill="var(--surface-elevated)" stroke="var(--border)" />
                  <text textAnchor="middle" y="3.5" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--text-secondary)">
                    d:{distance}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        <g transform="translate(80, 70)">
          <rect x="-18" y="0" width="36" height="15" rx="3" fill="var(--state-start, #1E4D3A)" />
          <text textAnchor="middle" y="11" fontSize="10" fontWeight="700" fill="#FFFFFF">START</text>
        </g>
        <g transform="translate(460, 70)">
          <rect x="-18" y="0" width="36" height="15" rx="3" fill="var(--state-target, #A33B2E)" />
          <text textAnchor="middle" y="11" fontSize="10" fontWeight="700" fill="#FFFFFF">DEST</text>
        </g>
      </svg>

      <ul
        aria-label="Current tentative distances"
        className="mt-2 flex flex-wrap items-center justify-center gap-1.5 sm:hidden"
      >
        {Object.entries(step.distances).map(([nodeId, distance]) => (
          <li
            key={nodeId}
            className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-mono font-semibold"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{nodeId}</span>
            {distance}
          </li>
        ))}
      </ul>

      <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs font-mono">
          <span id="live-graph-preview-status" className="text-left" style={{ color: 'var(--text-secondary)' }}>
            {step.status}
          </span>
          <span
            className="font-semibold text-left sm:text-right whitespace-nowrap"
            style={{ color: isComplete ? 'var(--state-path, #15803D)' : 'var(--text-muted)' }}
          >
            {isComplete ? 'Cost 6 · 3 hops' : 'Dijkstra · O((V + E) log V)'}
          </span>
        </div>
        <div
          className="mt-3 h-1 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--background-secondary)' }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${((visibleStepIndex + 1) / STEPS.length) * 100}%`,
              backgroundColor: 'var(--state-path, #15803D)',
              transition: reducedMotion ? 'none' : 'width 420ms ease',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default LiveGraphPreview;
