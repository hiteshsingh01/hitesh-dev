import { repoData } from '../data/repos'

export function Projects() {
  return (
    <>
      <ul className="project-list">
        {repoData.repos.map((repo) => (
          <li key={repo.name} className="project-item">
            <a
              className="project-row"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="project-name">{repo.name}</span>
              <span className="project-desc">{repo.description || '—'}</span>
              <span className="project-lang">{repo.language || '—'}</span>
            </a>
          </li>
        ))}
      </ul>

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
