import { profile } from '../data/content'
import { BlinkingCursor } from './BlinkingCursor'
import { InteractiveTerminal } from './InteractiveTerminal'
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons'

const [firstName, ...restOfName] = profile.name.split(' ')
const surname = restOfName.join(' ')

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <p className="section-label hero-label">
          <span className="accent">00</span> / whoami
        </p>

        <h1 id="hero-heading" className="hero-title">
          <span>{firstName}</span>
          <span className="hero-surname accent-text">{surname}</span>
        </h1>

        <p className="hero-role">{profile.role}</p>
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
      </div>

      <div className="hero-terminal-wrap">
        <InteractiveTerminal />
      </div>
    </section>
  )
}
