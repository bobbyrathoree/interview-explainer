'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraphViz } from './GraphViz'
import { ArrayViz } from './ArrayViz'
import { TreeViz } from './TreeViz'
import { LinkedListViz } from './LinkedListViz'
import { QueueStackViz } from './QueueStackViz'
import { VizPlayer } from './VizPlayer'

interface TraceStep {
  description: string
  state: unknown
}

interface AlgorithmJourneyProps {
  trace: TraceStep[]
  input?: string
}

type VizType = 'graph' | 'array' | 'tree' | 'linkedlist' | 'queue' | 'stack' | 'none'

interface ParsedState {
  vizType: VizType
  data: unknown
}

export function AlgorithmJourney({ trace, input }: AlgorithmJourneyProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const currentTrace = trace[currentStep]

  // Auto-detect visualization type from state
  const detectVizType = (state: unknown): ParsedState => {
    if (!state || typeof state !== 'object') {
      return { vizType: 'none', data: state }
    }

    const stateObj = state as Record<string, unknown>

    // Graph visualization: has queue + visited + words/nodes
    if (
      ('queue' in stateObj || 'frontier' in stateObj) &&
      'visited' in stateObj &&
      ('words' in stateObj || 'graph' in stateObj || 'nodes' in stateObj)
    ) {
      return { vizType: 'graph', data: parseGraphState(stateObj, input) }
    }

    // Tree visualization: has tree or node with left/right
    if (
      'tree' in stateObj ||
      ('node' in stateObj && typeof stateObj.node === 'object') ||
      ('root' in stateObj && typeof stateObj.root === 'object')
    ) {
      return { vizType: 'tree', data: parseTreeState(stateObj) }
    }

    // Linked list: has head/tail or nodes with next pointers
    if (
      ('head' in stateObj && typeof stateObj.head === 'object') ||
      ('nodes' in stateObj && Array.isArray(stateObj.nodes))
    ) {
      return { vizType: 'linkedlist', data: parseLinkedListState(stateObj) }
    }

    // Array with pointers: has array and pointer variables
    if (
      ('array' in stateObj || 'arr' in stateObj || 'nums' in stateObj) &&
      ('left' in stateObj ||
        'right' in stateObj ||
        'i' in stateObj ||
        'j' in stateObj ||
        'start' in stateObj ||
        'end' in stateObj)
    ) {
      return { vizType: 'array', data: parseArrayState(stateObj) }
    }

    // Queue only
    if ('queue' in stateObj && Array.isArray(stateObj.queue)) {
      return { vizType: 'queue', data: stateObj.queue }
    }

    // Stack only
    if ('stack' in stateObj && Array.isArray(stateObj.stack)) {
      return { vizType: 'stack', data: stateObj.stack }
    }

    // Array only (no pointers)
    if ('array' in stateObj || 'arr' in stateObj || 'nums' in stateObj) {
      return { vizType: 'array', data: parseArrayState(stateObj) }
    }

    return { vizType: 'none', data: state }
  }

  // Parse graph state for Word Ladder style problems
  const parseGraphState = (state: Record<string, unknown>, input?: string) => {
    const queue = (state.queue || state.frontier || []) as string[]
    const visited = state.visited as Set<string> | string[]
    const visitedSet = Array.isArray(visited) ? new Set(visited) : visited
    const current = state.current as string | undefined
    const path = (state.path || []) as string[]

    // Get all words from input or state
    let allWords: string[] = []
    if (input) {
      // Extract wordList from input string
      const wordListMatch = input.match(/wordList\s*=\s*\[(.*?)\]/)
      if (wordListMatch) {
        allWords = wordListMatch[1]
          .split(',')
          .map((w) => w.trim().replace(/['"]/g, ''))
      }
    }

    // Also add words from state if available
    if (state.words && Array.isArray(state.words)) {
      allWords = Array.from(new Set([...allWords, ...(state.words as string[])]))
    }

    // Add visited words to ensure they're displayed
    if (visitedSet) {
      allWords = Array.from(new Set([...allWords, ...Array.from(visitedSet)]))
    }

    // Add queue words
    allWords = Array.from(new Set([...allWords, ...queue]))

    // Create graph nodes and edges
    const nodes = allWords.map((word, index) => {
      // Position nodes in a circular or grid layout
      const numNodes = allWords.length
      const cols = Math.ceil(Math.sqrt(numNodes))
      const row = Math.floor(index / cols)
      const col = index % cols

      const spacing = 120
      const offsetX = 100
      const offsetY = 50

      return {
        id: word,
        label: word,
        x: offsetX + col * spacing,
        y: offsetY + row * 100,
      }
    })

    // Create edges between words that differ by one letter
    const edges: Array<{ from: string; to: string }> = []
    for (let i = 0; i < allWords.length; i++) {
      for (let j = i + 1; j < allWords.length; j++) {
        if (differByOneLetter(allWords[i], allWords[j])) {
          edges.push({ from: allWords[i], to: allWords[j] })
        }
      }
    }

    return {
      nodes,
      edges,
      current,
      visited: visitedSet,
      queue,
      path,
    }
  }

  const differByOneLetter = (word1: string, word2: string): boolean => {
    if (word1.length !== word2.length) return false
    let diffs = 0
    for (let i = 0; i < word1.length; i++) {
      if (word1[i] !== word2[i]) diffs++
      if (diffs > 1) return false
    }
    return diffs === 1
  }

  const parseArrayState = (state: Record<string, unknown>) => {
    const values = (state.array || state.arr || state.nums || []) as (number | string)[]
    const pointers: Record<string, number> = {}

    // Extract pointer variables
    const pointerKeys = ['left', 'right', 'i', 'j', 'start', 'end', 'mid', 'low', 'high']
    for (const key of pointerKeys) {
      if (key in state && typeof state[key] === 'number') {
        pointers[key] = state[key] as number
      }
    }

    return { values, pointers }
  }

  const parseTreeState = (state: Record<string, unknown>) => {
    const rawRoot = state.tree || state.root || state.node
    // Cast root to TreeNode | null - the actual shape will be validated by TreeViz
    const root = (rawRoot || null) as { id: string; value: string | number; left?: unknown; right?: unknown } | null
    const current = state.current as string | undefined
    const visited = state.visited as Set<string> | string[] | undefined
    const path = (state.path || []) as string[]

    return { root, current, visited, path }
  }

  const parseLinkedListState = (state: Record<string, unknown>) => {
    const nodes = (state.nodes || []) as unknown[]
    const pointers: Record<string, string> = {}

    // Extract pointer variables
    const pointerKeys = ['head', 'tail', 'slow', 'fast', 'prev', 'curr']
    for (const key of pointerKeys) {
      if (key in state && state[key]) {
        pointers[key] = String(state[key])
      }
    }

    return { nodes, pointers }
  }

  const parsedState = currentTrace ? detectVizType(currentTrace.state) : null

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const renderVisualization = () => {
    if (!parsedState || parsedState.vizType === 'none') {
      return (
        <div className="flex items-center justify-center h-[400px] text-text-muted italic">
          No visualization available for this state
        </div>
      )
    }

    switch (parsedState.vizType) {
      case 'graph': {
        const data = parsedState.data as ReturnType<typeof parseGraphState>
        return (
          <div className="space-y-4">
            <GraphViz {...data} />
            {data.queue && data.queue.length > 0 && (
              <div className="border-t border-bg-tertiary pt-4">
                <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
                  Queue State
                </div>
                <QueueStackViz type="queue" items={data.queue} />
              </div>
            )}
          </div>
        )
      }

      case 'array': {
        const data = parsedState.data as ReturnType<typeof parseArrayState>
        return <ArrayViz {...data} />
      }

      case 'tree': {
        const data = parsedState.data as ReturnType<typeof parseTreeState>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return <TreeViz {...(data as any)} />
      }

      case 'linkedlist': {
        const data = parsedState.data as ReturnType<typeof parseLinkedListState>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return <LinkedListViz {...(data as any)} />
      }

      case 'queue': {
        const items = parsedState.data as (string | number)[]
        return <QueueStackViz type="queue" items={items} />
      }

      case 'stack': {
        const items = parsedState.data as (string | number)[]
        return <QueueStackViz type="stack" items={items} />
      }

      default:
        return (
          <div className="flex items-center justify-center h-[400px] text-text-muted italic">
            Unknown visualization type
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Playback controls */}
      <VizPlayer
        currentStep={currentStep}
        totalSteps={trace.length}
        isPlaying={isPlaying}
        onStepChange={setCurrentStep}
        onPlayPause={handlePlayPause}
      />

      {/* Step description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="bg-gradient-to-br from-accent-insight/10 to-accent-code/10 rounded-lg p-6 border border-accent-insight/20"
        >
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent-insight flex items-center justify-center text-bg-primary font-bold text-lg">
              {currentStep + 1}
            </div>
            <div className="flex-1">
              <p className="text-text-primary text-base leading-relaxed">
                {currentTrace.description}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Visualization */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentStep}-${parsedState?.vizType}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-bg-secondary rounded-lg border border-bg-tertiary overflow-hidden min-h-[400px]"
        >
          {renderVisualization()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
