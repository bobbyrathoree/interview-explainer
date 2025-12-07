'use client'

import { Problem } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ProblemCardProps {
  problem: Problem
}

const difficultyColors = {
  easy: 'text-accent-code',
  medium: 'text-accent-warning',
  hard: 'text-accent-error',
}

const sourceLabels: Record<string, string> = {
  leetcode: 'LeetCode',
  project_euler: 'Project Euler',
  hackerrank: 'HackerRank',
  codeforces: 'Codeforces',
  other: 'Other',
}

export function ProblemCard({ problem }: ProblemCardProps) {
  return (
    <a
      href={`/problem/${problem.id}`}
      className="card block hover:border-accent-insight/50 transition-all"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn(
              'text-xs font-medium uppercase',
              difficultyColors[problem.difficulty]
            )}>
              {problem.difficulty}
            </span>
            <span className="text-text-muted text-xs">
              {sourceLabels[problem.source]}
            </span>
          </div>

          <h3 className="text-lg font-medium text-text-primary truncate">
            {problem.title}
          </h3>

          {problem.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {problem.tags.slice(0, 5).map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
              {problem.tags.length > 5 && (
                <span className="tag">+{problem.tags.length - 5}</span>
              )}
            </div>
          )}
        </div>

        {/* Rating stars placeholder */}
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className="star"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
      </div>

      <div className="mt-3 text-xs text-text-muted">
        Added {new Date(problem.created_at).toLocaleDateString()}
      </div>
    </a>
  )
}
