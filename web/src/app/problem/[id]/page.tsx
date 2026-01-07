'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Problem, Explanation, Collection } from '@/lib/types'
import { ExplanationViewer } from '@/components/ui/ExplanationViewer'
import { CollectionPicker } from '@/components/ui/CollectionPicker'
import { fetchProblemCollections } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function ProblemPage() {
  const params = useParams()
  const id = params.id as string

  const [problem, setProblem] = useState<Problem | null>(null)
  const [explanation, setExplanation] = useState<Explanation | null>(null)
  const [problemCollections, setProblemCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stepMode, setStepMode] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)

        // Fetch problem
        const problemRes = await fetch(`http://localhost:8080/api/problems/${id}`)
        if (!problemRes.ok) {
          throw new Error(`Failed to fetch problem: ${problemRes.statusText}`)
        }
        const problemData = await problemRes.json()
        setProblem(problemData)

        // Fetch explanation
        const explanationRes = await fetch(
          `http://localhost:8080/api/explanations?problem_id=${id}`
        )
        if (!explanationRes.ok) {
          throw new Error(`Failed to fetch explanation: ${explanationRes.statusText}`)
        }
        const explanationData = await explanationRes.json()

        // API might return array or single object
        const explanationObj = Array.isArray(explanationData)
          ? explanationData[0]
          : explanationData

        setExplanation(explanationObj)
        setStepMode(explanationObj?.step_mode || false)

        // Fetch collections this problem belongs to
        const collections = await fetchProblemCollections(id)
        setProblemCollections(collections || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchData()
    }
  }, [id])

  const loadCollections = async () => {
    const collections = await fetchProblemCollections(id)
    setProblemCollections(collections || [])
  }

  const handleToggleStepMode = () => {
    setStepMode(prev => !prev)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-accent-code'
      case 'medium':
        return 'text-accent-warning'
      case 'hard':
        return 'text-accent-error'
      default:
        return 'text-text-secondary'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-text-secondary">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card bg-accent-error/10 text-accent-error max-w-md">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p>{error}</p>
          <Link href="/" className="btn btn-secondary mt-4 inline-block">
            Go Back
          </Link>
        </div>
      </div>
    )
  }

  if (!problem || !explanation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md">
          <h2 className="text-lg font-semibold mb-2">Not Found</h2>
          <p className="text-text-secondary mb-4">
            Problem or explanation not found.
          </p>
          <Link href="/" className="btn btn-secondary inline-block">
            Go Back
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link
          href="/"
          className="btn btn-ghost inline-flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Problems
        </Link>

        {/* Problem Header */}
        <div className="card mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                {problem.title}
              </h1>
              <div className="flex items-center gap-3 text-sm">
                <span className={`font-medium ${getDifficultyColor(problem.difficulty)}`}>
                  {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                </span>
                <span className="text-text-muted">•</span>
                <span className="text-text-secondary">{problem.source}</span>
              </div>
            </div>
            {problem.source_url && (
              <a
                href={problem.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary text-sm"
              >
                View on {problem.source}
              </a>
            )}
          </div>

          {/* Collections */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            {problemCollections.map((collection) => (
              <span
                key={collection.id}
                className="px-2 py-1 text-xs rounded-md font-medium"
                style={{
                  backgroundColor: collection.color + '20',
                  color: collection.color,
                }}
              >
                {collection.name}
              </span>
            ))}
            <CollectionPicker
              problemId={id}
              currentCollectionIds={problemCollections.map((c) => c.id)}
              onUpdate={loadCollections}
            />
          </div>

          {/* Tags */}
          {problem.tags && problem.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {problem.tags.map((tag, index) => (
                <span key={index} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Problem Description */}
          {problem.raw_text && (
            <div className="mt-4 pt-4 border-t border-bg-tertiary">
              <p className="text-text-secondary leading-relaxed">
                {problem.raw_text}
              </p>
            </div>
          )}
        </div>

        {/* Explanation */}
        <div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Explanation
          </h2>
          <ExplanationViewer
            blocks={explanation.blocks}
            stepMode={stepMode}
            onToggleStepMode={handleToggleStepMode}
          />
        </div>
      </div>
    </div>
  )
}
