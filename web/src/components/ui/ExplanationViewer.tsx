'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ExplanationBlock, BlockType } from '@/lib/types'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { StepNavigator } from './StepNavigator'
import { Eye, List } from 'lucide-react'

interface ExplanationViewerProps {
  blocks: ExplanationBlock[]
  stepMode: boolean
  onToggleStepMode: () => void
}

interface Step {
  title: string
  blocks: ExplanationBlock[]
}

export function ExplanationViewer({
  blocks,
  stepMode,
  onToggleStepMode,
}: ExplanationViewerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)

  // Group blocks into logical steps
  const steps = useMemo(() => {
    const steps: Step[] = []

    // Step 1: Understanding the Problem - prose blocks at start
    const proseBlocks = blocks.filter(b => b.type === 'prose')
    if (proseBlocks.length > 0) {
      steps.push({
        title: 'Understanding the Problem',
        blocks: proseBlocks,
      })
    }

    // Step 2: Key Insight - insight blocks
    const insightBlocks = blocks.filter(b => b.type === 'insight')
    if (insightBlocks.length > 0) {
      steps.push({
        title: 'Key Insight',
        blocks: insightBlocks,
      })
    }

    // Step 3: Pattern Recognition - pattern blocks
    const patternBlocks = blocks.filter(b => b.type === 'pattern')
    if (patternBlocks.length > 0) {
      steps.push({
        title: 'Pattern Recognition',
        blocks: patternBlocks,
      })
    }

    // Step 4: Approach Comparison - comparison blocks
    const comparisonBlocks = blocks.filter(b => b.type === 'comparison')
    if (comparisonBlocks.length > 0) {
      steps.push({
        title: 'Approach Comparison',
        blocks: comparisonBlocks,
      })
    }

    // Step 5: The Solution - code blocks
    const codeBlocks = blocks.filter(b => b.type === 'code')
    if (codeBlocks.length > 0) {
      steps.push({
        title: 'The Solution',
        blocks: codeBlocks,
      })
    }

    // Step 6: Complexity Analysis - complexity blocks
    const complexityBlocks = blocks.filter(b => b.type === 'complexity')
    if (complexityBlocks.length > 0) {
      steps.push({
        title: 'Complexity Analysis',
        blocks: complexityBlocks,
      })
    }

    // Step 7: Interview Tips - interview_tip blocks
    const interviewTipBlocks = blocks.filter(b => b.type === 'interview_tip')
    if (interviewTipBlocks.length > 0) {
      steps.push({
        title: 'Interview Tips',
        blocks: interviewTipBlocks,
      })
    }

    // Step 8: Example Walkthrough - example blocks
    const exampleBlocks = blocks.filter(b => b.type === 'example')
    if (exampleBlocks.length > 0) {
      steps.push({
        title: 'Example Walkthrough',
        blocks: exampleBlocks,
      })
    }

    // Step 9: Visualization - visualization blocks
    const visualizationBlocks = blocks.filter(b => b.type === 'visualization')
    if (visualizationBlocks.length > 0) {
      steps.push({
        title: 'Visualization',
        blocks: visualizationBlocks,
      })
    }

    return steps
  }, [blocks])

  const currentStep = steps[currentStepIndex]

  const handlePrevious = () => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setCurrentStepIndex(prev => Math.min(steps.length - 1, prev + 1))
  }

  return (
    <div className="space-y-4">
      {/* Toggle Button */}
      <div className="flex justify-end">
        <button
          onClick={onToggleStepMode}
          className="btn btn-secondary flex items-center gap-2"
        >
          {stepMode ? (
            <>
              <List className="w-4 h-4" />
              Full View
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              Step-by-Step
            </>
          )}
        </button>
      </div>

      {/* Content */}
      {!stepMode ? (
        // Full View - render all blocks sequentially
        <div className="space-y-6">
          {blocks.map((block, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <BlockRenderer block={block} />
            </motion.div>
          ))}
        </div>
      ) : (
        // Step-by-Step Mode
        <div className="space-y-6">
          <StepNavigator
            currentStep={currentStepIndex + 1}
            totalSteps={steps.length}
            stepTitle={currentStep?.title || ''}
            onPrevious={handlePrevious}
            onNext={handleNext}
            canGoPrevious={currentStepIndex > 0}
            canGoNext={currentStepIndex < steps.length - 1}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {currentStep?.blocks.map((block, index) => (
                <BlockRenderer key={index} block={block} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
