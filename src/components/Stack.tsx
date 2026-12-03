import type { CSSProperties } from 'react'
import { stack } from '../data/content'

export function Stack() {
  return (
    <ol className="stack-layers">
      {stack.map((group, index) => (
        <li
          className="stack-layer glass"
          key={group.label}
          data-reveal
          style={{ '--reveal-delay': `${index * 45}ms` } as CSSProperties}
        >
          <h3 className="stack-layer-label">{group.label}</h3>

          <ul className="stack-layer-items">
            {group.value.split(',').map((technology) => (
              <li className="stack-layer-item" key={technology.trim()}>
                {technology.trim()}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
