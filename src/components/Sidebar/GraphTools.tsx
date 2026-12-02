import React, { useRef, useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { AlgorithmType, GraphNodeData, GraphEdgeData } from '../../types/graph';
import { PRESET_GRAPHS } from '../../data/presetGraphs';
import { serializeGraphToJson, parseGraphFromJson } from '../../utils/graphPersistence';
import { Plus, Trash2, ArrowRight, ArrowLeftRight, Download, Upload } from 'lucide-react';
import { Button } from '../UI/Button';
import { SelectField } from '../UI/SelectField';

interface GraphToolsProps {
  algorithm?: AlgorithmType;
  setAlgorithm?: (algo: AlgorithmType) => void;
  nodes: Node<GraphNodeData>[];
  edges?: Edge<GraphEdgeData>[];
  setNodes: React.Dispatch<React.SetStateAction<Node<GraphNodeData>[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge<GraphEdgeData>[]>>;
  sourceId: string;
  targetId: string;
  setSourceId: (id: string) => void;
  setTargetId: (id: string) => void;
  isDirected?: boolean;
  setIsDirected?: (directed: boolean) => void;
  onResetVisualization: () => void;
}

export const GraphTools: React.FC<GraphToolsProps> = ({
  algorithm = 'dijkstra',
  setAlgorithm,
  nodes,
  edges = [],
  setNodes,
  setEdges,
  sourceId,
  targetId,
  setSourceId,
  setTargetId,
  isDirected = false,
  setIsDirected = () => {},
  onResetVisualization,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const handleLoadPreset = (presetId: string) => {
    const preset = PRESET_GRAPHS.find((p) => p.id === presetId);
    if (!preset) return;

    setNodes(preset.nodes);
    setEdges(preset.edges);
    setSourceId(preset.sourceId);
    setTargetId(preset.targetId);
    setIsDirected(preset.isDirected);
    onResetVisualization();
  };

  const handleAddVertex = () => {
    const existingLabels = new Set(nodes.map((n) => n.data.label));
    let nextLabel = 'A';
    for (let i = 0; i < 26; i++) {
      const char = String.fromCharCode(65 + i);
      if (!existingLabels.has(char)) {
        nextLabel = char;
        break;
      }
    }
    if (existingLabels.has(nextLabel)) {
      nextLabel = `V${nodes.length + 1}`;
    }

    const newNodeId = `node-${Date.now()}`;
    const x = 120 + ((nodes.length * 80) % 480);
    const y = 100 + ((nodes.length * 60) % 260);

    const newNode: Node<GraphNodeData> = {
      id: newNodeId,
      type: 'customNode',
      position: { x, y },
      data: {
        label: nextLabel,
        isSource: nodes.length === 0,
        isTarget: nodes.length === 1,
        state: 'default',
      },
    };

    setNodes((prev) => [...prev, newNode]);
    if (!sourceId) setSourceId(newNodeId);
    else if (!targetId && newNodeId !== sourceId) setTargetId(newNodeId);
  };

  const handleClearGraph = () => {
    if (window.confirm('Clear all vertices and edges from the canvas?')) {
      setNodes([]);
      setEdges([]);
      setSourceId('');
      setTargetId('');
      setImportError(null);
      onResetVisualization();
    }
  };

  const handleExportJson = () => {
    const json = serializeGraphToJson({
      version: 1,
      nodes,
      edges,
      sourceId,
      targetId,
      isDirected,
      algorithm,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pathscope-graph.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);

    try {
      const text = await file.text();
      const result = parseGraphFromJson(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setNodes(result.data.nodes);
      setEdges(result.data.edges);
      setSourceId(result.data.sourceId);
      setTargetId(result.data.targetId);
      setIsDirected(result.data.isDirected);
      if (result.data.algorithm && setAlgorithm) {
        setAlgorithm(result.data.algorithm);
      }
      onResetVisualization();
    } catch {
      setImportError('Failed to read the selected JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const presetOptions = [
    { value: '', label: 'Select a benchmark preset...' },
    ...PRESET_GRAPHS.map((p) => ({ value: p.id, label: p.name })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Graph Presets & Edits
        </h3>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          {nodes.length} vertices
        </span>
      </div>

      {/* Directed / Undirected Graph Mode Toggle */}
      <div className="space-y-1.5">
        <span
          className="block text-xs font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          Graph Directionality
        </span>
        <div
          role="group"
          aria-label="Graph directionality"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-md border"
          style={{
            backgroundColor: 'var(--background-secondary)',
            borderColor: 'var(--border)',
          }}
        >
          <button
            type="button"
            aria-pressed={!isDirected}
            onClick={() => {
              if (isDirected) {
                setIsDirected(false);
                onResetVisualization();
              }
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            style={{
              backgroundColor: !isDirected ? 'var(--surface)' : 'transparent',
              color: !isDirected ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: !isDirected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
            }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Undirected
          </button>
          <button
            type="button"
            aria-pressed={isDirected}
            onClick={() => {
              if (!isDirected) {
                setIsDirected(true);
                onResetVisualization();
              }
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            style={{
              backgroundColor: isDirected ? 'var(--surface)' : 'transparent',
              color: isDirected ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: isDirected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
            }}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Directed
          </button>
        </div>
      </div>

      {/* Preset selector */}
      <SelectField
        id="graph-preset-select"
        label="Preset graph"
        options={presetOptions}
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) {
            handleLoadPreset(e.target.value);
            e.target.value = '';
          }
        }}
      />

      {/* Vertex actions */}
      <div className="flex flex-col gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleAddVertex}
          className="w-full justify-center"
        >
          Add vertex
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportJson}
            disabled={nodes.length === 0}
            className="w-full justify-center"
          >
            Export JSON
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => fileInputRef.current?.click()}
            className="w-full justify-center"
          >
            Import JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            aria-label="Import graph JSON file"
            className="hidden"
          />
        </div>

        {importError && (
          <p
            role="alert"
            className="text-xs font-medium px-2.5 py-1.5 rounded border"
            style={{
              backgroundColor: 'var(--danger-subtle, #FEF2F2)',
              borderColor: 'var(--danger, #DC2626)',
              color: 'var(--danger, #DC2626)',
            }}
          >
            {importError}
          </p>
        )}

        <Button
          type="button"
          variant="danger"
          size="sm"
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          onClick={handleClearGraph}
          className="w-full justify-center"
        >
          Clear canvas
        </Button>
      </div>
    </div>
  );
};
