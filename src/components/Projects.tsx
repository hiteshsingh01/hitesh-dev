import type { CSSProperties } from 'react'
import { profile } from '../data/content'
import { repoData } from '../data/repos'
import type { CaseStudy } from '../data/types'
import { trackSpotlight } from '../lib/dom'
import { ArrowRightIcon, ArrowUpRightIcon, GitHubIcon } from './Icons'
import { PlaceholderBadge } from './ui'

/** GitHub linguist colours for the languages that show up in the repo list. */
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#663399',
  Python: '#3572a5',
  Shell: '#89e051',
  HCL: '#844fba',
  Dockerfile: '#384d54',
  Go: '#00add8',
  Java: '#b07219',
  YAML: '#cb171e',
}

const CARD_COUNT = 6

function Pipeline({ stages }: Readonly<{ stages: readonly string[] }>) {
  return (
    <div className="pipeline">
      <p className="pipeline-label">
        <span className="status-dot" aria-hidden="true" /> deployment pipeline
      </p>
      <ol className="pipeline-stages" aria-label="Deployment stages">
        {stages.map((stage, index) => (
          <li
            key={`${stage}-${index}`}
            className={`pipeline-stage${stage === 'approval' ? ' is-gate' : ''}`}
            style={{ '--step': index } as CSSProperties}
          >
            <span className="pipeline-chip">{stage}</span>
            {index < stages.length - 1 ? (
              <ArrowRightIcon className="pipeline-arrow" size={14} />
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  )
}

function CaseStudyCard({ study, index }: Readonly<{ study: CaseStudy; index: number }>) {
  return (
    <article
      className={`card card-interactive spotlight case-study${study.pipeline ? ' has-pipeline' : ''}`}
      data-reveal
      style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
      onPointerMove={trackSpotlight}
    >
      <div className="case-study-body">
        <p className="case-study-kicker">{index === 0 ? 'featured · production work' : 'case study'}</p>
        <h3>{study.title}</h3>
        <PlaceholderBadge show={study.placeholder} />
        <p className="case-study-desc">{study.description}</p>
        <ul className="tags" aria-label="Technologies">
          {study.tags.map((tag) => (
            <li className="tag" key={tag}>
              <span aria-hidden="true">#</span>
              {tag}
            </li>
          ))}
        </ul>
        {study.repoUrl || study.demoUrl ? (
          <div className="case-study-links">
            {study.repoUrl ? (
              <a className="text-link" href={study.repoUrl} target="_blank" rel="noopener noreferrer">
                <GitHubIcon size={16} /> Source
                <span className="sr-only"> for {study.title} (opens in a new tab)</span>
              </a>
            ) : null}
            {study.demoUrl ? (
              <a className="text-link" href={study.demoUrl} target="_blank" rel="noopener noreferrer">
                Live demo <ArrowUpRightIcon size={16} />
                <span className="sr-only"> for {study.title} (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
      {study.pipeline ? <Pipeline stages={study.pipeline} /> : null}
    </article>
  )
}

export function Projects({ studies }: Readonly<{ studies: readonly CaseStudy[] }>) {
  const cards = repoData.repos.slice(0, CARD_COUNT)
  const more = repoData.repos.slice(CARD_COUNT)

  return (
    <>
      <div className="case-studies">
        {studies.map((study, index) => (
          <CaseStudyCard key={study.title} study={study} index={index} />
        ))}
      </div>

      <div className="repos-head" data-reveal>
        <h3>
          <GitHubIcon size={18} /> From GitHub
        </h3>
        <a
          className="text-link"
          href={`${profile.github}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
        >
          All {repoData.total} repositories <ArrowUpRightIcon size={16} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>

      <ul className="repo-grid">
        {cards.map((repo, index) => (
          <li
            key={repo.name}
            data-reveal
            style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
          >
            <a
              className="card card-interactive spotlight repo-card"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              onPointerMove={trackSpotlight}
            >
              <span className="repo-top">
                <span className="repo-index">{String(index + 1).padStart(2, '0')}</span>
                <ArrowUpRightIcon className="repo-arrow" size={18} />
              </span>
              <span className="repo-name">{repo.name}</span>
              <span className="repo-desc">{repo.description || 'No description yet.'}</span>
              {repo.language ? (
                <span className="repo-lang">
                  <span
                    className="lang-dot"
                    style={{ background: LANGUAGE_COLORS[repo.language] ?? 'var(--muted)' }}
                    aria-hidden="true"
                  />
                  {repo.language}
                </span>
              ) : null}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      {more.length > 0 ? (
        <p className="repos-more" data-reveal>
          <span className="repos-more-label">Also on GitHub:</span>{' '}
          {more.map((repo, index) => (
            <span key={repo.name}>
              {index > 0 ? ', ' : null}
              <a className="inline-link" href={repo.url} target="_blank" rel="noopener noreferrer">
                {repo.name}
              </a>
            </span>
          ))}
        </p>
      ) : null}
    </>
  )
}
