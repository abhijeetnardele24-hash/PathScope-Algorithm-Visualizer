import type { Node, Edge } from '@xyflow/react';
import type { AlgorithmType, GraphNodeData, GraphEdgeData } from '../types/graph';

export const GRAPH_STORAGE_KEY = 'pathscope-recent-graph-v1';

export interface PersistedGraphData {
  version: 1;
  nodes: Node<GraphNodeData>[];
  edges: Edge<GraphEdgeData>[];
  sourceId: string;
  targetId: string;
  isDirected: boolean;
  algorithm?: AlgorithmType;
}

const VALID_ALGORITHMS: AlgorithmType[] = ['bfs', 'dfs', 'dijkstra', 'floyd-warshall'];

export function serializeGraphToJson(data: PersistedGraphData): string {
  return JSON.stringify(
    {
      version: 1,
      isDirected: Boolean(data.isDirected),
      sourceId: data.sourceId,
      targetId: data.targetId,
      algorithm: data.algorithm,
      nodes: data.nodes.map((n) => ({
        id: n.id,
        position: n.position,
        data: {
          label: n.data?.label || n.id,
          isSource: n.id === data.sourceId,
          isTarget: n.id === data.targetId,
          state: 'default',
        },
      })),
      edges: data.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        data: {
          weight: Number(e.data?.weight ?? 1),
          state: 'default',
        },
      })),
    },
    null,
    2
  );
}

export function parseGraphFromJson(
  rawJson: string
): { ok: true; data: PersistedGraphData } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid PathScope graph JSON file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Graph JSON must be an object.' };
  }

  const obj = parsed as Record<string, unknown>;

  if (obj.version !== undefined && obj.version !== 1) {
    return { ok: false, error: `Unsupported graph schema version "${String(obj.version)}". Expected version 1.` };
  }

  if (obj.isDirected !== undefined && typeof obj.isDirected !== 'boolean') {
    return { ok: false, error: 'Field "isDirected" must be a boolean when provided.' };
  }
  const isDirected = Boolean(obj.isDirected);

  if (obj.algorithm !== undefined) {
    if (typeof obj.algorithm !== 'string' || !VALID_ALGORITHMS.includes(obj.algorithm as AlgorithmType)) {
      return { ok: false, error: `Unsupported algorithm "${String(obj.algorithm)}" in graph JSON.` };
    }
  }

  if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) {
    return { ok: false, error: 'Graph JSON must include "nodes" and "edges" arrays.' };
  }

  if (obj.nodes.length === 0) {
    return { ok: false, error: 'Imported graph contains no vertices.' };
  }

  const nodeIds = new Set<string>();
  const nodes: Node<GraphNodeData>[] = [];

  for (let i = 0; i < obj.nodes.length; i++) {
    const rawNode = obj.nodes[i] as Record<string, unknown>;
    if (!rawNode || typeof rawNode.id !== 'string' || !rawNode.id.trim()) {
      return { ok: false, error: `Vertex at index ${i} is missing a valid string "id".` };
    }
    if (nodeIds.has(rawNode.id)) {
      return { ok: false, error: `Duplicate vertex ID "${rawNode.id}" found in JSON.` };
    }
    nodeIds.add(rawNode.id);

    const posObj = rawNode.position as Record<string, unknown> | undefined;
    const x = typeof posObj?.x === 'number' && Number.isFinite(posObj.x) ? posObj.x : 120 + ((i * 90) % 450);
    const y = typeof posObj?.y === 'number' && Number.isFinite(posObj.y) ? posObj.y : 120 + ((i * 70) % 240);

    const dataObj = rawNode.data as Record<string, unknown> | undefined;
    const label = typeof dataObj?.label === 'string' && dataObj.label.trim() ? dataObj.label : rawNode.id;

    nodes.push({
      id: rawNode.id,
      type: 'customNode',
      position: { x, y },
      data: {
        label,
        isSource: false,
        isTarget: false,
        state: 'default',
      },
    });
  }

  const edgeIds = new Set<string>();
  const edgePairs = new Set<string>();
  const edges: Edge<GraphEdgeData>[] = [];

  for (let i = 0; i < obj.edges.length; i++) {
    const rawEdge = obj.edges[i] as Record<string, unknown>;
    if (
      !rawEdge ||
      typeof rawEdge.source !== 'string' ||
      typeof rawEdge.target !== 'string'
    ) {
      return { ok: false, error: `Edge at index ${i} must have string "source" and "target".` };
    }
    if (!nodeIds.has(rawEdge.source) || !nodeIds.has(rawEdge.target)) {
      return { ok: false, error: `Edge at index ${i} references an unknown vertex.` };
    }
    if (rawEdge.source === rawEdge.target) {
      return { ok: false, error: `Self-loop detected on vertex "${rawEdge.source}". Self-loops are not permitted.` };
    }

    const pairKey = isDirected
      ? `${rawEdge.source}->${rawEdge.target}`
      : [rawEdge.source, rawEdge.target].sort().join('<->');
    if (edgePairs.has(pairKey)) {
      return {
        ok: false,
        error: `Duplicate/parallel edge between "${rawEdge.source}" and "${rawEdge.target}" is not permitted.`,
      };
    }
    edgePairs.add(pairKey);

    const dataObj = rawEdge.data as Record<string, unknown> | undefined;
    const rawWeight = dataObj?.weight ?? rawEdge.weight ?? 1;
    const weight = Number(rawWeight);
    if (!Number.isFinite(weight)) {
      return { ok: false, error: `Edge at index ${i} has a non-finite weight.` };
    }

    const edgeId =
      typeof rawEdge.id === 'string' && rawEdge.id.trim()
        ? rawEdge.id
        : `e-${rawEdge.source}-${rawEdge.target}-${i}`;
    if (edgeIds.has(edgeId)) {
      return { ok: false, error: `Duplicate edge ID "${edgeId}" found in JSON.` };
    }
    edgeIds.add(edgeId);

    edges.push({
      id: edgeId,
      source: rawEdge.source,
      target: rawEdge.target,
      type: 'customEdge',
      data: {
        weight,
        state: 'default',
      },
    });
  }

  if (obj.sourceId !== undefined && (typeof obj.sourceId !== 'string' || !nodeIds.has(obj.sourceId))) {
    return { ok: false, error: `Source vertex "${String(obj.sourceId)}" does not exist in imported vertices.` };
  }
  if (obj.targetId !== undefined && (typeof obj.targetId !== 'string' || !nodeIds.has(obj.targetId))) {
    return { ok: false, error: `Target vertex "${String(obj.targetId)}" does not exist in imported vertices.` };
  }

  const rawSource = typeof obj.sourceId === 'string' ? obj.sourceId : nodes[0].id;
  const rawTarget = typeof obj.targetId === 'string' ? obj.targetId : nodes[nodes.length - 1].id;
  const algorithm = typeof obj.algorithm === 'string' ? (obj.algorithm as AlgorithmType) : undefined;

  return {
    ok: true,
    data: {
      version: 1,
      nodes: nodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          isSource: n.id === rawSource,
          isTarget: n.id === rawTarget,
        },
      })),
      edges,
      sourceId: rawSource,
      targetId: rawTarget,
      isDirected,
      algorithm,
    },
  };
}

export function saveRecentGraph(data: PersistedGraphData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(GRAPH_STORAGE_KEY, serializeGraphToJson(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadRecentGraph(): PersistedGraphData | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(GRAPH_STORAGE_KEY);
    if (!raw) return null;
    const res = parseGraphFromJson(raw);
    return res.ok ? res.data : null;
  } catch {
    return null;
  }
}
