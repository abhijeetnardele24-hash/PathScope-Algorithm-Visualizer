import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../components/UI/Button';
import { PathScopeLogo } from '../components/Navigation/PathScopeLogo';
import { LiveGraphPreview } from '../components/Home/LiveGraphPreview';

interface HomePageProps {
  theme: 'dark' | 'light';
}

export const HomePage: React.FC<HomePageProps> = () => {
  return (
    <div
      className="h-full min-h-0 overflow-y-auto overscroll-y-contain select-none"
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 pt-10 pb-12 text-center">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border mb-6"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--text-muted)',
          }}
        >
          <PathScopeLogo size={14} showText={false} />
          <span>Interactive Graph Algorithm Laboratory</span>
        </div>

        <h1
          className="text-4xl sm:text-5xl lg:text-6xl font-heading font-[750] tracking-[-0.03em] leading-[1.12]"
          style={{ color: 'var(--text-primary)' }}
        >
          Understand shortest paths,
          <br />
          one decision at a time.
        </h1>

        <p
          className="mt-5 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed tracking-[-0.01em]"
          style={{ color: 'var(--text-secondary)' }}
        >
          Build a directed or undirected graph, run BFS, DFS, Dijkstra, or Floyd–Warshall in C++17 WebAssembly, and replay every step.
        </p>

        {/* Primary and Secondary CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link to="/visualizer">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Open Visualizer
            </Button>
          </Link>

          <Link to="/compare">
            <Button
              variant="secondary"
              size="lg"
            >
              Compare Algorithms
            </Button>
          </Link>
        </div>

        <LiveGraphPreview />
      </section>

      {/* Four Core Algorithms Section */}
      <section
        className="border-t py-14 px-6"
        style={{
          backgroundColor: 'var(--background-secondary)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2
              className="text-xl sm:text-2xl font-heading font-[700] tracking-[-0.02em] leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              Four Core Graph Algorithms
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Executed natively in C++17 via WebAssembly with synchronized step-by-step snapshots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Breadth-First Search Card */}
            <div
              className="p-6 rounded-xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="text-base font-heading font-[700] tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
                  Breadth-First Search
                </h3>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded border font-medium"
                  style={{
                    backgroundColor: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  O(V + E)
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explores vertices level by level using a FIFO queue. Guarantees the path with the minimum number of edge hops.
              </p>

              <div className="mt-4 pt-3 border-t text-xs space-y-2" style={{ borderColor: 'var(--border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Data structure:</span>
                  <span className="font-mono font-medium">std::queue</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Optimization:</span>
                  <span className="font-medium text-[var(--primary-action)]">Minimum edge hops</span>
                </div>
              </div>
            </div>

            {/* Depth-First Search Card */}
            <div
              className="p-6 rounded-xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="text-base font-heading font-[700] tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
                  Depth-First Search
                </h3>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded border font-medium"
                  style={{
                    backgroundColor: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  O(V + E)
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explores as deep as possible along each branch using an explicit LIFO stack, visualizing discovery order and backtracking.
              </p>

              <div className="mt-4 pt-3 border-t text-xs space-y-2" style={{ borderColor: 'var(--border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Data structure:</span>
                  <span className="font-mono font-medium">Explicit LIFO stack</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Focus:</span>
                  <span className="font-medium text-[var(--primary-action)]">Traversal & backtracking</span>
                </div>
              </div>
            </div>

            {/* Dijkstra’s Algorithm Card */}
            <div
              className="p-6 rounded-xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="text-base font-heading font-[700] tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
                  Dijkstra’s Algorithm
                </h3>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded border font-medium"
                  style={{
                    backgroundColor: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  O((V + E) log V)
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Greedily settles vertices in order of lowest tentative distance using a min-heap priority queue for non-negative edge weights.
              </p>

              <div className="mt-4 pt-3 border-t text-xs space-y-2" style={{ borderColor: 'var(--border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Data structure:</span>
                  <span className="font-mono font-medium">std::priority_queue</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Optimization:</span>
                  <span className="font-medium text-[var(--primary-action)]">Minimum weight (w ≥ 0)</span>
                </div>
              </div>
            </div>

            {/* Floyd–Warshall Card */}
            <div
              className="p-6 rounded-xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <h3 className="text-base font-heading font-[700] tracking-[-0.015em]" style={{ color: 'var(--text-primary)' }}>
                  Floyd–Warshall
                </h3>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded border font-medium"
                  style={{
                    backgroundColor: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  O(V³)
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Dynamic programming all-pairs shortest path algorithm. Supports negative edge weights and detects negative-weight cycles.
              </p>

              <div className="mt-4 pt-3 border-t text-xs space-y-2" style={{ borderColor: 'var(--border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Data structure:</span>
                  <span className="font-mono font-medium">V × V Distance Matrix</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-muted)' }}>Optimization:</span>
                  <span className="font-medium text-[var(--primary-action)]">All-pairs shortest paths</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
