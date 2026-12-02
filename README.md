# PathScope

PathScope is a focused Design and Analysis of Algorithms (DAA) educational visualizer built with **React 19, TypeScript, Tailwind CSS, React Flow, and a C++17 WebAssembly algorithm engine**. It allows students and instructors to build directed or undirected graphs, run step-by-step pathfinding and traversal algorithms, and inspect every decision as synchronized graph states, pseudocode lines, data structures, and plain-language explanations.

## Scope: Exactly Four Core Algorithms

The completed PathScope v1.0.0 release intentionally implements **exactly four** foundational algorithms:

1. **Breadth-First Search (BFS)** — Level-order traversal using a FIFO queue (`std::queue`), guaranteeing minimum-hop paths on unweighted/unit-cost graphs.
2. **Depth-First Search (DFS)** — Branch-first traversal using an explicit LIFO stack, demonstrating discovery order, cycle safety, and explicit backtracking.
3. **Dijkstra’s Shortest Path** — Greedy single-source shortest path using a min-heap priority queue (`std::priority_queue`), guaranteeing minimum-cost paths for non-negative edge weights ($w \ge 0$).
4. **Floyd–Warshall All-Pairs Shortest Path** — Dynamic programming algorithm computing shortest paths between all pairs of vertices in $O(V^3)$, supporting negative edge weights and detecting negative-weight cycles.

### Why These Four Algorithms Were Selected

Together, these four algorithms cover the core progression of DAA graph theory:
- **BFS vs. DFS** contrasts breadth-first (FIFO queue, minimum hops) against depth-first (LIFO stack, backtracking) traversal behavior.
- **BFS vs. Dijkstra** demonstrates why minimum-hop paths differ from minimum-weight paths when edge weights vary.
- **Dijkstra vs. Floyd–Warshall** contrasts greedy single-source relaxation ($w \ge 0$) with all-pairs dynamic programming that handles negative edge weights and detects negative cycles.

## Architecture & C++17 Source of Truth

