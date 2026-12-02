export type Project = {
  name: string
  description: string
  language: string
  url: string
}

export type RepoData = {
  source: 'github' | 'fallback'
  total: number
  repos: Project[]
}
