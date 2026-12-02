import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { Node, Edge } from '@xyflow/react';
import type { AlgorithmType, GraphNodeData, GraphEdgeData } from './types/graph';
import { PRESET_GRAPHS } from './data/presetGraphs';
import { TopNav } from './components/Navigation/TopNav';
import { loadRecentGraph, saveRecentGraph } from './utils/graphPersistence';

// Route-level code splitting for production bundle optimization
const HomePage = React.lazy(() => import('./pages/HomePage'));
const VisualizerPage = React.lazy(() => import('./pages/VisualizerPage'));
const ComparisonPage = React.lazy(() => import('./pages/ComparisonPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));

export const App: React.FC = () => {
  // Theme state with localStorage persistence and prefers-color-scheme check
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('pathscope-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light'; // Default to our beautiful warm beige
  });

  useEffect(() => {
    localStorage.setItem('pathscope-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Initial graph state: restore most recent graph from localStorage or fall back to first preset
  const [initialState] = useState(() => {
    const saved = loadRecentGraph();
    if (saved) return saved;
    const preset = PRESET_GRAPHS[0];
    return {
      version: 1 as const,
      nodes: preset.nodes,
      edges: preset.edges,
      sourceId: preset.sourceId,
      targetId: preset.targetId,
      isDirected: preset.isDirected,
      algorithm: 'dijkstra' as AlgorithmType,
    };
  });

  const [nodes, setNodes] = useState<Node<GraphNodeData>[]>(initialState.nodes);
  const [edges, setEdges] = useState<Edge<GraphEdgeData>[]>(initialState.edges);
  const [sourceId, setSourceId] = useState<string>(initialState.sourceId);
  const [targetId, setTargetId] = useState<string>(initialState.targetId);
  const [isDirected, setIsDirected] = useState<boolean>(initialState.isDirected);

  // Algorithm selection
  const [algorithm, setAlgorithm] = useState<AlgorithmType>(initialState.algorithm || 'dijkstra');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Persist most recent graph to localStorage (skip initial mount to avoid overwriting restored state)
  const isInitialMountRef = useRef(true);
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    if (nodes.length > 0) {
      saveRecentGraph({
        version: 1,
        nodes,
        edges,
        sourceId,
        targetId,
        isDirected,
        algorithm,
      });
    }
  }, [nodes, edges, sourceId, targetId, isDirected, algorithm]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <BrowserRouter>
      <div
        className="w-full h-dvh flex flex-col overflow-hidden font-sans"
        style={{
          backgroundColor: 'var(--background)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Top Navigation */}
        <TopNav
          theme={theme}
          toggleTheme={toggleTheme}
        />

        {/* Primary Page Routes with Suspense Boundary */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          <React.Suspense
            fallback={
              <div
                className="w-full h-full flex flex-col select-none"
                style={{
                  backgroundColor: 'var(--background)',
                  color: 'var(--text-secondary)',
                }}
              >
                {/* Subtle top progress bar */}
                <div className="w-full h-[2px] bg-black/5 dark:bg-white/5 overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary-action)] animate-pulse"
                    style={{ width: '60%' }}
                  />
                </div>
                {/* Layout skeleton */}
                <div className="flex-1 flex items-center justify-center">
                  <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs font-mono"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div
                      className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent animate-spin"
                      style={{
                        borderColor: 'var(--border-strong)',
                        borderTopColor: 'var(--primary-action)',
                      }}
                    />
                    <span>Loading module...</span>
                  </div>
                </div>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage theme={theme} />} />
              <Route
                path="/visualizer"
                element={
                  <VisualizerPage
                    theme={theme}
                    nodes={nodes}
                    setNodes={setNodes}
                    edges={edges}
                    setEdges={setEdges}
                    sourceId={sourceId}
                    setSourceId={setSourceId}
                    targetId={targetId}
                    setTargetId={setTargetId}
                    isDirected={isDirected}
                    setIsDirected={setIsDirected}
                    algorithm={algorithm}
                    setAlgorithm={setAlgorithm}
                    selectedNodeId={selectedNodeId}
                    setSelectedNodeId={setSelectedNodeId}
                  />
                }
              />
              <Route path="/compare" element={<ComparisonPage theme={theme} />} />
              <Route path="/about" element={<AboutPage theme={theme} />} />
              {/* Redirect any legacy routes to visualizer or home */}
              <Route path="/algorithms" element={<Navigate to="/visualizer" replace />} />
              <Route path="/learn" element={<Navigate to="/about" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </React.Suspense>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
