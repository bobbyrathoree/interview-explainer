'use client'

import { cn } from '@/lib/utils'

interface Approach {
  name: string
  time: string
  space: string
  pros?: string
  cons?: string
  is_optimal: boolean
}

interface ComparisonBlockProps {
  approaches: Approach[]
}

export function ComparisonBlock({ approaches }: ComparisonBlockProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-bg-tertiary">
            <th className="text-left py-3 px-4 text-text-muted font-medium">
              Approach
            </th>
            <th className="text-left py-3 px-4 text-text-muted font-medium">
              Time
            </th>
            <th className="text-left py-3 px-4 text-text-muted font-medium">
              Space
            </th>
            <th className="text-left py-3 px-4 text-text-muted font-medium">
              Notes
            </th>
          </tr>
        </thead>
        <tbody>
          {approaches.map((approach, i) => (
            <tr
              key={i}
              className={cn(
                'border-b border-bg-tertiary last:border-0',
                approach.is_optimal && 'bg-accent-code/5'
              )}
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'font-medium',
                    approach.is_optimal ? 'text-accent-code' : 'text-text-primary'
                  )}>
                    {approach.name}
                  </span>
                  {approach.is_optimal && (
                    <span className="text-xs text-accent-code bg-accent-code/20 px-1.5 py-0.5 rounded">
                      Optimal
                    </span>
                  )}
                </div>
              </td>
              <td className="py-3 px-4 font-mono text-text-secondary">
                {approach.time}
              </td>
              <td className="py-3 px-4 font-mono text-text-secondary">
                {approach.space}
              </td>
              <td className="py-3 px-4 text-text-muted">
                {approach.pros && <span className="text-accent-code">+ {approach.pros}</span>}
                {approach.pros && approach.cons && <br />}
                {approach.cons && <span className="text-accent-error">- {approach.cons}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
