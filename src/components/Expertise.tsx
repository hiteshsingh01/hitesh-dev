import type { CSSProperties } from 'react'
import { expertise } from '../data/content'
import { trackSpotlight } from '../lib/dom'
import { ExpertiseIcon } from './Icons'

export function Expertise() {
  return (
    <ul className="expertise-grid">
      {expertise.map((item, index) => (
        <li
          key={item.path}
          className="card card-interactive spotlight expertise-card"
          data-reveal
          style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
          onPointerMove={trackSpotlight}
        >
          <span className="expertise-icon" aria-hidden="true">
            <ExpertiseIcon name={item.icon} size={22} />
          </span>
          <p className="expertise-path">{item.path}</p>
          <h3>{item.title}</h3>
          <p className="expertise-detail">{item.detail}</p>
        </li>
      ))}
    </ul>
  )
}
