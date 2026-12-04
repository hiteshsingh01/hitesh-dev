import type { CSSProperties } from 'react'
import type { Testimonial } from '../data/types'
import { QuoteIcon } from './Icons'
import { PlaceholderBadge } from './ui'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function Testimonials({ items }: Readonly<{ items: readonly Testimonial[] }>) {
  return (
    <ul className="testimonial-grid">
      {items.map((item, index) => (
        <li
          key={`${item.name}-${index}`}
          data-reveal
          style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
        >
          <figure className="card testimonial">
            <QuoteIcon className="testimonial-quote-icon" size={28} />
            <PlaceholderBadge show={item.placeholder} />
            <blockquote>
              <p>{item.quote}</p>
            </blockquote>
            <figcaption>
              <span className="avatar" aria-hidden="true">
                {initials(item.name)}
              </span>
              <span>
                {item.url ? (
                  <a className="testimonial-name" href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.name}
                  </a>
                ) : (
                  <span className="testimonial-name">{item.name}</span>
                )}
                <span className="testimonial-role">{item.role}</span>
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
