<div align="center">

# PathScope

### Interactive Graph Algorithm Visualizer

**A focused DAA laboratory powered by a canonical C++17 engine, WebAssembly, React, and TypeScript.**

[![CI](https://github.com/abhijeetnardele24-hash/PathScope-Algorithm-Visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/abhijeetnardele24-hash/PathScope-Algorithm-Visualizer/actions/workflows/ci.yml)
![C++17](https://img.shields.io/badge/C%2B%2B-17-315C4B?style=flat-square)
![WebAssembly](https://img.shields.io/badge/WebAssembly-Emscripten-654FF0?style=flat-square)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square)

Build a directed or undirected graph, execute one of four algorithms, and replay every internal decision through synchronized graph, pseudocode, data-structure, explanation, and result views.

</div>

![PathScope architecture](docs/assets/pathscope-architecture.svg)

## Table of Contents

- [Why PathScope](#why-pathscope)
- [Project Scope](#project-scope)
- [Architecture](#architecture)
- [Algorithms](#algorithms)
- [Learning Experience](#learning-experience)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Build and Verification](#build-and-verification)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)

## Why PathScope

Traditional algorithm animations often display only a moving result. PathScope is designed to expose the actual execution model:

- the queue, stack, heap, or matrix used by the algorithm;
- the active vertex, edge, or matrix cell;
- the exact relaxation or traversal decision;
- tentative distances and predecessor changes;
- the matching pseudocode line;
- the reconstructed path, cost, and reachability result.

The browser does not contain a second implementation of the algorithms. C++17 is the single source of truth, while React and TypeScript are responsible for graph editing, serialization, playback, accessibility, and presentation.

## Project Scope

PathScope v1.0 intentionally implements **exactly four algorithms**:

1. **Breadth-First Search (BFS)**
2. **Depth-First Search (DFS)**
3. **Dijkstra’s shortest-path algorithm**
4. **Floyd–Warshall all-pairs shortest path**

This selection covers four important DAA models without stretching the project into a generic algorithm platform:

- FIFO breadth-first traversal;
- LIFO depth-first traversal and backtracking;
- greedy single-source weighted relaxation;
- dynamic-programming all-pairs relaxation.

No fifth algorithm or placeholder is exposed.

## Architecture

PathScope uses a strict computation/presentation boundary:

~~~text
Graph Editor
    → TypeScript normalization and JSON serialization
    → Emscripten WebAssembly adapter
    → C++17 validation and algorithm execution
    → Immutable JSON StepSnapshot array
    → TypeScript parsing and playback state
    → Synchronized educational panels
~~~

### Runtime responsibilities

| Layer | Responsibility |
| --- | --- |
| React UI | Graph editing, routing, responsive layouts, accessible controls, and synchronized rendering |
| TypeScript adapter | Input normalization, JSON serialization, WASM invocation, response parsing, and error translation |
| Emscripten/Embind | Stable JSON-in/JSON-out boundary between JavaScript and C++ |
| C++17 engine | Validation, traversal, relaxation, path reconstruction, negative-cycle detection, and snapshot generation |
| Playback controller | Forward/backward navigation, seeking, autoplay, keyboard controls, and speed changes |

### WebAssembly exports

The binding layer in **cpp/src/bindings.cpp** exposes four symmetric functions:

~~~text
run_bfs_wasm(inputJson)
run_dfs_wasm(inputJson)
run_dijkstra_wasm(inputJson)
run_floyd_warshall_wasm(inputJson)
~~~

Each call receives a serialized graph and returns an ordered array of immutable execution snapshots. Moving backward or seeking through a completed run does not execute the algorithm again.

For module boundaries, data flow, build pipeline, and deployment details, read the full **[Architecture Guide](docs/ARCHITECTURE.md)**.

## Algorithms

| Algorithm | Core structure | Time | Space | Educational focus |
| --- | --- | --- | --- | --- |
| **BFS** | FIFO queue | O(V + E) | O(V) | Levels, visited set, predecessors, and minimum-hop paths |
| **DFS** | Explicit LIFO stack | O(V + E) | O(V) | Discovery order, cycles, active frames, and backtracking |
| **Dijkstra** | Min-heap priority queue | O((V + E) log V) | O(V + E) | Settled set, stale heap entries, relaxation, and minimum-cost paths |
| **Floyd–Warshall** | Distance and next-hop matrices | O(V³) | O(V²) | (k, i, j) transitions, all-pairs paths, and negative-cycle detection |

### Graph rules

- Directed and undirected graphs are supported.
- BFS and DFS interpret every edge as one hop.
- Dijkstra accepts finite non-negative edge weights only.
- Floyd–Warshall accepts negative weights and reports negative cycles.
- Disconnected and cyclic graphs are supported.
- Empty graphs, missing endpoints, self-loops, duplicate/parallel edges, and non-finite weights are rejected.

Validation is performed in both the interface and C++ engine. The C++ checks remain authoritative.

## Learning Experience

### Interactive graph workbench

- Add, remove, and reposition vertices.
- Connect vertices and edit numeric edge weights.
- Toggle between directed and undirected graphs.
- Choose source and destination vertices.
- Load curated scenarios or import a validated JSON graph.

### Synchronized execution views

- **Canvas:** active, discovered, settled, frontier, and optimal-path states.
- **Pseudocode:** the line corresponding to the current snapshot.
- **Data:** queue, stack, priority queue, distance table, or matrices.
- **Explanation:** a plain-language description of the current decision.
- **Result:** final path, cost, hops, reachability, or negative-cycle status.

### Playback controls

- Play and pause
- Previous and next snapshot
- Restart and jump to start/end
- Seek through the snapshot timeline
- Speeds from 0.5x to 3x
- Space, ArrowLeft, ArrowRight, Home, and End keyboard controls

### Presets

1. BFS minimum-hop example
2. DFS traversal and backtracking
3. BFS versus Dijkstra trade-off
4. Textbook Dijkstra weighted graph
5. Disconnected graph
6. Floyd–Warshall directed matrix with a negative edge

### Comparison modes

- BFS versus DFS
- BFS versus Dijkstra
- Dijkstra versus Floyd–Warshall

Compatibility checks prevent comparisons that would be misleading for the selected graph.

### Persistence and accessibility

- Validated JSON import and export
- Recent-graph restoration through localStorage
- Warm beige light theme and neutral dark theme
- Visible focus states and semantic labels
- Reduced-motion support
- Responsive desktop, tablet, and mobile layouts

The homepage includes a lightweight SVG Dijkstra teaching loop. It does not repeatedly execute WebAssembly; the full visualizer always runs the C++ engine.

## Technology Stack

| Area | Technology |
| --- | --- |
| Algorithm engine | C++17 |
| Browser bridge | Emscripten and Embind |
| Frontend | React 19 and TypeScript 6 |
| Build system | Vite 8 |
| Graph canvas | React Flow |
| Styling | Tailwind CSS utilities, CSS variables, and local font packages |
| Icons | Lucide React |
| Unit/integration tests | Native C++ test runner and Vitest |
| Browser tests | Playwright |
| Static analysis | Oxlint and TypeScript project compilation |
| CI/CD | GitHub Actions and Vercel configuration |

## Project Structure

~~~text
PathScope-Algorithm-Visualizer/
├── .github/
│   └── workflows/
│       └── ci.yml
├── cpp/
│   ├── include/             # Graph, shared types, and algorithm interfaces
│   ├── src/                 # BFS, DFS, Dijkstra, Floyd–Warshall, Embind
│   ├── tests/               # Native C++ algorithm tests
│   └── CMakeLists.txt
├── docs/
│   ├── assets/
│   │   └── pathscope-architecture.svg
│   └── ARCHITECTURE.md
├── e2e/
│   └── visualizer.spec.ts
├── public/
├── scripts/
│   ├── build-wasm.js
│   └── test-cpp.js
├── src/
│   ├── components/          # Canvas, navigation, panels, playback, and UI
│   ├── data/                # Algorithm metadata and graph presets
│   ├── hooks/               # Snapshot playback controller
│   ├── pages/               # Home, visualizer, comparison, and about
│   ├── tests/               # Unit, integration, smoke, and UI tests
│   ├── types/               # Graph and snapshot contracts
│   ├── utils/               # Graph helpers and persistence
│   └── wasm/
│       ├── algorithmEngine.ts
│       └── generated/       # Prebuilt JavaScript/WASM artifacts
├── package.json
├── playwright.config.ts
├── vercel.json
└── vite.config.ts
~~~

## Quick Start

### Prerequisites

- Node.js 20 or newer
- npm

The generated WebAssembly module is committed, so Emscripten is not required for ordinary frontend development.

~~~bash
git clone https://github.com/abhijeetnardele24-hash/PathScope-Algorithm-Visualizer.git
cd PathScope-Algorithm-Visualizer
npm ci
npm run dev
~~~

Open the URL printed by Vite, normally **http://localhost:5173**.

### Optional native and WebAssembly tools

- Install a C++17 compiler such as g++ to run native engine tests.
- Install the Emscripten SDK and make emcc available on PATH to rebuild the WebAssembly module or run the complete production build.
- Install the Playwright Chromium browser before the first E2E run:

~~~bash
npx playwright install chromium
~~~

## Build and Verification

The current release was verified with:

- **40/40** native C++ tests
- **54/54** Vitest tests across 10 test files
- **14/14** Playwright Chromium journeys
- **0** lint errors or warnings
- successful TypeScript project compilation
- successful Emscripten and Vite production build

### Commands

~~~bash
# Start development server
npm run dev

# Native C++ engine tests (requires g++)
npm run test:cpp

# Native C++ and Vitest suites
npm test

# Frontend tests only
npx vitest run

# Static analysis and type checking
npm run lint
npx tsc -b

# Rebuild WebAssembly, compile TypeScript, and bundle production assets
npm run build

# Browser journeys on an isolated local server
npm run test:e2e
~~~

### CI pipeline

The workflow in **.github/workflows/ci.yml** installs the required toolchains and verifies:

1. native C++ algorithm behavior;
2. frontend unit and integration behavior;
3. lint and TypeScript correctness;
4. production bundling;
5. complete Chromium E2E journeys.

## Deployment

PathScope is a static single-page application. The **vercel.json** configuration uses:

- build command: **npm run build**
- output directory: **dist**
- SPA rewrite: all application routes fall back to **index.html**

No backend process, database, API key, or runtime secret is required.

## Known Limitations

- Self-loops and duplicate/parallel edges are intentionally rejected.
- Floyd–Warshall produces O(V³) snapshots and is best demonstrated on small or medium graphs.
- Recent graphs are stored only in the active browser through localStorage.
- The project has no accounts, backend, or cloud synchronization.
- The four-algorithm boundary is intentional; additional algorithms are outside the v1.0 scope.

---

<div align="center">
  <strong>PathScope turns algorithm state into visible, replayable evidence.</strong>
</div>
