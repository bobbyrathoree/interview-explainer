'use client'

import { useState, useEffect } from 'react'
import { Problem } from '@/lib/types'
import { ProblemCard } from '@/components/ui/ProblemCard'

export default function LibraryPage() {
  const [problems, setProblems] = useState<Problem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('')

  useEffect(() => {
    fetchProblems()
  }, [search, sourceFilter, difficultyFilter])

  async function fetchProblems() {
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (sourceFilter) params.set('source', sourceFilter)
      if (difficultyFilter) params.set('difficulty', difficultyFilter)

      const res = await fetch(`/api/problems?${params}`)
      const data = await res.json()
      setProblems(data)
    } catch (error) {
      console.error('Failed to fetch problems:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          Problem Library
        </h1>
        <p className="text-text-secondary">
          {problems.length} problems saved
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Search problems..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input flex-1 min-w-[200px]"
        />

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="input w-40"
        >
          <option value="">All Sources</option>
          <option value="leetcode">LeetCode</option>
          <option value="project_euler">Project Euler</option>
          <option value="hackerrank">HackerRank</option>
          <option value="codeforces">Codeforces</option>
          <option value="other">Other</option>
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="input w-40"
        >
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {/* Problem list */}
      {loading ? (
        <div className="text-center py-12 text-text-muted">
          Loading...
        </div>
      ) : problems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-text-muted mb-4">No problems yet</p>
          <a href="/new" className="btn btn-primary">
            Add your first problem
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {problems.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </div>
      )}
    </div>
  )
}
