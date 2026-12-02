import fallbackData from './repos.fallback.json'
import generatedData from './repos.generated.json'
import type { Project, RepoData } from './types'

function isProject(value: unknown): value is Project {
  if (!value || typeof value !== 'object') return false

  const project = value as Record<string, unknown>
  return (
    typeof project.name === 'string' &&
    typeof project.description === 'string' &&
    typeof project.language === 'string' &&
    typeof project.url === 'string'
  )
}

function isRepoData(value: unknown): value is RepoData {
  if (!value || typeof value !== 'object') return false

  const data = value as Record<string, unknown>
  return (
    Array.isArray(data.repos) &&
    data.repos.length > 0 &&
    data.repos.every(isProject) &&
    typeof data.total === 'number'
  )
}

export const repoData: RepoData = isRepoData(generatedData)
  ? generatedData
  : isRepoData(fallbackData)
    ? fallbackData
    : { source: 'fallback', total: 37, repos: [] }
