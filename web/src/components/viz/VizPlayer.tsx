'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  SkipBack,
  ChevronLeft,
  Play,
  Pause,
  ChevronRight,
  SkipForward,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface VizPlayerProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  speed: number
  onStepChange: (step: number) => void
  onPlayPause: () => void
  onSpeedChange: (speed: number) => void
}

const SPEEDS = [0.5, 1, 2]

export function VizPlayer({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onStepChange,
  onPlayPause,
  onSpeedChange,
}: VizPlayerProps) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Auto-advance when playing
  useEffect(() => {
    if (isPlaying) {
      const interval = 1000 / speed
      intervalRef.current = setInterval(() => {
        onStepChange((prev) => {
          if (prev >= totalSteps - 1) {
            onPlayPause() // Stop when reaching the end
            return prev
          }
          return prev + 1
        })
      }, interval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isPlaying, speed, totalSteps, onStepChange, onPlayPause])

  const handleFirst = () => onStepChange(0)
  const handlePrev = () => onStepChange(Math.max(0, currentStep - 1))
  const handleNext = () => onStepChange(Math.min(totalSteps - 1, currentStep + 1))
  const handleLast = () => onStepChange(totalSteps - 1)

  const isFirst = currentStep === 0
  const isLast = currentStep === totalSteps - 1

  return (
    <div className="flex flex-col gap-3 p-4 bg-bg-secondary rounded-lg border border-bg-tertiary">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-accent-insight rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-xs text-text-muted font-mono whitespace-nowrap">
          Step {currentStep + 1} of {totalSteps}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4">
        {/* Playback buttons */}
        <div className="flex items-center gap-1">
          <PlayerButton
            onClick={handleFirst}
            disabled={isFirst}
            tooltip="First step"
            aria-label="Go to first step"
          >
            <SkipBack className="w-4 h-4" />
          </PlayerButton>

          <PlayerButton
            onClick={handlePrev}
            disabled={isFirst}
            tooltip="Previous step"
            aria-label="Go to previous step"
          >
            <ChevronLeft className="w-4 h-4" />
          </PlayerButton>

          <PlayerButton
            onClick={onPlayPause}
            disabled={false}
            tooltip={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            highlight
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </PlayerButton>

          <PlayerButton
            onClick={handleNext}
            disabled={isLast}
            tooltip="Next step"
            aria-label="Go to next step"
          >
            <ChevronRight className="w-4 h-4" />
          </PlayerButton>

          <PlayerButton
            onClick={handleLast}
            disabled={isLast}
            tooltip="Last step"
            aria-label="Go to last step"
          >
            <SkipForward className="w-4 h-4" />
          </PlayerButton>
        </div>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">Speed:</span>
          <div className="flex gap-1">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => onSpeedChange(s)}
                className={cn(
                  'px-2 py-1 rounded text-xs font-mono transition-all',
                  speed === s
                    ? 'bg-accent-insight text-bg-primary font-semibold'
                    : 'bg-bg-tertiary text-text-secondary hover:bg-bg-tertiary/70 hover:text-text-primary'
                )}
                aria-label={`Set speed to ${s}x`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

interface PlayerButtonProps {
  onClick: () => void
  disabled: boolean
  tooltip: string
  children: React.ReactNode
  highlight?: boolean
}

function PlayerButton({
  onClick,
  disabled,
  tooltip,
  children,
  highlight = false,
}: PlayerButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'p-2 rounded-lg transition-all',
        disabled
          ? 'bg-bg-tertiary text-text-muted cursor-not-allowed opacity-50'
          : highlight
          ? 'bg-accent-insight text-bg-primary hover:bg-accent-insight/90'
          : 'bg-bg-tertiary text-text-secondary hover:bg-bg-tertiary/70 hover:text-text-primary'
      )}
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      title={tooltip}
      aria-label={tooltip}
    >
      {children}
    </motion.button>
  )
}
