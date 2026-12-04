import type { CSSProperties } from 'react'
import type { TimelineEntry } from '../data/types'
import { BriefcaseIcon, GraduationIcon, MapPinIcon } from './Icons'
import { PlaceholderBadge } from './ui'

export function Experience({ entries }: Readonly<{ entries: readonly TimelineEntry[] }>) {
  return (
    <ol className="timeline">
      {entries.map((entry, index) => {
        const Icon = entry.kind === 'education' ? GraduationIcon : BriefcaseIcon
        return (
          <li
            key={`${entry.org}-${entry.title}`}
            className="timeline-item"
            data-reveal
            style={{ '--reveal-delay': `${index * 70}ms` } as CSSProperties}
          >
            <span className="timeline-marker" aria-hidden="true">
              <Icon size={16} />
            </span>
            <article className="card timeline-card">
              <header className="timeline-head">
                <div>
                  <h3>
                    {entry.title} <span className="timeline-org">· {entry.org}</span>
                  </h3>
                  {entry.location ? (
                    <p className="timeline-location">
                      <MapPinIcon size={14} /> {entry.location}
                    </p>
                  ) : null}
                </div>
                <span className={`pill${entry.period === 'Present' ? ' pill-live' : ''}`}>
                  {entry.period === 'Present' ? 'Current role' : entry.period}
                </span>
              </header>
              <PlaceholderBadge show={entry.placeholder} />
              {entry.summary ? <p className="timeline-summary">{entry.summary}</p> : null}
              {entry.highlights?.length ? (
                <ul className="timeline-highlights">
                  {entry.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          </li>
        )
      })}
    </ol>
  )
}
