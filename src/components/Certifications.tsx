import type { CSSProperties } from 'react'
import type { Certification } from '../data/types'
import { ArrowUpRightIcon, AwardIcon } from './Icons'
import { PlaceholderBadge } from './ui'

export function Certifications({ items }: Readonly<{ items: readonly Certification[] }>) {
  return (
    <ul className="cert-grid">
      {items.map((cert, index) => (
        <li
          key={`${cert.name}-${index}`}
          className="card cert-card"
          data-reveal
          style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
        >
          <span className="cert-icon" aria-hidden="true">
            <AwardIcon size={22} />
          </span>
          <div className="cert-body">
            <h3>{cert.name}</h3>
            <p className="cert-meta">
              {cert.issuer} · {cert.year}
            </p>
            <PlaceholderBadge show={cert.placeholder} />
            {cert.credentialUrl ? (
              <a
                className="text-link"
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Verify credential <ArrowUpRightIcon size={14} />
                <span className="sr-only"> for {cert.name} (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
