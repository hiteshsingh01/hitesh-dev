import { heroBadges, heroLinks, profile } from '../data/content'
import { BlinkingCursor } from './BlinkingCursor'
import { HeroLogo } from './HeroLogo'
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons'

const [firstName, ...restOfName] = profile.name.split(' ')
const surname = restOfName.join(' ')

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <p className="section-label hero-label">
          <span className="accent">00</span> / devops engineer · jaipur, india
        </p>

        <h1 id="hero-heading" className="hero-title">
          {firstName} <span className="accent-text">{surname}</span>
        </h1>

        <p className="hero-tagline">
          {profile.tagline}
          <BlinkingCursor />
        </p>

        <div className="hero-actions">
          <a className="btn glass" href="#projects">
            view projects
            <ArrowDownIcon />
          </a>
          <a className="btn glass" href="#contact">
            get in touch
            <ArrowUpRightIcon />
          </a>
        </div>

        <ul className="hero-badges" aria-label="Credentials">
          {heroBadges.map((badge) => (
            <li className="hero-badge glass" key={badge}>
              {badge}
            </li>
          ))}
        </ul>

        <ul className="hero-links" aria-label="Profiles">
          {heroLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                {...(link.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {link.label}
                {link.external && (
                  <span className="sr-only"> (opens in a new tab)</span>
                )}
              </a>
            </li>
          ))}
        </ul>

        <a className="hero-scroll" href="#about" aria-label="Scroll to about">
          <span>scroll</span>
          <span className="hero-scroll-arrow" aria-hidden="true">
            ↓
          </span>
        </a>
      </div>

      <HeroLogo />
    </section>
  )
}
