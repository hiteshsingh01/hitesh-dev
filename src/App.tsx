import { BlinkingCursor } from './components/BlinkingCursor'
import { Hero } from './components/Hero'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  GitHubIcon,
} from './components/Icons'
import { Projects } from './components/Projects'
import { SectionHeader } from './components/SectionHeader'
import { Stack } from './components/Stack'
import {
  about,
  contacts,
  featured,
  focus,
  pipelineStages,
  stats,
} from './data/content'

function AboutStatement() {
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

const navItems = [
  { href: '#about', label: 'about' },
  { href: '#focus', label: 'focus' },
  { href: '#projects', label: 'projects' },
  { href: '#stack', label: 'stack' },
  { href: '#contact', label: 'contact' },
] as const

function App() {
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
        <div className="nav-inner">
          <a className="nav-brand" href="#top">
            hitesh@dev:<span className="nav-brand-mark">~$</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {navItems.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
            <a
              className="github-pill glass"
              href="https://github.com/hiteshsingh01"
              target="_blank"
              rel="noopener noreferrer"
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

        <section id="about" className="section" aria-labelledby="about-heading">
          <SectionHeader
            sectionId="about"
            index="01"
            label="about"
            title="I build the path from commit to production."
          />

          <p className="about-statement">
            <AboutStatement />
          </p>

          <ul className="stats" aria-label="At a glance">
            {stats.map((stat) => (
              <li className="stat-card glass card-hover" key={stat.value}>
                <span className="stat-label">{stat.label}</span>
                <span className="stat-value">{stat.value}</span>
                <p className="stat-detail">{stat.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="focus" className="section" aria-labelledby="focus-heading">
          <SectionHeader
            sectionId="focus"
            index="02"
            label="focus"
            title="Where I do the work."
          />

          <ul className="focus-grid">
            {focus.map((item, index) => (
              <li className="focus-card glass card-hover" key={item.area}>
                <span className="focus-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="focus-area">{item.area}</h3>
                <p className="focus-detail">{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="featured"
          className="section"
          aria-labelledby="featured-heading"
        >
          <SectionHeader
            sectionId="featured"
            index="03"
            label="featured"
            title="A pipeline worth showing."
          />

          <article className="featured-card glass card-hover">
            <div className="featured-content">
              <h3>{featured.title}</h3>
              <p>{featured.description}</p>
              <ul className="tags" aria-label="Technologies">
                {featured.tags.map((tag) => (
                  <li className="tag" key={tag}>
                    <span className="tag-hash" aria-hidden="true">
                      #
                    </span>
                    {tag}
                  </li>
                ))}
              </ul>
            </div>

            <div className="featured-flow">
              <p className="flow-label">deployment pipeline</p>
              <ol className="flow" aria-label="Deployment stages">
                {pipelineStages.map((stage, index) => (
                  <li className="flow-item" key={`${stage}-${index}`}>
                    <span
                      className={`flow-chip glass${
                        stage === 'approval' ? ' is-approval' : ''
                      }`}
                    >
                      {stage}
                    </span>
                    {index < pipelineStages.length - 1 ? (
                      <ArrowRightIcon className="flow-arrow" />
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          </article>
        </section>

        <section
          id="projects"
          className="section"
          aria-labelledby="projects-heading"
        >
          <SectionHeader
            sectionId="projects"
            index="04"
            label="projects"
            title="Things I've built."
          />
          <Projects />
        </section>

        <section id="stack" className="section" aria-labelledby="stack-heading">
          <SectionHeader
            sectionId="stack"
            index="05"
            label="stack"
            title="The toolbox."
          />
          <Stack />
        </section>

        <section
          id="contact"
          className="section section-contact"
          aria-labelledby="contact-heading"
        >
          <SectionHeader
            sectionId="contact"
            index="06"
            label="contact"
            title="Get in touch."
            className="is-contact"
          />

          <div className="contact-links">
            {contacts.map((contact) => (
              <a
                className="contact-link glass card-hover"
                href={contact.href}
                key={contact.label}
                {...(contact.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                <span className="contact-label">{contact.label}</span>
                <span className="contact-value">{contact.text}</span>
                <ArrowUpRightIcon className="contact-arrow" />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p className="footer-exit">
          <span className="accent">$</span> exit
          <BlinkingCursor />
        </p>
        <p className="footer-meta">© 2026 Hitesh Singh · DevOps Engineer, Jaipur</p>
      </footer>
    </div>
  )
}

export default App
