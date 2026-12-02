#pragma once

#include "graph.hpp"
#include "algorithm_types.hpp"
#include <vector>
#include <string>

namespace pathscope {

/**
 * Execute Depth-First Search (DFS) in C++ using an explicit stack.
 * Emits step-by-step immutable snapshots capturing stack state,
 * discovery order, backtracking, visited nodes, and discovered path.
 */
std::vector<StepSnapshot> execute_dfs(
    const Graph& graph,
    const std::string& sourceId,
    const std::string& targetId
);

} // namespace pathscope
