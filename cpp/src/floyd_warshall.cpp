#include "floyd_warshall.hpp"
#include <unordered_set>
#include <map>
#include <algorithm>
#include <cmath>
#include <limits>
#include <sstream>
#include <iomanip>

namespace pathscope {

static std::string formatFwDist(double d) {
    if (std::isinf(d) || d >= 1e18) return "∞";
    std::ostringstream ss;
    if (d == static_cast<long long>(d)) {
        ss << static_cast<long long>(d);
    } else {
        ss << std::fixed << std::setprecision(2) << d;
    }
    return ss.str();
}

std::vector<StepSnapshot> execute_floyd_warshall(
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
        snap.dataStructureType = "matrix";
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
    // Note: Negative edge weights ARE permitted in Floyd-Warshall!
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
    std::string sourceLabel = labelMap[sourceId];
    std::string targetLabel = labelMap[targetId];

    // Sort node IDs deterministically for matrix ordering
    std::vector<std::string> sortedIds;
    sortedIds.reserve(graph.nodes.size());
    for (const auto& node : graph.nodes) {
        sortedIds.push_back(node.id);
    }
    std::sort(sortedIds.begin(), sortedIds.end());

    const size_t n = sortedIds.size();
    std::map<std::string, size_t> idToIdx;
    for (size_t i = 0; i < n; ++i) {
        idToIdx[sortedIds[i]] = i;
    }

    constexpr double INF = std::numeric_limits<double>::infinity();
    std::vector<std::vector<double>> dist(n, std::vector<double>(n, INF));
    std::vector<std::vector<std::string>> nextHop(n, std::vector<std::string>(n, ""));

    for (size_t i = 0; i < n; ++i) {
        dist[i][i] = 0.0;
        nextHop[i][i] = sortedIds[i];
    }

    for (const auto& edge : graph.edges) {
        size_t u = idToIdx[edge.source];
        size_t v = idToIdx[edge.target];
        if (edge.weight < dist[u][v]) {
            dist[u][v] = edge.weight;
            nextHop[u][v] = edge.target;
        }
        if (!graph.isDirected && edge.weight < dist[v][u]) {
            dist[v][u] = edge.weight;
            nextHop[v][u] = edge.source;
        }
    }

    int stepCount = 0;
    size_t srcIdx = idToIdx[sourceId];
    size_t tgtIdx = idToIdx[targetId];

    auto buildRowDistances = [&]() {
        std::map<std::string, double> row;
        for (size_t j = 0; j < n; ++j) {
            row[sortedIds[j]] = dist[srcIdx][j];
        }
        return row;
    };

    auto recordMatrixSnapshot = [&](
        int codeLine,
        const std::string& operation,
        const std::string& explanation,
        const std::string& kId,
        const std::string& iId,
        const std::string& jId,
        const std::string& status,
        std::optional<double> prevDist,
        std::optional<double> candDist,
        std::optional<double> updDist,
        bool distUpdated,
        bool negCycle = false,
        const std::vector<std::string>& pathNodes = {},
        const std::vector<std::string>& pathEdges = {},
        double totalCost = 0.0,
        int hopCount = 0
    ) {
        StepSnapshot s;
        s.stepNumber = ++stepCount;
        s.codeLine = codeLine;
        s.operation = operation;
        s.explanation = explanation;
        s.currentNode = kId;
        s.activeVertex = iId;
        s.hasCurrentEdge = (!iId.empty() && !jId.empty() && iId != jId);
        if (s.hasCurrentEdge) {
            s.currentEdge = {iId, jId};
            s.inspectedEdgeId = graph.findEdgeId(iId, jId);
        }

        s.distances = buildRowDistances();
        s.previousDistance = prevDist;
        s.candidateDistance = candDist;
        s.updatedDistance = updDist;
        s.distanceUpdated = distUpdated;

        s.dataStructureType = "matrix";
        s.matrixNodeIds = sortedIds;
        s.distanceMatrix = dist;
        s.nextMatrix = nextHop;
        s.floydK = kId;
        s.floydI = iId;
        s.floydJ = jId;
        s.negativeCycleDetected = negCycle;

        s.pathNodes = pathNodes;
        s.pathEdges = pathEdges;
        s.status = status;
        s.totalCost = totalCost;
        s.hopCount = hopCount;

        snapshots.push_back(s);
    };

    // Step 1: Initial distance matrix
    recordMatrixSnapshot(
        2,
        "initialize",
        "Initialize Floyd–Warshall: Set diagonal dist[v][v] = 0, direct edge weights in dist[u][v], and ∞ for non-adjacent pairs.",
        "",
        "",
        "",
        "running",
        std::nullopt,
        std::nullopt,
        std::nullopt,
        false
    );

    // Triple loop over intermediate k, source i, destination j
    for (size_t k = 0; k < n; ++k) {
        std::string kId = sortedIds[k];
        std::string kLbl = labelMap[kId];

        recordMatrixSnapshot(
            4,
            "select-k",
            "Select intermediate vertex k = '" + kLbl + "'. Testing whether paths i → " + kLbl + " → j improve dist[i][j].",
            kId,
            "",
            "",
            "running",
            std::nullopt,
            std::nullopt,
            std::nullopt,
            false
        );

        for (size_t i = 0; i < n; ++i) {
            if (i == k || std::isinf(dist[i][k])) {
                continue;
            }
            std::string iId = sortedIds[i];
            std::string iLbl = labelMap[iId];

            for (size_t j = 0; j < n; ++j) {
                if (j == k || std::isinf(dist[k][j])) {
                    continue;
                }
                std::string jId = sortedIds[j];
                std::string jLbl = labelMap[jId];

                double existing = dist[i][j];
                double candidate = dist[i][k] + dist[k][j];

                if (candidate < existing) {
                    dist[i][j] = candidate;
                    nextHop[i][j] = nextHop[i][k];

                    recordMatrixSnapshot(
                        8,
                        "matrix-update",
                        "Update dist[" + iLbl + "][" + jLbl + "]: path through '" + kLbl + "' gives " +
                            formatFwDist(dist[i][k]) + " + " + formatFwDist(dist[k][j]) + " = " + formatFwDist(candidate) +
                            " < " + formatFwDist(existing) + ".",
                        kId,
                        iId,
                        jId,
                        "running",
                        existing,
                        candidate,
                        candidate,
                        true
                    );
                } else {
                    recordMatrixSnapshot(
                        7,
                        "inspect-cell",
                        "Keep dist[" + iLbl + "][" + jLbl + "] = " + formatFwDist(existing) +
                            " (candidate via '" + kLbl + "' is " + formatFwDist(candidate) + ", not shorter).",
                        kId,
                        iId,
                        jId,
                        "running",
                        existing,
                        candidate,
                        existing,
                        false
                    );
                }
            }
        }
    }

    // Negative-cycle detection: check diagonal dist[v][v] < 0
    for (size_t v = 0; v < n; ++v) {
        if (dist[v][v] < -1e-9) {
            std::string vId = sortedIds[v];
            std::string vLbl = labelMap[vId];
            recordMatrixSnapshot(
                10,
                "negative-cycle",
                "Negative-weight cycle detected! Diagonal entry dist[" + vLbl + "][" + vLbl + "] = " +
                    formatFwDist(dist[v][v]) + " < 0. Shortest paths are undefined.",
                vId,
                vId,
                vId,
                "negative-cycle",
                0.0,
                dist[v][v],
                dist[v][v],
                false,
                true
            );
            return snapshots;
        }
    }

    // Reconstruct selected sourceId -> targetId path using nextHop matrix
    if (std::isinf(dist[srcIdx][tgtIdx])) {
        recordMatrixSnapshot(
            12,
            "unreachable",
            "Floyd–Warshall complete. Destination '" + targetLabel + "' is unreachable from '" + sourceLabel + "' (dist = ∞).",
            "",
            sourceId,
            targetId,
            "unreachable",
            INF,
            INF,
            INF,
            false
        );
        return snapshots;
    }

    std::vector<std::string> pathNodes;
    std::vector<std::string> pathEdges;
    pathNodes.push_back(sourceId);

    size_t curr = srcIdx;
    size_t guard = 0;
    while (curr != tgtIdx && guard <= n) {
        std::string nextId = nextHop[curr][tgtIdx];
        if (nextId.empty()) {
            break;
        }
        std::string edgeId = graph.findEdgeId(sortedIds[curr], nextId);
        if (!edgeId.empty()) {
            pathEdges.push_back(edgeId);
        }
        pathNodes.push_back(nextId);
        curr = idToIdx[nextId];
        guard++;
    }

    double totalCost = dist[srcIdx][tgtIdx];
    int hopCount = static_cast<int>(pathEdges.size());

    std::ostringstream pathStr;
    for (size_t idx = 0; idx < pathNodes.size(); ++idx) {
        if (idx > 0) pathStr << " → ";
        pathStr << labelMap[pathNodes[idx]];
    }

    recordMatrixSnapshot(
        11,
        "complete",
        "Floyd–Warshall complete! All-pairs shortest distances computed. Selected path " +
            pathStr.str() + " has total cost " + formatFwDist(totalCost) +
            " (" + std::to_string(hopCount) + " hops).",
        "",
        sourceId,
        targetId,
        "found",
        totalCost,
        totalCost,
        totalCost,
        false,
        false,
        pathNodes,
        pathEdges,
        totalCost,
        hopCount
    );

    return snapshots;
}

} // namespace pathscope
