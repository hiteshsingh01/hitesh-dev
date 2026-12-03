import { about, profile } from '../data/content'
import { BlinkingCursor } from './BlinkingCursor'
import { TuxParticles } from './TuxParticles'

const [firstName, ...restOfName] = profile.name.split(' ')
const surname = restOfName.join(' ')

function Introduction() {
  const [before, ...rest] = about.split('Zentek Infosoft')

  if (rest.length === 0) return <>{about}</>

  return (
    <>
      {before}
      <span className="accent-text">Zentek Infosoft</span>
      {rest.join('Zentek Infosoft')}
    </>
  )
}

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <div className="hero-layout container">
        <div className="hero-copy">
          <p className="section-label hero-metadata">
            <span className="accent">00</span> /{' '}
            <span className="hero-metadata-text">DEVOPS ENGINEER</span>{' '}
            <span className="hero-metadata-sep" aria-hidden="true">
              ·
            </span>{' '}
            <span className="hero-metadata-text">JAIPUR, INDIA</span>
          </p>

          <h1 id="hero-heading" className="hero-title">
            {firstName} <span className="accent-text">{surname}</span>
          </h1>

          <p className="hero-tagline">
            {profile.tagline}
            <BlinkingCursor />
          </p>

          <p className="about-statement hero-intro">
            <Introduction />
          </p>

          <div className="hero-actions">
            <a className="hero-cta" href="#projects">
              view projects <span aria-hidden="true">↓</span>
            </a>
            <a className="hero-cta hero-cta-secondary" href="#contact">
              get in touch <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div
          id="tux-slot"
          className="tux-particles-slot"
          role="img"
          aria-label="Animated particle illustration of Tux, the Linux mascot"
        >
          <TuxParticles
            src={`${import.meta.env.BASE_URL}linuxlogo.png`}
            repelRadius={90}
            color="#d4d4d4"
          />
        </div>
      </div>
    </section>
  )
}
