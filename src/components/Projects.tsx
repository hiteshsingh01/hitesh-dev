import { repoData } from '../data/repos'
import { ArrowUpRightIcon } from './Icons'

export function Projects() {
  const cardProjects = repoData.repos.slice(0, 4)
  const moreProjects = repoData.repos.slice(4)

  return (
    <>
      <ul className="project-grid">
        {cardProjects.map((repo, index) => (
          <li key={repo.name}>
            <a
              className="project-card glass card-hover"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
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
        <p className="projects-more">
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

      <p className="projects-footer">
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
