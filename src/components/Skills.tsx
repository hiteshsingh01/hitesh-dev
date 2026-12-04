import type { CSSProperties } from 'react'
import { skills } from '../data/content'

export function Skills() {
  return (
    <ul className="skills-grid">
      {skills.map((group, index) => (
        <li
          key={group.label}
          className="card skill-group"
          data-reveal
          style={{ '--reveal-delay': `${index * 50}ms` } as CSSProperties}
        >
          <h3 className="skill-label">
            <span className="accent" aria-hidden="true">
              ~/
            </span>
            {group.label}
            <span className="skill-count">{group.items.length}</span>
          </h3>
          <ul className="chips" aria-label={`${group.label} tools`}>
            {group.items.map((item) => (
              <li className="chip" key={item}>
                {item}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
