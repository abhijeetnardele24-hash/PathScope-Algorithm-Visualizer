import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Layers, GitCompare } from 'lucide-react';
import { Button } from '../components/UI/Button';

interface AboutPageProps {
  theme: 'dark' | 'light';
}

export const AboutPage: React.FC<AboutPageProps> = () => {
  return (
    <div
      className="h-full min-h-0 overflow-y-auto overscroll-y-contain px-6 pt-6 pb-12 select-none"
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--text-primary)',
      }}
    >
      <article className="max-w-3xl mx-auto space-y-10">
        {/* Document Header */}
        <header className="border-b pb-6" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-xs font-mono px-2 py-0.5 rounded border uppercase"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text-muted)',
              }}
            >
              Academic Documentation
            </span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-heading font-[750] tracking-[-0.025em] leading-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            About PathScope
          </h1>
          <p
            className="mt-2 text-base leading-relaxed tracking-[-0.01em]"
            style={{ color: 'var(--text-secondary)' }}
          >
            An interactive educational laboratory designed for rigorous study of graph traversal and shortest-path algorithms through deterministic, step-by-step state inspection. PathScope implements BFS, DFS, Dijkstra, and Floyd–Warshall in a C++17 WebAssembly engine.
          </p>
        </header>

        {/* 1. Core Purpose */}
        <section className="space-y-3">
          <h2 className="text-lg font-heading font-[700] tracking-[-0.015em] flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Layers className="w-4 h-4 text-[var(--primary-action)]" />
            <span>What PathScope does</span>
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Graph algorithms in computer science textbooks are frequently presented as abstract pseudocode or static final paths. PathScope lets students and researchers construct custom topologies, configure non-negative edge costs, choose source and destination vertices, and step through each algorithmic decision (queue push/pop, tentative distance relaxation, and settled vertex marking) in real time.
          </p>
        </section>

        {/* 2. Canonical Algorithms */}
        <section className="space-y-3">
          <h2 className="text-lg font-heading font-[700] tracking-[-0.015em] flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <GitCompare className="w-4 h-4 text-[var(--primary-action)]" />
            <span>Four foundational algorithms</span>
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            PathScope focuses exclusively on four canonical algorithms covering unweighted traversal, greedy single-source shortest paths, and dynamic programming all-pairs shortest paths:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div
              className="p-4 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="font-semibold text-sm mb-1 text-[var(--text-primary)]">
                Breadth-First Search (BFS)
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                Level-order traversal using a FIFO queue (<code className="font-mono">std::queue</code>). Minimizes edge hops in <code className="font-mono font-bold">O(V + E)</code>.
              </p>
            </div>

            <div
              className="p-4 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="font-semibold text-sm mb-1 text-[var(--text-primary)]">
                Depth-First Search (DFS)
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                Branch-first traversal using an explicit LIFO stack. Demonstrates discovery order and backtracking in <code className="font-mono font-bold">O(V + E)</code>.
              </p>
            </div>

            <div
              className="p-4 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="font-semibold text-sm mb-1 text-[var(--text-primary)]">
                Dijkstra’s Algorithm
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                Greedy shortest path for non-negative weights using a min-heap (<code className="font-mono">std::priority_queue</code>) in <code className="font-mono font-bold">O((V + E) log V)</code>.
              </p>
            </div>

            <div
              className="p-4 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="font-semibold text-sm mb-1 text-[var(--text-primary)]">
                Floyd–Warshall
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                All-pairs dynamic programming matrix in <code className="font-mono font-bold">O(V³)</code>. Supports negative edge weights and detects negative-weight cycles.
              </p>
            </div>
          </div>
        </section>

        {/* 3. C++17 & WebAssembly Architecture */}
        <section className="space-y-3">
          <h2 className="text-lg font-heading font-[700] tracking-[-0.015em] flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Cpu className="w-4 h-4 text-[var(--primary-action)]" />
            <span>C++ and WebAssembly architecture</span>
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            All graph data structures, validation constraints, and algorithm execution logic are implemented in native C++17 and compiled to WebAssembly via Emscripten. The React/TypeScript frontend serves purely as the presentation, graph editing, and playback interface:
          </p>

          <div
            className="p-4 rounded-xl border font-mono text-xs overflow-x-auto leading-relaxed"
            style={{
              backgroundColor: 'var(--background-secondary)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            Graph Editor (React Flow)
            <br />
            &nbsp;&nbsp;→ TypeScript Serialization
            <br />
            &nbsp;&nbsp;→ Emscripten WebAssembly Bridge
            <br />
            &nbsp;&nbsp;→ C++17 Algorithm Engine (bfs.cpp, dfs.cpp, dijkstra.cpp &amp; floyd_warshall.cpp)
            <br />
            &nbsp;&nbsp;→ Deterministic Step Snapshots (std::vector&lt;StepSnapshot&gt;)
            <br />
            &nbsp;&nbsp;→ Playback Dock & Visual Inspection
          </div>
        </section>

        {/* 4. Implemented Capabilities */}
        <section className="space-y-3 pt-2">
          <h2 className="text-lg font-heading font-[700] tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
            Implemented capabilities
          </h2>

          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <ul className="list-disc pl-5 text-xs sm:text-sm space-y-2 text-[var(--text-secondary)]">
              <li>Canonical C++17 implementations of BFS, DFS, Dijkstra, and Floyd–Warshall.</li>
              <li>Directed and undirected graph modes with algorithm-aware weight validation.</li>
              <li>Six curated pedagogical presets plus JSON graph import, export, and LocalStorage persistence.</li>
              <li>Coordinated transport playback controls with scrub slider, speed multiplier, and keyboard navigation.</li>
              <li>Educational inspector with synchronized pseudocode, state explanation, queue/stack/heap, and V × V distance matrix.</li>
              <li>Compatible side-by-side comparison modes (BFS vs DFS, BFS vs Dijkstra, Dijkstra vs Floyd–Warshall).</li>
            </ul>
          </div>
        </section>

        {/* Footer CTA */}
        <footer className="pt-6 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            PathScope v1.0.0
          </span>
          <Link to="/visualizer">
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Launch Visualizer
            </Button>
          </Link>
        </footer>
      </article>
    </div>
  );
};

export default AboutPage;