For the complete runtime, module, data-flow, build, and deployment design, see
**[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

All algorithmic decisions—traversal order, queue/stack/heap operations, edge relaxation, predecessor tracking, Floyd–Warshall matrix updates, negative-cycle detection, path reconstruction, and validation—execute natively in **C++17** compiled to **WebAssembly** via Emscripten. No algorithm logic is duplicated in TypeScript.

```text
Graph Editor (React Flow)
  → TypeScript Graph Serialization
  → Emscripten WebAssembly Adapter (src/wasm/algorithmEngine.ts)
  → C++17 Algorithm Engine (bfs.cpp, dfs.cpp, dijkstra.cpp, floyd_warshall.cpp)
  → JSON Execution Snapshots (std::vector<StepSnapshot>)
  → TypeScript Snapshot Parsing
  → Synchronized Educational Visualization & Playback
```

### WebAssembly Exports

`cpp/src/bindings.cpp` exposes four symmetric entry points:
- `run_bfs_wasm(inputJson)`
- `run_dfs_wasm(inputJson)`
- `run_dijkstra_wasm(inputJson)`
- `run_floyd_warshall_wasm(inputJson)`

## Supported Graph Types & Validation

- **Directed and Undirected** graph modes with live directionality toggle and arrow markers.
- **Weighted and Unweighted** interpretation (BFS/DFS treat edges as 1 hop; Dijkstra/Floyd–Warshall use numeric weights).
- **Algorithm-Aware Weight Validation**:
  - Dijkstra rejects negative edge weights ($w < 0$) both in the edge editor modal and in the C++ engine.
  - Floyd–Warshall permits negative edge weights and detects negative-weight cycles ($\text{dist}[v][v] < 0$).
- **Topology Rules**: Supports disconnected and cyclic graphs; rejects self-loops, parallel/duplicate edges, empty graphs, and missing endpoints.

## Features

- **Interactive Graph Canvas**: Add/delete vertices, drag nodes, connect edges, edit edge weights via accessible modal, and toggle Directed/Undirected mode.
- **Six Curated Presets**:
  1. *BFS Minimum-Hop Example*
  2. *DFS Traversal & Backtracking*
  3. *BFS vs Dijkstra Trade-off*
  4. *Textbook Dijkstra Weighted Graph*
  5. *Disconnected Graph*
  6. *Floyd–Warshall Directed Matrix* (with negative edge weight)
- **Algorithm-Specific Data Views**:
  - BFS: FIFO Queue + Visited Set + Hop Distance Table
  - DFS: Explicit LIFO Stack + Discovery Order + Backtracking State
  - Dijkstra: Min-Heap Priority Queue (with stale-entry indicators) + Settled Set + Distance Table
  - Floyd–Warshall: $V \times V$ Distance Matrix (highlighting active $k, i, j$ indices and cell updates) + Next-Hop Matrix
- **Playback & Keyboard Navigation**: Play, Pause, Next/Previous step, Restart, Jump to Start/End (`Home`/`End`), Seek slider, Speed selector (`0.5x`–`3x`), and `Space` / `ArrowLeft` / `ArrowRight` shortcuts.
- **Compatible Comparison Modes** (`/compare`):
  - BFS vs. DFS (traversal behavior)
  - BFS vs. Dijkstra (hop count vs. weighted cost)
  - Dijkstra vs. Floyd–Warshall (selected-pair shortest-path results)
- **JSON Import/Export & LocalStorage Persistence**: Export graphs to `.json`, import validated `.json` graphs, and automatically restore the most recent graph from `localStorage`.
- **Responsive Light & Dark Themes**: Warm beige light theme and neutral dark theme across desktop, tablet, and mobile drawers.

## Algorithm Comparison Table

| Algorithm | Category | Data Structure | Time Complexity | Space Complexity | Negative Weights |
| --- | --- | --- | --- | --- | --- |
| **BFS** | Unweighted Traversal | FIFO Queue (`std::queue`) | $O(V + E)$ | $O(V)$ | Ignored (1 hop/edge) |
| **DFS** | Depth-First Traversal | Explicit LIFO Stack | $O(V + E)$ | $O(V)$ | Ignored (1 hop/edge) |
| **Dijkstra** | Single-Source Shortest Path | Min-Heap (`std::priority_queue`) | $O((V + E) \log V)$ | $O(V + E)$ | Rejected ($w \ge 0$ required) |
| **Floyd–Warshall** | All-Pairs Shortest Path | $V \times V$ Distance & Next Matrix | $O(V^3)$ | $O(V^2)$ | Supported + Cycle Detection |

## Project Structure

```text
├── cpp/
│   ├── include/          # algorithm_types.hpp, graph.hpp, bfs.hpp, dfs.hpp, dijkstra.hpp, floyd_warshall.hpp
│   ├── src/              # bfs.cpp, dfs.cpp, dijkstra.cpp, floyd_warshall.cpp, bindings.cpp
│   ├── tests/            # algorithm_tests.cpp (native C++ test suite)
│   └── CMakeLists.txt
├── e2e/                  # Playwright end-to-end browser tests (visualizer.spec.ts)
├── scripts/              # build-wasm.js, test-cpp.js
├── src/
│   ├── components/       # Canvas, InfoPanel, Navigation, Playback, Sidebar, UI
│   ├── data/             # algorithmsInfo.ts, presetGraphs.ts
│   ├── hooks/            # useAlgorithmPlayback.ts
│   ├── pages/            # HomePage, VisualizerPage, ComparisonPage, AboutPage
│   ├── tests/            # Vitest unit & WASM integration tests
│   ├── types/            # graph.ts
│   ├── utils/            # graphHelpers.ts, graphPersistence.ts
│   └── wasm/             # algorithmEngine.ts & generated WASM artifacts
├── .github/workflows/ci.yml
├── playwright.config.ts
├── vercel.json
└── package.json
```

## Setup & Local Development

### Prerequisites

- **Node.js** 20+ and **npm**
- **g++** (C++17 compiler) for native C++ tests
- **Emscripten SDK (`emcc`)** for rebuilding WebAssembly (pre-built WASM artifacts are committed in `src/wasm/generated/` for immediate frontend development)

### Install & Run

```bash
npm install
npm run dev
```

## Build & Test Commands

Verified suite counts: **40 native C++ tests**, **54 Vitest tests**, **14 Playwright E2E tests**, **0 lint errors/warnings**.

```bash
# 1. Run native C++17 unit tests
npm run test:cpp

# 2. Run Vitest unit & WASM integration tests
npx vitest run

# 3. Run both C++ and Vitest suites
npm test

# 4. Lint and TypeScript typecheck
npm run lint
npx tsc -b

# 5. Rebuild WebAssembly + TypeScript + Vite production bundle
npm run build

# 6. Run Playwright E2E browser tests (starts isolated Vite server on port 4174)
npm run test:e2e
```

## Demo & Verification Walkthrough

1. Open `/visualizer`, select **Breadth-First Search**, and load **BFS vs Dijkstra Trade-off** to see the 1-hop path (`A → D`, cost 18).
2. Switch to **Dijkstra's Algorithm** on the same graph to see the min-heap settle `A → B → C → D` (3 hops, cost 7).
3. Switch to **Depth-First Search**, load **DFS Traversal & Backtracking**, and inspect the **Data** tab to watch the LIFO stack push and backtrack.
4. Switch to **Floyd–Warshall**, load **Floyd–Warshall Directed Matrix**, and inspect the **Matrix** tab to step through $(k, i, j)$ updates across negative edge weights.
5. Visit `/compare` to compare any compatible algorithm pair side by side.

## Deployment

A reproducible SPA deployment configuration is provided in `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`, with client-side router rewrites to `/index.html`).

## Known Limitations

- Self-loops and parallel/duplicate edges are rejected by design to keep graph visualization and adjacency semantics unambiguous.
- Floyd–Warshall has $O(V^3)$ step growth; for educational clarity, the interactive canvas is best suited for small-to-medium graphs (up to ~12 vertices).
- LocalStorage persistence stores the most recent graph in the active browser only (no cloud sync or backend).
