#pragma once

#include "graph.hpp"
#include "algorithm_types.hpp"
#include <vector>
#include <string>

namespace pathscope {

/**
 * Execute Floyd-Warshall All-Pairs Shortest Path in C++.
 * Supports positive, zero, and negative edge weights, detects negative-weight cycles,
 * and reconstructs the selected source-to-destination shortest path.
 */
std::vector<StepSnapshot> execute_floyd_warshall(
    const Graph& graph,
    const std::string& sourceId,
    const std::string& targetId
);

} // namespace pathscope
