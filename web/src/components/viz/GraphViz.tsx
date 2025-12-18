'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GraphNode {
  id: string
  label: string
  x: number
  y: number
}

interface GraphEdge {
  from: string
  to: string
}

interface GraphVizProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  current?: string
  visited?: Set<string> | string[]
  queue?: string[]
  path?: string[]
  highlights?: { nodeIds: string[]; color: string }[]
}

export function GraphViz({
  nodes,
  edges,
  current,
  visited = new Set(),
  queue = [],
  path = [],
  highlights = [],
}: GraphVizProps) {
  // Convert visited to Set if it's an array
  const visitedSet = Array.isArray(visited) ? new Set(visited) : visited

  const getNodeColor = (nodeId: string): string => {
    // Check custom highlights first
    for (const highlight of highlights) {
      if (highlight.nodeIds.includes(nodeId)) {
        return getColorClass(highlight.color)
      }
    }

    // Current node being explored
    if (current === nodeId) {
      return 'bg-accent-insight border-accent-insight shadow-lg shadow-accent-insight/50 scale-110'
    }

    // In the solution path
    if (path.includes(nodeId)) {
      return 'bg-accent-code border-accent-code shadow-md shadow-accent-code/30'
    }

    // Visited but not in path
    if (visitedSet.has(nodeId)) {
      return 'bg-accent-pattern/40 border-accent-pattern/60'
    }

    // In queue (to be explored)
    if (queue.includes(nodeId)) {
      return 'bg-accent-warning/30 border-accent-warning/50'
    }

    // Unvisited
    return 'bg-bg-tertiary border-text-muted/30'
  }

  const getColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
      insight: 'bg-accent-insight border-accent-insight',
      code: 'bg-accent-code border-accent-code',
      pattern: 'bg-accent-pattern border-accent-pattern',
      warning: 'bg-accent-warning border-accent-warning',
      error: 'bg-accent-error border-accent-error',
      yellow: 'bg-yellow-500/20 border-yellow-500/50',
      green: 'bg-green-500/20 border-green-500/50',
      blue: 'bg-blue-500/20 border-blue-500/50',
      purple: 'bg-purple-500/20 border-purple-500/50',
    }
    return colorMap[color] || colorMap.insight
  }

  const isEdgeActive = (edge: GraphEdge): boolean => {
    return visitedSet.has(edge.from) && visitedSet.has(edge.to)
  }

  const isEdgeInPath = (edge: GraphEdge): boolean => {
    const fromIndex = path.indexOf(edge.from)
    const toIndex = path.indexOf(edge.to)
    return fromIndex !== -1 && toIndex !== -1 && Math.abs(fromIndex - toIndex) === 1
  }

  return (
    <div className="relative w-full h-full min-h-[400px] flex items-center justify-center">
      <svg
        className="w-full h-full"
        viewBox="0 0 800 400"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Define arrow markers */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="#6e7681" />
          </marker>
          <marker
            id="arrowhead-active"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="#a371f7" />
          </marker>
          <marker
            id="arrowhead-path"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="#7ee787" />
          </marker>
        </defs>

        {/* Edges */}
        <g>
          {edges.map((edge, index) => {
            const fromNode = nodes.find((n) => n.id === edge.from)
            const toNode = nodes.find((n) => n.id === edge.to)

            if (!fromNode || !toNode) return null

            const inPath = isEdgeInPath(edge)
            const active = isEdgeActive(edge)

            return (
              <motion.line
                key={`${edge.from}-${edge.to}-${index}`}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: inPath ? 1 : active ? 0.6 : 0.3,
                }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                stroke={inPath ? '#7ee787' : active ? '#a371f7' : '#6e7681'}
                strokeWidth={inPath ? 3 : active ? 2 : 1.5}
                strokeDasharray={inPath ? '0' : '4,4'}
                markerEnd={
                  inPath
                    ? 'url(#arrowhead-path)'
                    : active
                    ? 'url(#arrowhead-active)'
                    : 'url(#arrowhead)'
                }
              />
            )
          })}
        </g>

        {/* Nodes */}
        <g>
          <AnimatePresence>
            {nodes.map((node, index) => (
              <motion.g
                key={node.id}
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
                  cx={node.x}
                  cy={node.y}
                  r={current === node.id ? 32 : 28}
                  className={cn(
                    'transition-all duration-300 stroke-2',
                    getNodeColor(node.id)
                  )}
                  fill="currentColor"
                  stroke="currentColor"
                  animate={
                    current === node.id
                      ? {
                          scale: [1, 1.1, 1],
                          opacity: [1, 0.8, 1],
                        }
                      : {}
                  }
                  transition={
                    current === node.id
                      ? {
                          duration: 1.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {}
                  }
                />

                {/* Node label */}
                <motion.text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-sm font-mono font-bold pointer-events-none select-none"
                  fill={
                    current === node.id || path.includes(node.id)
                      ? '#0d1117'
                      : '#e6edf3'
                  }
                  animate={
                    current === node.id
                      ? {
                          scale: [1, 1.05, 1],
                        }
                      : {}
                  }
                  transition={
                    current === node.id
                      ? {
                          duration: 1.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {}
                  }
                >
                  {node.label}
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
            <div className="w-4 h-4 rounded-full bg-accent-warning/30 border-2 border-accent-warning/50" />
            <span className="text-text-secondary">Queued</span>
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
