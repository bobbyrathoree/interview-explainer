'use client'

import { motion } from 'framer-motion'
import { MessageSquare } from 'lucide-react'

interface InterviewTipBlockProps {
  content: string
}

export function InterviewTipBlock({ content }: InterviewTipBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative"
    >
      {/* Speech bubble container */}
      <div className="relative bg-gradient-to-br from-accent-warning/15 via-accent-warning/10 to-accent-warning/5 rounded-2xl p-6 border border-accent-warning/30 shadow-lg">
        {/* Decorative glow */}
        <div className="absolute -top-8 -right-8 w-24 h-24 bg-accent-warning/20 rounded-full blur-2xl" />

        {/* Header */}
        <div className="relative flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-accent-warning/20 border border-accent-warning/40">
            <MessageSquare size={20} className="text-accent-warning" />
          </div>
          <div>
            <div className="text-sm font-bold text-accent-warning uppercase tracking-wide">
              What To Say
            </div>
            <div className="text-xs text-text-muted">
              Your interview script
            </div>
          </div>
        </div>

        {/* Speech bubble tail */}
        <div className="absolute left-8 -bottom-3 w-6 h-6 bg-gradient-to-br from-accent-warning/15 to-accent-warning/5 border-l border-b border-accent-warning/30 transform rotate-45" />

        {/* Content */}
        <div className="relative bg-bg-secondary/50 rounded-xl p-4 border border-accent-warning/20">
          <div className="flex gap-3">
            {/* Quote mark */}
            <div className="flex-shrink-0 text-4xl text-accent-warning/40 font-serif leading-none mt-1">
              "
            </div>

            {/* Script text */}
            <div className="flex-1">
              <p className="text-text-primary text-base leading-relaxed">
                {content}
              </p>
            </div>

            {/* Closing quote mark */}
            <div className="flex-shrink-0 text-4xl text-accent-warning/40 font-serif leading-none self-end">
              "
            </div>
          </div>
        </div>

        {/* Microphone icon decoration */}
        <div className="absolute -right-2 -bottom-2 w-12 h-12 rounded-full bg-accent-warning/20 border-2 border-accent-warning/40 flex items-center justify-center backdrop-blur-sm">
          <span className="text-xl">🎤</span>
        </div>
      </div>
    </motion.div>
  )
}
