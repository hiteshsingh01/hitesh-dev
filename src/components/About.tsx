import type { CSSProperties } from 'react'
import { about, profile } from '../data/content'
import { repoData } from '../data/repos'
import { BriefcaseIcon, GitHubIcon, GraduationIcon, MapPinIcon } from './Icons'

const facts = [
  { label: 'Role', value: `${profile.title} · ${profile.company}`, Icon: BriefcaseIcon },
  { label: 'Based in', value: profile.location, Icon: MapPinIcon },
  { label: 'Education', value: profile.education, Icon: GraduationIcon },
  { label: 'Open source', value: `${repoData.total} public repositories`, Icon: GitHubIcon },
] as const

export function About() {
  return (
    <div className="about-grid">
      <div className="about-copy" data-reveal>
        {about.map((paragraph, index) => (
          <p key={paragraph} className={index === 0 ? 'about-lead' : undefined}>
            {paragraph}
          </p>
        ))}
      </div>

      <dl className="card facts" data-reveal style={{ '--reveal-delay': '80ms' } as CSSProperties}>
        {facts.map(({ label, value, Icon }) => (
          <div className="fact" key={label}>
            <span className="fact-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <div>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}
