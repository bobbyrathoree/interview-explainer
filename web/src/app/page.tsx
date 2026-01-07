'use client'

import { useState, useEffect } from 'react'
import { Problem, Collection } from '@/lib/types'
import { ProblemCard } from '@/components/ui/ProblemCard'
import { CreateCollectionModal } from '@/components/ui/CreateCollectionModal'
import { fetchCollections, fetchCollectionProblems } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function LibraryPage() {
  const [problems, setProblems] = useState<Problem[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Filters (only shown when viewing all problems)
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('')

  useEffect(() => {
    loadCollections()
  }, [])

  useEffect(() => {
    loadProblems()
  }, [selectedCollection, search, sourceFilter, difficultyFilter])

  async function loadCollections() {
    try {
      const data = await fetchCollections()
      setCollections(data || [])
    } catch (error) {
      console.error('Failed to fetch collections:', error)
    }
  }

  async function loadProblems() {
    setLoading(true)
    try {
      if (selectedCollection) {
        // Fetch problems for specific collection
        const data = await fetchCollectionProblems(selectedCollection)
        setProblems(data || [])
      } else {
        // Fetch all problems with filters
        const params = new URLSearchParams()
        if (search) params.set('search', search)
        if (sourceFilter) params.set('source', sourceFilter)
        if (difficultyFilter) params.set('difficulty', difficultyFilter)

        const res = await fetch(`http://localhost:8080/api/problems?${params}`)
        const data = await res.json()
        setProblems(data || [])
      }
    } catch (error) {
      console.error('Failed to fetch problems:', error)
      setProblems([])
    } finally {
      setLoading(false)
    }
  }

  const selectedCollectionData = collections.find((c) => c.id === selectedCollection)

  return (
    <div className="flex gap-8">
      {/* Collections sidebar */}
      <aside className="w-56 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-text-primary">Collections</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-accent-insight hover:text-accent-insight/80 text-sm font-medium"
          >
            + New
          </button>
        </div>

        <div className="space-y-1">
          <button
            onClick={() => setSelectedCollection(null)}
            className={cn(
              'w-full text-left px-3 py-2 rounded-md text-sm transition-colors',
              !selectedCollection
                ? 'bg-accent-insight/20 text-accent-insight font-medium'
                : 'hover:bg-bg-tertiary text-text-secondary'
            )}
          >
            All Problems
          </button>

          {collections.map((collection) => (
            <button
              key={collection.id}
              onClick={() => setSelectedCollection(collection.id)}
              className={cn(
                'w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2',
                selectedCollection === collection.id
                  ? 'bg-accent-insight/20 text-accent-insight font-medium'
                  : 'hover:bg-bg-tertiary text-text-secondary'
              )}
            >
              <div
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: collection.color }}
              />
              <span className="flex-1 truncate">{collection.name}</span>
              <span className="text-xs text-text-muted">{collection.problem_count || 0}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            {selectedCollectionData?.name || 'Problem Library'}
          </h1>
          <p className="text-text-secondary">
            {problems.length} problem{problems.length !== 1 ? 's' : ''}{' '}
            {selectedCollectionData ? 'in collection' : 'saved'}
          </p>
          {selectedCollectionData?.description && (
            <p className="text-sm text-text-muted mt-1">{selectedCollectionData.description}</p>
          )}
        </div>

        {/* Filters - only show when viewing all problems */}
        {!selectedCollection && (
          <div className="flex flex-wrap gap-4 mb-6">
            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 bg-bg-primary border border-bg-tertiary rounded-md text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-insight/50"
            />

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-40 px-3 py-2 bg-bg-primary border border-bg-tertiary rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-insight/50"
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
              className="w-40 px-3 py-2 bg-bg-primary border border-bg-tertiary rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-insight/50"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        )}

        {/* Problem list */}
        {loading ? (
          <div className="text-center py-12 text-text-muted">Loading...</div>
        ) : problems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-muted">
              {selectedCollection ? 'No problems in this collection' : 'No problems yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {problems.map((problem) => (
              <ProblemCard key={problem.id} problem={problem} />
            ))}
          </div>
        )}
      </div>

      <CreateCollectionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={loadCollections}
      />
    </div>
  )
}
