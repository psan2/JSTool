// Sophisticated graph layout algorithm to minimize line crossings
// Based on the Sugiyama framework for hierarchical graph drawing

import { Ancestor } from "../types";

interface LayoutNode {
  id: string;
  ancestor: Ancestor;
  generation: number;
  position: number; // Horizontal position within generation
  parents: string[]; // Parent IDs
  children: string[]; // Child IDs
}

/**
 * Calculate optimal node positions to minimize line crossings
 */
export function calculateOptimalLayout(ancestors: Ancestor[]): Map<string, number> {
  // Build the graph structure
  const nodes = new Map<string, LayoutNode>();

  ancestors.forEach(ancestor => {
    const children = ancestors
      .filter(a => a.parentIds?.includes(ancestor.id))
      .map(a => a.id);

    nodes.set(ancestor.id, {
      id: ancestor.id,
      ancestor,
      generation: ancestor.generation,
      position: 0,
      parents: ancestor.parentIds || [],
      children,
    });
  });

  // Group by generation
  const generations = new Map<number, LayoutNode[]>();
  nodes.forEach(node => {
    if (!generations.has(node.generation)) {
      generations.set(node.generation, []);
    }
    generations.get(node.generation)!.push(node);
  });

  const sortedGens = Array.from(generations.keys()).sort((a, b) => b - a); // Highest first

  // Initialize positions for top generation
  const topGen = sortedGens[0];
  const topNodes = generations.get(topGen)!;

  // Sort top generation by birth year
  topNodes.sort((a, b) => {
    const aYear = a.ancestor.birth?.date?.year || 0;
    const bYear = b.ancestor.birth?.date?.year || 0;
    if (aYear !== bYear) return aYear - bYear;
    return a.ancestor.createdAt - b.ancestor.createdAt;
  });

  topNodes.forEach((node, index) => {
    node.position = index;
  });

  // Iteratively optimize positions using median heuristic
  const MAX_ITERATIONS = 10;

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    let changed = false;

    // Sweep down: position children based on parents
    for (let i = 1; i < sortedGens.length; i++) {
      const gen = sortedGens[i];
      const genNodes = generations.get(gen)!;

      // Calculate barycenter (average parent position) for each node
      const barycenters = genNodes.map(node => {
        if (node.parents.length === 0) {
          return { node, value: node.position };
        }

        const parentPositions = node.parents
          .map(pid => nodes.get(pid)?.position)
          .filter((p): p is number => p !== undefined);

        if (parentPositions.length === 0) {
          return { node, value: node.position };
        }

        const avg = parentPositions.reduce((sum, p) => sum + p, 0) / parentPositions.length;
        return { node, value: avg };
      });

      // Sort by barycenter
      barycenters.sort((a, b) => a.value - b.value);

      // Update positions
      barycenters.forEach((item, index) => {
        if (item.node.position !== index) {
          changed = true;
          item.node.position = index;
        }
      });
    }

    // Sweep up: adjust parent positions based on children
    for (let i = sortedGens.length - 2; i >= 0; i--) {
      const gen = sortedGens[i];
      const genNodes = generations.get(gen)!;

      // Calculate barycenter (average child position) for each node
      const barycenters = genNodes.map(node => {
        if (node.children.length === 0) {
          return { node, value: node.position };
        }

        const childPositions = node.children
          .map(cid => nodes.get(cid)?.position)
          .filter((p): p is number => p !== undefined);

        if (childPositions.length === 0) {
          return { node, value: node.position };
        }

        const avg = childPositions.reduce((sum, p) => sum + p, 0) / childPositions.length;
        return { node, value: avg };
      });

      // Sort by barycenter
      barycenters.sort((a, b) => a.value - b.value);

      // Update positions
      barycenters.forEach((item, index) => {
        if (item.node.position !== index) {
          changed = true;
          item.node.position = index;
        }
      });
    }

    // If no changes in this iteration, we've converged
    if (!changed) {
      break;
    }
  }

  // Return final positions
  const positions = new Map<string, number>();
  nodes.forEach((node, id) => {
    positions.set(id, node.position);
  });

  return positions;
}

/**
 * Count the number of line crossings in the current layout
 * (Useful for debugging/testing)
 */
export function countCrossings(
  ancestors: Ancestor[],
  positions: Map<string, number>
): number {
  let crossings = 0;

  // Check each pair of parent-child edges
  const edges: Array<{ from: string; to: string; fromPos: number; toPos: number; fromGen: number; toGen: number }> = [];

  ancestors.forEach(ancestor => {
    if (ancestor.parentIds) {
      ancestor.parentIds.forEach(parentId => {
        const parent = ancestors.find(a => a.id === parentId);
        if (parent) {
          const fromPos = positions.get(parentId) ?? 0;
          const toPos = positions.get(ancestor.id) ?? 0;
          edges.push({
            from: parentId,
            to: ancestor.id,
            fromPos,
            toPos,
            fromGen: parent.generation,
            toGen: ancestor.generation,
          });
        }
      });
    }
  });

  // Count crossings between each pair of edges
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const e1 = edges[i];
      const e2 = edges[j];

      // Only check edges between the same two generations
      if (e1.fromGen === e2.fromGen && e1.toGen === e2.toGen) {
        // Check if lines cross
        const cross1 = (e1.fromPos < e2.fromPos && e1.toPos > e2.toPos);
        const cross2 = (e1.fromPos > e2.fromPos && e1.toPos < e2.toPos);

        if (cross1 || cross2) {
          crossings++;
        }
      }
    }
  }

  return crossings;
}
