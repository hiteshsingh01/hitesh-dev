import type { CSSProperties } from 'react'
import { BlinkingCursor } from './components/BlinkingCursor'
import { Hero } from './components/Hero'
import { ArrowUpRightIcon, GitHubIcon } from './components/Icons'
import { Projects } from './components/Projects'
import { SectionHeader } from './components/SectionHeader'
import { Stack } from './components/Stack'
import { contacts, focus } from './data/content'
import { useActiveSection } from './hooks/useActiveSection'
import { useReveal } from './hooks/useReveal'

const navItems = [
  { href: '#top', label: 'about' },
  { href: '#focus', label: 'focus' },
  { href: '#projects', label: 'projects' },
  { href: '#stack', label: 'stack' },
  { href: '#contact', label: 'contact' },
] as const

function App() {
  const activeSection = useActiveSection()
  useReveal()

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="ambient" aria-hidden="true">
        <span className="glow glow-a" />
        <span className="glow glow-b" />
        <span className="glow glow-c" />
        <span className="dot-grid" />
      </div>

      <header className="nav-shell">
        <div className="nav-inner container">
          <a className="nav-brand" href="#top">
            hitesh@dev:<span className="nav-brand-mark">~$</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {navItems.map((item) => (
              <a
                href={item.href}
                key={item.href}
                aria-current={
                  activeSection === item.href.slice(1) ? 'location' : undefined
                }
              >
                {item.label}
              </a>
            ))}
            <a
              className="github-pill glass"
              href="https://github.com/hiteshsingh01"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile (opens in a new tab)"
            >
              <GitHubIcon />
              <span>GitHub</span>
              <ArrowUpRightIcon className="pill-arrow" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Hero />

        <section id="focus" className="section" aria-labelledby="focus-heading">
          <div className="container">
            <SectionHeader
              sectionId="focus"
              index="01"
              label="focus"
              title="What I work on."
            />

            <ul className="focus-grid">
              {focus.map((item, index) => (
                <li
                  className="focus-card glass card-hover"
                  key={item.area}
                  data-reveal
                  style={
                    { '--reveal-delay': `${index * 60}ms` } as CSSProperties
                  }
                >
                  <h3 className="focus-area">{item.area}</h3>
                  <p className="focus-detail">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="projects"
          className="section"
          aria-labelledby="projects-heading"
        >
          <div className="container">
            <SectionHeader
              sectionId="projects"
              index="02"
              label="projects"
              title="What I've built."
            />
            <Projects />
          </div>
        </section>

        <section
          id="stack"
          className="section section-stack"
          aria-labelledby="stack-heading"
        >
          <div className="container">
            <SectionHeader
              sectionId="stack"
              index="03"
              label="stack"
              title="Platform layers."
            />
            <Stack />
          </div>
        </section>

        <section
          id="contact"
          className="section section-contact"
          aria-labelledby="contact-heading"
        >
          <div className="container">
            <SectionHeader
              sectionId="contact"
              index="04"
              label="contact"
              title={
                <>
                  Get in <span className="accent-text">touch</span>.
                </>
              }
              className="is-contact"
            />

            <div className="contact-links">
              {contacts.map((contact, index) => (
                <a
                  className="contact-link glass"
                  href={contact.href}
                  key={contact.label}
                  data-reveal
                  style={
                    { '--reveal-delay': `${index * 70}ms` } as CSSProperties
                  }
                  {...(contact.external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {contact.external ? `${contact.label} ↗` : contact.text}
                  {contact.external && (
                    <span className="sr-only"> (opens in a new tab)</span>
                  )}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-meta">© 2026 Hitesh Singh</p>
          <p className="footer-exit">
            <span className="accent">$</span> exit 0
            <BlinkingCursor />
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
