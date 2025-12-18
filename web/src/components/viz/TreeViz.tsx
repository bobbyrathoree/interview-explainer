'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TreeNode {
  id: string
  value: string | number
  left?: TreeNode | null
  right?: TreeNode | null
}

interface TreeVizProps {
  root: TreeNode | null | any
  current?: string
  visited?: Set<string> | string[]
  path?: string[]
  highlights?: { nodeIds: string[]; color: string }[]
}

interface PositionedNode {
  node: TreeNode
  x: number
  y: number
  level: number
}

export function TreeViz({
  root,
  current,
  visited = new Set(),
  path = [],
  highlights = [],
}: TreeVizProps) {
  if (!root) {
    return (
      <div className="flex items-center justify-center h-[400px] text-text-muted italic">
        Empty tree
      </div>
    )
  }

  const visitedSet = Array.isArray(visited) ? new Set(visited) : visited

  // Calculate positions for tree layout
  const positionNodes = (
    node: TreeNode | null,
    level: number,
    leftBound: number,
    rightBound: number
  ): PositionedNode[] => {
    if (!node) return []

    const x = (leftBound + rightBound) / 2
    const y = 60 + level * 80
    const positions: PositionedNode[] = [{ node, x, y, level }]

    const mid = (leftBound + rightBound) / 2
    if (node.left) {
      positions.push(...positionNodes(node.left, level + 1, leftBound, mid))
    }
    if (node.right) {
      positions.push(...positionNodes(node.right, level + 1, mid, rightBound))
    }

    return positions
  }

  const positionedNodes = positionNodes(root, 0, 0, 800)

  const getNodeColor = (nodeId: string): string => {
    for (const highlight of highlights) {
      if (highlight.nodeIds.includes(nodeId)) {
        return getColorClass(highlight.color)
      }
    }

    if (current === nodeId) {
      return 'bg-accent-insight border-accent-insight shadow-lg shadow-accent-insight/50'
    }

    if (path.includes(nodeId)) {
      return 'bg-accent-code border-accent-code shadow-md shadow-accent-code/30'
    }

    if (visitedSet.has(nodeId)) {
      return 'bg-accent-pattern/40 border-accent-pattern/60'
    }

    return 'bg-bg-tertiary border-text-muted/30'
  }

  const getColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
      insight: 'bg-accent-insight border-accent-insight',
      code: 'bg-accent-code border-accent-code',
      pattern: 'bg-accent-pattern border-accent-pattern',
      warning: 'bg-accent-warning border-accent-warning',
      error: 'bg-accent-error border-accent-error',
    }
    return colorMap[color] || colorMap.insight
  }

  // Find edges
  const edges: Array<{ from: PositionedNode; to: PositionedNode }> = []
  positionedNodes.forEach((positioned) => {
    if (positioned.node.left) {
      const leftNode = positionedNodes.find((p) => p.node.id === positioned.node.left!.id)
      if (leftNode) {
        edges.push({ from: positioned, to: leftNode })
      }
    }
    if (positioned.node.right) {
      const rightNode = positionedNodes.find((p) => p.node.id === positioned.node.right!.id)
      if (rightNode) {
        edges.push({ from: positioned, to: rightNode })
      }
    }
  })

  return (
    <div className="relative w-full h-full min-h-[400px] flex items-center justify-center">
      <svg
        className="w-full h-full"
        viewBox="0 0 800 400"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Edges */}
        <g>
          {edges.map((edge, index) => {
            const fromVisited = visitedSet.has(edge.from.node.id)
            const toVisited = visitedSet.has(edge.to.node.id)
            const inPath =
              path.includes(edge.from.node.id) && path.includes(edge.to.node.id)

            return (
              <motion.line
                key={`${edge.from.node.id}-${edge.to.node.id}`}
                x1={edge.from.x}
                y1={edge.from.y + 20}
                x2={edge.to.x}
                y2={edge.to.y - 20}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: inPath ? 1 : fromVisited && toVisited ? 0.6 : 0.3,
                }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                stroke={inPath ? '#7ee787' : fromVisited ? '#a371f7' : '#6e7681'}
                strokeWidth={inPath ? 3 : fromVisited ? 2 : 1.5}
                strokeLinecap="round"
              />
            )
          })}
        </g>

        {/* Nodes */}
        <g>
          <AnimatePresence>
            {positionedNodes.map((positioned, index) => (
              <motion.g
                key={positioned.node.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: index * 0.1,
                  type: 'spring',
                  stiffness: 200,
                  damping: 15,
                }}
              >
                {/* Node circle */}
                <motion.circle
                  cx={positioned.x}
                  cy={positioned.y}
                  r={current === positioned.node.id ? 24 : 20}
                  className={cn(
                    'transition-all duration-300 stroke-2',
                    getNodeColor(positioned.node.id)
                  )}
                  fill="currentColor"
                  stroke="currentColor"
                  animate={
                    current === positioned.node.id
                      ? {
                          scale: [1, 1.15, 1],
                          opacity: [1, 0.8, 1],
                        }
                      : {}
                  }
                  transition={
                    current === positioned.node.id
                      ? {
                          duration: 1.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {}
                  }
                />

                {/* Node value */}
                <motion.text
                  x={positioned.x}
                  y={positioned.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-xs font-mono font-bold pointer-events-none select-none"
                  fill={
                    current === positioned.node.id || path.includes(positioned.node.id)
                      ? '#0d1117'
                      : '#e6edf3'
                  }
                >
                  {positioned.node.value}
                </motion.text>
              </motion.g>
            ))}
          </AnimatePresence>
        </g>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-bg-secondary/95 backdrop-blur-sm rounded-lg p-3 border border-bg-tertiary shadow-lg">
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-accent-insight border-2 border-accent-insight" />
            <span className="text-text-secondary">Current</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-accent-code border-2 border-accent-code" />
            <span className="text-text-secondary">Path</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-accent-pattern/40 border-2 border-accent-pattern/60" />
            <span className="text-text-secondary">Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-bg-tertiary border-2 border-text-muted/30" />
            <span className="text-text-secondary">Unvisited</span>
          </div>
        </div>
      </div>
    </div>
  )
}
