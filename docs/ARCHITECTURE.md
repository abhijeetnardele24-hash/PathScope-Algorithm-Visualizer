# PathScope Architecture

This document describes the production architecture of PathScope v1.0.0. The application intentionally exposes exactly four graph algorithms: Breadth-First Search, Depth-First Search, Dijkstra's shortest path, and Floyd–Warshall all-pairs shortest path.

![PathScope architecture](assets/pathscope-architecture.svg)

## Architectural Principles

- **C++17 is the algorithmic source of truth.** Traversal, relaxation, validation, path reconstruction, matrix updates, and snapshot generation are not reimplemented in TypeScript.
- **The browser is a presentation and orchestration layer.** React owns editing, routing, playback state, accessibility, and visualization.
- **Execution is deterministic and replayable.** Each algorithm returns immutable snapshots that can be moved forward or backward without rerunning the engine.
- **The scope remains intentionally bounded.** There is no backend, account system, cloud database, or fifth algorithm.

## Runtime Pipeline

```mermaid
flowchart LR
    A[Graph Editor\nReact Flow] --> B[Graph Serialization\nTypeScript]
    B --> C[WebAssembly Adapter\nalgorithmEngine.ts]
    C --> D[C++17 Engine\nBFS · DFS · Dijkstra · Floyd–Warshall]
    D --> E[JSON StepSnapshot Array]
    E --> F[Playback Controller]
    F --> G[Canvas]
    F --> H[Pseudocode]
    F --> I[Data Structures]
    F --> J[Explanation and Result]
```

1. The user creates or loads a graph in the React interface.
2. TypeScript serializes vertices, edges, graph direction, source, and target into JSON.
3. The WebAssembly adapter calls one of four Embind exports.
4. C++ validates the input and executes the selected algorithm.
5. The engine returns an ordered JSON array of immutable `StepSnapshot` records.
6. React parses the snapshots once and synchronizes every educational panel to the active step.

## Module Boundaries

```mermaid
flowchart TB
    subgraph UI[React and TypeScript]
        Pages[Pages and Router]
        Editor[Graph Editor]
        Playback[Playback Hook]
        Panels[Canvas · Data · Pseudocode · Results]
        Persistence[JSON Import/Export · localStorage]
        Pages --> Editor
        Editor --> Playback
        Playback --> Panels
        Editor <--> Persistence
    end

    subgraph Bridge[WebAssembly Boundary]
        Adapter[algorithmEngine.ts]
        Bindings[bindings.cpp / Embind]
        Adapter <--> Bindings
    end

    subgraph Core[C++17 Core]
        Graph[Graph and Validation]
        BFS[BFS]
        DFS[DFS]
        Dijkstra[Dijkstra]
        Floyd[Floyd–Warshall]
        Snapshot[StepSnapshot Model]
        Graph --> BFS
        Graph --> DFS
        Graph --> Dijkstra
        Graph --> Floyd
        BFS --> Snapshot
        DFS --> Snapshot
        Dijkstra --> Snapshot
        Floyd --> Snapshot
    end

    Playback --> Adapter
    Bindings --> Graph
```

## C++17 Algorithm Engine

The core lives under `cpp/`:

- `cpp/include/` defines the graph, algorithm contracts, shared types, and snapshot model.
- `cpp/src/bfs.cpp` implements FIFO level-order traversal and minimum-hop reconstruction.
- `cpp/src/dfs.cpp` implements explicit-stack traversal and backtracking snapshots.
- `cpp/src/dijkstra.cpp` implements min-heap relaxation for non-negative weights.
- `cpp/src/floyd_warshall.cpp` implements all-pairs dynamic programming, next-hop reconstruction, and negative-cycle detection.
- `cpp/src/bindings.cpp` exposes the four JSON-in/JSON-out WebAssembly entry points.
- `cpp/tests/algorithm_tests.cpp` verifies the native engine independently of the browser.

## WebAssembly Contract

The binding layer exports:

```text
run_bfs_wasm(inputJson)
run_dfs_wasm(inputJson)
run_dijkstra_wasm(inputJson)
run_floyd_warshall_wasm(inputJson)
```

The request contains the normalized graph and selected endpoints. The response is an ordered array of snapshots containing the active vertex or matrix cell, inspected edge, algorithm-specific data structure, distances, predecessors, explanation text, and completion state.

## Frontend State and Playback

`src/wasm/algorithmEngine.ts` is the only frontend boundary to the C++ engine. `useAlgorithmPlayback.ts` owns the active snapshot index, autoplay timer, seek operations, speed, and keyboard controls. The visual panels consume the same active snapshot, preventing the graph, pseudocode, explanation, and data-structure views from drifting out of sync.

The home-page preview is deliberately independent of the engine. It is a lightweight fixed SVG teaching loop used only as a visual introduction; the interactive visualizer always uses snapshots returned by C++ WebAssembly.

## Persistence and Validation

Graphs can be imported or exported as JSON and the most recent valid graph is restored from `localStorage`. Validation is performed at both boundaries:

- The interface provides immediate, algorithm-aware feedback.
- The C++ engine rejects malformed graphs, missing endpoints, duplicate edges, self-loops, non-finite weights, and negative Dijkstra weights.
- Floyd–Warshall permits negative edges and reports negative cycles.

## Build and Verification Pipeline

```mermaid
flowchart LR
    Commit --> CppTests[Native C++ Tests]
    Commit --> Lint[Oxlint]
    Commit --> Unit[Vitest]
    Commit --> E2E[Playwright]
    CppTests --> Build[WASM + TypeScript + Vite Build]
    Lint --> Build
    Unit --> Build
    E2E --> Build
    Build --> Artifact[Static dist/ Artifact]
```

The production build runs the Emscripten build, TypeScript project compilation, and Vite bundling. GitHub Actions repeats the native C++ tests, frontend tests, lint checks, browser journeys, and production build.

## Deployment

PathScope is a static single-page application. `vercel.json` builds the project with `npm run build`, publishes `dist/`, and rewrites client-side routes to `index.html`. No server process or runtime secret is required.

## Intentional Constraints

- Exactly four algorithms are exposed.
- Self-loops and parallel edges are rejected.
- Floyd–Warshall visualization is intended for small or medium graphs because snapshot volume grows as `O(V³)`.
- Persistence is local to the browser.
- The application contains no authentication, backend API, or cloud synchronization.
