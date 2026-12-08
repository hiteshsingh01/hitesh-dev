import type { CSSProperties } from 'react'
import { profile } from '../data/content'
import { assetUrl } from '../lib/dom'
import { useTheme } from '../lib/theme'
import { ArrowRightIcon, DownloadIcon, MapPinIcon } from './Icons'
import { LinuxParticles } from './LinuxParticles'
import { BlinkingCursor, SocialLinks } from './ui'

const PARTICLE_COLORS = { dark: '#cbd5e1', light: '#1e293b' } as const

/** Staggered on-load entrance; see `.enter` in index.css. */
const enter = (order: number) => ({ '--i': order }) as CSSProperties

export function Hero() {
  const { resolved } = useTheme()

  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-badge enter" style={enter(0)}>
            <span className="pulse-dot" aria-hidden="true" />
            {profile.title} at <strong>{profile.company}</strong>
          </p>

          <h1 id="hero-heading" className="hero-title enter" style={enter(1)}>
            {profile.firstName} <span className="gradient-text">{profile.lastName}</span>
          </h1>

          <p className="hero-tagline enter" style={enter(2)}>
            <span className="accent" aria-hidden="true">
              ${' '}
            </span>
            {profile.tagline}
            <BlinkingCursor />
          </p>

          <p className="hero-summary enter" style={enter(3)}>
            {profile.summary}
          </p>

          <div className="hero-actions enter" style={enter(4)}>
            <a className="btn btn-primary" href="#projects">
              View projects <ArrowRightIcon size={16} />
            </a>
            <a className="btn btn-ghost" href="#contact">
              Get in touch
            </a>
            {profile.resumeUrl ? (
              <a
                className="btn btn-ghost"
                href={assetUrl(profile.resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Résumé <DownloadIcon size={16} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>

          <div className="hero-meta enter" style={enter(5)}>
            <SocialLinks />
            <span className="hero-location">
              <MapPinIcon size={16} />
              {profile.location}
            </span>
          </div>
        </div>

        <div className="hero-visual enter" style={enter(2)}>
          <div className="terminal">
            <div className="terminal-bar" aria-hidden="true">
              <span className="terminal-dots">
                <span />
                <span />
                <span />
              </span>
              <span className="terminal-title">~/linux — interactive</span>
            </div>
            <div
              className="linux-slot"
              role="img"
              aria-label="Animated particle illustration of the Linux penguin mascot"
            >
              <LinuxParticles
                src={`${import.meta.env.BASE_URL}linuxlogo.png`}
                repelRadius={90}
                color={PARTICLE_COLORS[resolved]}
              />
            </div>
            <p className="terminal-foot" aria-hidden="true">
              <span>
                <span className="accent">$</span> hover or tap to scatter
              </span>
              <span className="terminal-status">
                <span className="status-dot" /> linux
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
