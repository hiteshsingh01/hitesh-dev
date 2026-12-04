/** A public GitHub repository, as written by scripts/fetch-repos.mjs. */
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

/**
 * Entries marked `placeholder: true` are editable templates. They render in
 * `npm run dev` with an "edit me" badge and are stripped from production
 * builds, so unfinished content never ships. Remove the flag once the entry
 * holds real information.
 */
type Editable = { placeholder?: boolean }

export type IconName =
  | 'pipeline'
  | 'container'
  | 'kubernetes'
  | 'code'
  | 'chart'
  | 'network'

export type Expertise = {
  icon: IconName
  path: string
  title: string
  detail: string
}

export type SkillGroup = {
  label: string
  items: readonly string[]
}

export type TimelineEntry = Editable & {
  kind: 'work' | 'education'
  title: string
  org: string
  location?: string
  period: string
  summary?: string
  highlights?: readonly string[]
}

export type CaseStudy = Editable & {
  title: string
  description: string
  tags: readonly string[]
  /** Optional links. Leave empty for private/client work. */
  repoUrl?: string
  demoUrl?: string
  /** Renders the animated deployment-pipeline diagram on the card. */
  pipeline?: readonly string[]
}

export type Certification = Editable & {
  name: string
  issuer: string
  year: string
  credentialUrl?: string
}

export type Testimonial = Editable & {
  quote: string
  name: string
  role: string
  url?: string
}
