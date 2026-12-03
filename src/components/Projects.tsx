import type { CSSProperties } from 'react'
import { featured, pipelineStages } from '../data/content'
import { repoData } from '../data/repos'
import { ArrowRightIcon, ArrowUpRightIcon } from './Icons'

export function Projects() {
  const cardProjects = repoData.repos.slice(0, 4)
  const moreProjects = repoData.repos.slice(4)

  return (
    <>
      <article
        className="featured-card glass card-hover projects-featured"
        data-reveal
      >
        <div className="featured-content">
          <h3>{featured.title}</h3>
          <p>{featured.description}</p>
          <ul className="tags" aria-label="Technologies">
            {featured.tags.map((tag) => (
              <li className="tag" key={tag}>
                <span className="tag-hash" aria-hidden="true">
                  #
                </span>
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="featured-flow">
          <p className="flow-label">deployment pipeline</p>
          <ol className="flow" aria-label="Deployment stages">
            {pipelineStages.map((stage, index) => (
              <li className="flow-item" key={`${stage}-${index}`}>
                <span
                  className={`flow-chip glass${
                    stage === 'approval' ? ' is-approval' : ''
                  }`}
                >
                  {stage}
                </span>
                {index < pipelineStages.length - 1 ? (
                  <ArrowRightIcon className="flow-arrow" />
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </article>

      <ul className="project-grid projects-grid">
        {cardProjects.map((repo, index) => (
          <li key={repo.name}>
            <a
              className="project-card glass card-hover"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              data-reveal
              style={
                { '--reveal-delay': `${index * 70}ms` } as CSSProperties
              }
            >
              <span className="project-meta">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <span>{repo.language || '—'}</span>
              </span>
              <h3 className="project-name">{repo.name}</h3>
              <p className="project-desc">{repo.description || '—'}</p>
              <span className="project-open">
                open repository
                <ArrowUpRightIcon />
              </span>
            </a>
          </li>
        ))}
      </ul>

      {moreProjects.length > 0 ? (
        <p className="projects-more" data-reveal>
          <span className="projects-more-label">also on github</span>
          {moreProjects.map((repo, index) => (
            <span className="projects-more-item" key={repo.name}>
              {index > 0 ? (
                <span className="projects-more-sep" aria-hidden="true">
                  ·
                </span>
              ) : null}
              <a
                className="inline-link"
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {repo.name}
              </a>
              <span className="projects-more-meta">
                {' '}
                — {repo.description || '—'} ({repo.language || '—'})
              </span>
            </span>
          ))}
        </p>
      ) : null}

      <p className="projects-footer" data-reveal>
        <a
          className="inline-link"
          href="https://github.com/hiteshsingh01?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
        >
          ... {repoData.total} repositories on github
        </a>
      </p>
    </>
  )
}
