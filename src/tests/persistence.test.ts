// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { PRESET_GRAPHS } from '../data/presetGraphs';
import {
  GRAPH_STORAGE_KEY,
  serializeGraphToJson,
  parseGraphFromJson,
  saveRecentGraph,
  loadRecentGraph,
} from '../utils/graphPersistence';

describe('Graph JSON Import/Export & LocalStorage Persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('serializes and parses a graph round-trip without losing directionality or weights', () => {
    const preset = PRESET_GRAPHS.find((p) => p.id === 'floyd-warshall-directed')!;
    const json = serializeGraphToJson({
      version: 1,
      nodes: preset.nodes,
      edges: preset.edges,
      sourceId: preset.sourceId,
      targetId: preset.targetId,
      isDirected: preset.isDirected,
      algorithm: 'floyd-warshall',
    });

    const parsed = parseGraphFromJson(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.isDirected).toBe(true);
    expect(parsed.data.sourceId).toBe(preset.sourceId);
    expect(parsed.data.targetId).toBe(preset.targetId);
    expect(parsed.data.algorithm).toBe('floyd-warshall');
    expect(parsed.data.nodes.length).toBe(preset.nodes.length);
    expect(parsed.data.edges.length).toBe(preset.edges.length);
    expect(parsed.data.edges.some((e) => e.data?.weight === -2)).toBe(true);
  });

  it('rejects malformed or empty graph JSON cleanly', () => {
    expect(parseGraphFromJson('{bad json').ok).toBe(false);
    expect(parseGraphFromJson('{"nodes": [], "edges": []}').ok).toBe(false);
    expect(
      parseGraphFromJson(
        JSON.stringify({
          nodes: [{ id: 'A' }],
          edges: [{ source: 'A', target: 'MISSING', weight: 1 }],
        })
      ).ok
    ).toBe(false);
    // Unsupported version
    expect(
      parseGraphFromJson(
        JSON.stringify({ version: 99, nodes: [{ id: 'A' }], edges: [] })
      ).ok
    ).toBe(false);
    // Self-loop
    expect(
      parseGraphFromJson(
        JSON.stringify({ nodes: [{ id: 'A' }], edges: [{ id: 'e1', source: 'A', target: 'A', weight: 1 }] })
      ).ok
    ).toBe(false);
    // Duplicate edge ID
    expect(
      parseGraphFromJson(
        JSON.stringify({
          nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
          edges: [
            { id: 'dup', source: 'A', target: 'B', weight: 1 },
            { id: 'dup', source: 'B', target: 'C', weight: 1 },
          ],
        })
      ).ok
    ).toBe(false);
    // Parallel undirected edge
    expect(
      parseGraphFromJson(
        JSON.stringify({
          isDirected: false,
          nodes: [{ id: 'A' }, { id: 'B' }],
          edges: [
            { id: 'e1', source: 'A', target: 'B', weight: 1 },
            { id: 'e2', source: 'B', target: 'A', weight: 2 },
          ],
        })
      ).ok
    ).toBe(false);
    // Invalid algorithm
    expect(
      parseGraphFromJson(
        JSON.stringify({ version: 1, algorithm: 'bellman-ford', nodes: [{ id: 'A' }], edges: [] })
      ).ok
    ).toBe(false);
  });

  it('falls back to null when localStorage contains malformed JSON', () => {
    window.localStorage.setItem(GRAPH_STORAGE_KEY, '{corrupted');
    expect(loadRecentGraph()).toBeNull();
  });

  it('saves and restores the most recent graph from localStorage', () => {
    const preset = PRESET_GRAPHS[0];
    saveRecentGraph({
      version: 1,
      nodes: preset.nodes,
      edges: preset.edges,
      sourceId: preset.sourceId,
      targetId: preset.targetId,
      isDirected: true,
      algorithm: 'dfs',
    });

    expect(window.localStorage.getItem(GRAPH_STORAGE_KEY)).not.toBeNull();
    const restored = loadRecentGraph();
    expect(restored).not.toBeNull();
    expect(restored?.isDirected).toBe(true);
    expect(restored?.algorithm).toBe('dfs');
    expect(restored?.nodes.length).toBe(preset.nodes.length);
  });
});
