#include "dfs.hpp"
#include <unordered_set>
#include <map>
#include <algorithm>
#include <cmath>
#include <limits>
#include <sstream>

namespace pathscope {

struct DfsFrame {
    std::string nodeId;
    size_t nextEdgeIdx = 0;
};

static std::vector<DataStructureItem> extractStackItems(
    const std::vector<DfsFrame>& stack,
    const std::map<std::string, std::string>& labelMap,
    const std::map<std::string, double>& distances
) {
    std::vector<DataStructureItem> items;
    // Present top of stack first for immediate educational clarity
    for (auto it = stack.rbegin(); it != stack.rend(); ++it) {
        const std::string& id = it->nodeId;
        auto lblIt = labelMap.find(id);
        std::string lbl = (lblIt != labelMap.end()) ? lblIt->second : id;
        double d = distances.count(id) ? distances.at(id) : 0.0;
        int depth = std::isinf(d) ? 0 : static_cast<int>(d);
        bool isTop = (it == stack.rbegin());
        std::string extra = (isTop ? "Top · Depth " : "Depth ") + std::to_string(depth);
        items.push_back({id, lbl, static_cast<double>(depth), extra, false});
    }
    return items;
}

std::vector<StepSnapshot> execute_dfs(
    const Graph& graph,
    const std::string& sourceId,
    const std::string& targetId
) {
    std::vector<StepSnapshot> snapshots;

    auto makeInvalidSnapshot = [&](const std::string& errorMsg) {
        StepSnapshot snap;
        snap.stepNumber = 1;
        snap.codeLine = 1;
        snap.operation = "invalid";
        snap.status = "invalid";
        snap.explanation = errorMsg;
        snap.dataStructureType = "stack";
        snapshots.push_back(snap);
        return snapshots;
    };

    // 1. Empty graph validation
    if (graph.nodes.empty()) {
        return makeInvalidSnapshot("Graph contains no vertices. An empty graph cannot be visualized.");
    }

    // 2. Missing source/target specification
    if (sourceId.empty() || targetId.empty()) {
        return makeInvalidSnapshot("Source or target vertex ID was not specified.");
    }

    // 3. Duplicate node IDs validation
    std::unordered_set<std::string> nodeIds;
    for (const auto& node : graph.nodes) {
        if (nodeIds.count(node.id)) {
            return makeInvalidSnapshot("Duplicate vertex ID '" + node.id + "' detected in graph.");
        }
        nodeIds.insert(node.id);
    }

    // 4. Source and target existence
    if (nodeIds.find(sourceId) == nodeIds.end() || nodeIds.find(targetId) == nodeIds.end()) {
        return makeInvalidSnapshot("Source or destination vertex does not exist in the graph.");
    }

    // 5. Edge validation: invalid endpoints, self-loops, duplicate edges, non-finite weights
    std::map<std::pair<std::string, std::string>, int> edgePairs;
    for (const auto& edge : graph.edges) {
        if (nodeIds.find(edge.source) == nodeIds.end() || nodeIds.find(edge.target) == nodeIds.end()) {
            return makeInvalidSnapshot("Edge '" + edge.id + "' references non-existent vertex endpoint.");
        }
        if (edge.source == edge.target) {
            return makeInvalidSnapshot("Self-loop detected on vertex '" + edge.source + "'. Self-loops are not permitted.");
        }
        if (std::isnan(edge.weight) || std::isinf(edge.weight)) {
            return makeInvalidSnapshot("Edge '" + edge.id + "' has non-finite weight.");
        }

        std::string u = edge.source;
        std::string v = edge.target;
        if (!graph.isDirected && u > v) {
            std::swap(u, v);
        }
        auto pairKey = std::make_pair(u, v);
        if (edgePairs[pairKey] > 0) {
            return makeInvalidSnapshot("Duplicate edge between '" + edge.source + "' and '" + edge.target + "' detected. Parallel edges are not permitted.");
        }
        edgePairs[pairKey]++;
    }

    auto labelMap = graph.getNodeLabelMap();
    auto adj = graph.buildAdjacencyList();
    std::string sourceLabel = labelMap[sourceId];
    std::string targetLabel = labelMap[targetId];
    std::string edgeArrow = graph.isDirected ? " → " : " ↔ ";

    std::vector<DfsFrame> stack;
    std::unordered_set<std::string> visitedSet;
    std::vector<std::string> visitedOrder;
    std::vector<std::string> visitedEdges;
    std::map<std::string, double> distances;
    std::map<std::string, std::string> predecessors;
    std::map<std::string, std::string> predecessorEdgeIds;
    std::vector<std::string> traversalOrder;

    constexpr double INF = std::numeric_limits<double>::infinity();
    for (const auto& node : graph.nodes) {
        distances[node.id] = INF;
        predecessors[node.id] = "";
        predecessorEdgeIds[node.id] = "";
    }

    int stepCount = 0;

    auto recordSnapshot = [&](
        int codeLine,
        const std::string& operation,
        const std::string& explanation,
        const std::string& current,
        const std::string& activeVertex,
        bool hasEdge,
        const EdgeRef& edgeRef,
        const std::string& inspectedEdgeId,
        const std::string& status,
        std::optional<double> prevDist,
        std::optional<double> candDist,
        std::optional<double> updDist,
        std::optional<double> edgeWeight,
        bool distUpdated,
        const std::vector<DataStructureItem>& sBefore,
        const std::vector<DataStructureItem>& sAfter,
        std::optional<int> depthLevel,
        const std::vector<std::string>& pathNodes = {},
        const std::vector<std::string>& pathEdges = {},
        double cost = 0.0,
        int hops = 0
    ) {
        StepSnapshot s;
        s.stepNumber = ++stepCount;
        s.codeLine = codeLine;
        s.operation = operation;
        s.explanation = explanation;
        s.currentNode = current;
        s.activeVertex = activeVertex;
        s.inspectedEdgeId = inspectedEdgeId;
        s.hasCurrentEdge = hasEdge;
        s.currentEdge = edgeRef;

        s.visitedNodes = visitedOrder;
        s.visitedEdges = visitedEdges;

        std::vector<std::string> frontier;
        for (const auto& f : stack) {
            frontier.push_back(f.nodeId);
        }
        s.frontierNodes = frontier;
        s.settledNodes = visitedOrder;

        s.pathNodes = pathNodes;
        s.pathEdges = pathEdges;

        s.distances = distances;
        s.predecessors = predecessors;
        s.predecessorEdgeIds = predecessorEdgeIds;
        s.traversalOrder = traversalOrder;

        s.previousDistance = prevDist;
        s.candidateDistance = candDist;
        s.updatedDistance = updDist;
        s.edgeWeight = edgeWeight;
        s.distanceUpdated = distUpdated;

        s.dataStructureType = "stack";
        s.dataStructureItems = extractStackItems(stack, labelMap, distances);
        s.queueOrHeapBefore = sBefore;
        s.queueOrHeapAfter = sAfter;
        s.bfsLevel = depthLevel;

        s.status = status;
        s.totalCost = cost;
        s.hopCount = hops;

        snapshots.push_back(s);
    };

    // Step 1: Initialization
    auto sBeforeInit = extractStackItems(stack, labelMap, distances);
    stack.push_back({sourceId, 0});
    visitedSet.insert(sourceId);
    visitedOrder.push_back(sourceId);
    traversalOrder.push_back(sourceId);
    distances[sourceId] = 0.0;
    auto sAfterInit = extractStackItems(stack, labelMap, distances);

    recordSnapshot(
        4,
        "initialize",
        "Initialize DFS: Mark source vertex '" + sourceLabel + "' as visited (Depth 0) and push it onto the explicit LIFO stack.",
        sourceId,
        sourceId,
        false,
        {"", ""},
        "",
        "running",
        std::nullopt,
        0.0,
        0.0,
        std::nullopt,
        true,
        sBeforeInit,
        sAfterInit,
        0
    );

    if (sourceId == targetId) {
        recordSnapshot(
            7,
            "complete",
            "Source '" + sourceLabel + "' is the destination! DFS completes trivially with 0 hops.",
            sourceId,
            sourceId,
            false,
            {"", ""},
            "",
            "found",
            0.0,
            0.0,
            0.0,
            std::nullopt,
            false,
            sAfterInit,
            sAfterInit,
            0,
            {sourceId},
            {},
            0.0,
            0
        );
        return snapshots;
    }

    bool found = false;

    while (!stack.empty()) {
        DfsFrame& topFrame = stack.back();
        std::string current = topFrame.nodeId;
        std::string currentLbl = labelMap[current];
        int currentDepth = static_cast<int>(distances[current]);
        const auto& neighbors = adj[current];

        if (topFrame.nextEdgeIdx < neighbors.size()) {
            const AdjacencyEdge& edge = neighbors[topFrame.nextEdgeIdx++];
            std::string nbr = edge.target;
            std::string nbrLbl = labelMap[nbr];
            std::string edgeId = edge.edgeId;

            auto currentStack = extractStackItems(stack, labelMap, distances);

            recordSnapshot(
                8,
                "inspect-edge",
                "From stack top '" + currentLbl + "' (Depth " + std::to_string(currentDepth) +
                    "), inspect neighbor '" + nbrLbl + "' via edge (" + currentLbl + edgeArrow + nbrLbl + ").",
                current,
                nbr,
                true,
                {current, nbr},
                edgeId,
                "running",
                distances[nbr],
                distances[current] + 1.0,
                distances[nbr],
                edge.weight,
                false,
                currentStack,
                currentStack,
                currentDepth
            );

            if (visitedSet.find(nbr) == visitedSet.end()) {
                visitedSet.insert(nbr);
                visitedOrder.push_back(nbr);
                traversalOrder.push_back(nbr);
                visitedEdges.push_back(edgeId);
                predecessors[nbr] = current;
                predecessorEdgeIds[nbr] = edgeId;
                double oldDist = distances[nbr];
                double newDist = distances[current] + 1.0;
                distances[nbr] = newDist;
                int nbrDepth = static_cast<int>(newDist);

                auto sBeforePush = extractStackItems(stack, labelMap, distances);
                stack.push_back({nbr, 0});
                auto sAfterPush = extractStackItems(stack, labelMap, distances);

                recordSnapshot(
                    12,
                    "push",
                    "Vertex '" + nbrLbl + "' is unvisited! Discover at Depth " + std::to_string(nbrDepth) +
                        ", record predecessor '" + currentLbl + "', and push '" + nbrLbl + "' onto the stack.",
                    nbr,
                    nbr,
                    true,
                    {current, nbr},
                    edgeId,
                    "running",
                    oldDist,
                    newDist,
                    newDist,
                    edge.weight,
                    true,
                    sBeforePush,
                    sAfterPush,
                    nbrDepth
                );

                if (nbr == targetId) {
                    found = true;
                    break;
                }
            } else {
                recordSnapshot(
                    9,
                    "skip-edge",
                    "Vertex '" + nbrLbl + "' was already visited (Depth " +
                        std::to_string(static_cast<int>(distances[nbr])) + "). Skip edge to prevent cycles.",
                    current,
                    nbr,
                    true,
                    {current, nbr},
                    edgeId,
                    "running",
                    distances[nbr],
                    distances[current] + 1.0,
                    distances[nbr],
                    edge.weight,
                    false,
                    currentStack,
                    currentStack,
                    currentDepth
                );
            }
        } else {
            // All outgoing edges of `current` have been explored -> pop / backtrack
            auto sBeforePop = extractStackItems(stack, labelMap, distances);
            stack.pop_back();
            auto sAfterPop = extractStackItems(stack, labelMap, distances);

            if (!stack.empty()) {
                std::string parentId = stack.back().nodeId;
                std::string parentLbl = labelMap[parentId];
                int parentDepth = static_cast<int>(distances[parentId]);
                recordSnapshot(
                    13,
                    "backtrack",
                    "All neighbors of '" + currentLbl + "' have been explored. Pop '" + currentLbl +
                        "' from stack and backtrack to '" + parentLbl + "' (Depth " + std::to_string(parentDepth) + ").",
                    parentId,
                    current,
                    false,
                    {"", ""},
                    "",
                    "running",
                    std::nullopt,
                    std::nullopt,
                    std::nullopt,
                    std::nullopt,
                    false,
                    sBeforePop,
                    sAfterPop,
                    parentDepth
                );
            } else {
                recordSnapshot(
                    13,
                    "pop",
                    "All neighbors of '" + currentLbl + "' have been explored. Pop '" + currentLbl +
                        "'; stack is now empty.",
                    current,
                    current,
                    false,
                    {"", ""},
                    "",
                    "running",
                    std::nullopt,
                    std::nullopt,
                    std::nullopt,
                    std::nullopt,
                    false,
                    sBeforePop,
                    sAfterPop,
                    currentDepth
                );
            }
        }
    }

    if (found) {
        std::vector<std::string> pathNodes;
        std::vector<std::string> pathEdges;
        std::string curr = targetId;
        std::vector<std::pair<std::string, std::string>> traceSteps;

        while (!curr.empty()) {
            pathNodes.push_back(curr);
            if (curr == sourceId) break;
            std::string edgeId = predecessorEdgeIds[curr];
            if (!edgeId.empty()) {
                pathEdges.push_back(edgeId);
            }
            std::string pred = predecessors[curr];
            traceSteps.push_back({curr, pred});
            curr = pred;
        }

        std::reverse(pathNodes.begin(), pathNodes.end());
        std::reverse(pathEdges.begin(), pathEdges.end());

        double totalCost = 0.0;
        for (const auto& eid : pathEdges) {
            for (const auto& e : graph.edges) {
                if (e.id == eid) {
                    totalCost += e.weight;
                    break;
                }
            }
        }
        int hopCount = static_cast<int>(pathEdges.size());
        auto currentStack = extractStackItems(stack, labelMap, distances);

        std::vector<std::string> animNodes;
        std::vector<std::string> animEdges;
        for (const auto& step : traceSteps) {
            std::string nodeU = step.first;
            std::string nodeV = step.second;
            std::string edgeId = predecessorEdgeIds[nodeU];
            animNodes.push_back(nodeU);
            if (!edgeId.empty()) animEdges.push_back(edgeId);

            recordSnapshot(
                7,
                "reconstruct-path",
                "Trace DFS predecessor from '" + labelMap[nodeU] + "' back to '" + labelMap[nodeV] + "'.",
                nodeV,
                nodeU,
                !edgeId.empty(),
                {nodeV, nodeU},
                edgeId,
                "running",
                std::nullopt,
                std::nullopt,
                std::nullopt,
                std::nullopt,
                false,
                currentStack,
                currentStack,
                static_cast<int>(distances[targetId]),
                animNodes,
                animEdges,
                totalCost,
                hopCount
            );
        }

        std::ostringstream pathStr;
        for (size_t i = 0; i < pathNodes.size(); ++i) {
            if (i > 0) pathStr << " → ";
            pathStr << labelMap[pathNodes[i]];
        }

        recordSnapshot(
            7,
            "complete",
            "Target '" + targetLabel + "' reached via DFS! Discovered path: " + pathStr.str() +
                " (" + std::to_string(hopCount) + " hops, total weight " + std::to_string(static_cast<long long>(totalCost)) +
                "). Note: DFS does not guarantee minimum hops or minimum weight.",
            targetId,
            targetId,
            false,
            {"", ""},
            "",
            "found",
            distances[targetId],
            distances[targetId],
            distances[targetId],
            std::nullopt,
            false,
            currentStack,
            currentStack,
            static_cast<int>(distances[targetId]),
            pathNodes,
            pathEdges,
            totalCost,
            hopCount
        );
    } else {
        auto emptyStack = extractStackItems(stack, labelMap, distances);
        recordSnapshot(
            14,
            "unreachable",
            "Stack exhausted! Destination '" + targetLabel + "' is unreachable from '" + sourceLabel + "'.",
            "",
            "",
            false,
            {"", ""},
            "",
            "unreachable",
            std::nullopt,
            std::nullopt,
            std::nullopt,
            std::nullopt,
            false,
            emptyStack,
            emptyStack,
            std::nullopt
        );
    }

    return snapshots;
}

} // namespace pathscope
