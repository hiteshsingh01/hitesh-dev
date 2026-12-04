import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const USER = 'hiteshsingh01'
const API_URL = `https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = path.join(ROOT, 'src/data/repos.generated.json')
const FALLBACK_PATH = path.join(ROOT, 'src/data/repos.fallback.json')
const MAX_REPOS = 6

// Curated order. The API supplies live descriptions and languages; the static
// fallback keeps the build working when GitHub is unreachable.
const ORDER = [
  '3d_portfolio',
  'Weather',
  'To-Do-List',
  'Internpe',
  'ecommerce-website',
  'Connect-Four-Game',
]

// Throwaway/scratch repositories that should never be showcased.
const EXCLUDE = /(^|[-_])(test|testing|demo|sandbox|tmp)([-_]|$)/i

function toProject(repo) {
  return {
    name: repo.name,
    description: repo.description ?? '',
    language: repo.language ?? '',
    url: repo.html_url,
  }
}

async function writeFallback(error) {
  const fallback = await readFile(FALLBACK_PATH, 'utf8')
  await writeFile(OUTPUT, fallback)
  const message = error instanceof Error ? error.message : String(error)
  console.warn(`[repos] using static fallback: ${message}`)
}

async function main() {
  try {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'hiteshsingh01-portfolio-build',
    }

    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    }

    const response = await fetch(API_URL, {
      headers,
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      throw new Error(`GitHub API responded with ${response.status}`)
    }

    const data = await response.json()
    if (!Array.isArray(data)) {
      throw new Error('GitHub API returned an unexpected payload')
    }

    const candidates = data.filter(
      (repo) =>
        !repo.fork &&
        !repo.archived &&
        repo.name !== USER &&
        !EXCLUDE.test(repo.name),
    )
    const selected = []
    const selectedNames = new Set()

    for (const name of ORDER) {
      const repo = candidates.find((item) => item.name === name)
      if (repo && !selectedNames.has(repo.name)) {
        selected.push(repo)
        selectedNames.add(repo.name)
      }
    }

    if (selected.length < MAX_REPOS) {
      const extras = candidates
        .filter((repo) => repo.description && !selectedNames.has(repo.name))
        .sort(
          (a, b) =>
            new Date(b.pushed_at ?? 0).getTime() -
            new Date(a.pushed_at ?? 0).getTime(),
        )

      for (const repo of extras) {
        if (selected.length >= MAX_REPOS) break
        selected.push(repo)
        selectedNames.add(repo.name)
      }
    }

    if (selected.length === 0) {
      throw new Error('No matching public repositories returned')
    }

    const payload = {
      source: 'github',
      total: data.length,
      repos: selected.slice(0, MAX_REPOS).map(toProject),
    }

    await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`)
    console.log(
      `[repos] fetched ${payload.repos.length} projects from GitHub (${payload.total} public repos)`,
    )
  } catch (error) {
    await writeFallback(error)
  }
}

await main()
