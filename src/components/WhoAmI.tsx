import { profile } from '../data/content'
import { usePrefersReducedMotion, useTypewriter } from '../hooks/useTypewriter'
import { BlinkingCursor } from './BlinkingCursor'

const TYPE_LINES = [profile.name, profile.role, profile.tagline] as const

export function WhoAmI() {
  const reduceMotion = usePrefersReducedMotion()
  const [name, role, tagline] = useTypewriter(TYPE_LINES, !reduceMotion)

  return (
    <section
      id="top"
      aria-labelledby="whoami-heading"
      className="terminal-section whoami-section"
    >
      <p className="prompt">
        <span className="prompt-dollar" aria-hidden="true">
          $
        </span>
        <span>whoami</span>
      </p>

      <div className="whoami">
        <h1 id="whoami-heading" className="whoami-name">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden="true">{name || '\u00a0'}</span>
        </h1>
        <p className="whoami-role">
          <span className="sr-only">{profile.role}</span>
          <span aria-hidden="true">{role || '\u00a0'}</span>
        </p>
        <p className="whoami-tagline">
          <span className="sr-only">{profile.tagline}</span>
          <span aria-hidden="true">
            {tagline || '\u00a0'}
            <BlinkingCursor />
          </span>
        </p>
      </div>
    </section>
  )
}
