import { BlinkingCursor } from './components/BlinkingCursor'
import { Projects } from './components/Projects'
import { TerminalSection } from './components/TerminalSection'
import { WhoAmI } from './components/WhoAmI'
import {
  about,
  contacts,
  credentials,
  featured,
  focus,
  stack,
} from './data/content'

function App() {
  return (
    <div className="min-h-dvh">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="site-shell mx-auto w-full max-w-[880px] px-6 py-10 max-[600px]:px-3.5 max-[600px]:py-6">
        <header className="topbar">
          <a className="brand" href="#top">
            hitesh@dev <span className="brand-tilde">~</span>
          </a>
          <nav className="nav" aria-label="Primary">
            <a href="#about">about</a>
            <a href="#projects">projects</a>
            <a href="#stack">stack</a>
            <a href="#contact">contact</a>
          </nav>
        </header>

        <main id="main" tabIndex={-1}>
          <div className="window">
            <div className="titlebar">
              <div className="dots" aria-hidden="true">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
              <div className="window-title">hitesh@dev: ~/portfolio</div>
            </div>

            <WhoAmI />

            <TerminalSection id="about" command="cat about.md">
              <p className="about-text">{about}</p>
            </TerminalSection>

            <TerminalSection id="focus" command="ls focus/">
              <dl className="rows">
                {focus.map((item) => (
                  <div className="row" key={item.area}>
                    <dt>{item.area}</dt>
                    <dd>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </TerminalSection>

            <TerminalSection id="featured" command="cat featured.md">
              <article className="featured">
                <h3>{featured.title}</h3>
                <p>{featured.description}</p>
                <ul className="tags" aria-label="Technologies">
                  {featured.tags.map((tag) => (
                    <li key={tag}>
                      <span className="tag-hash" aria-hidden="true">
                        #
                      </span>
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </TerminalSection>

            <TerminalSection id="projects" command="ls ~/projects">
              <Projects />
            </TerminalSection>

            <TerminalSection id="stack" command="cat stack.txt">
              <dl className="rows">
                {stack.map((item) => (
                  <div className="row" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </TerminalSection>

            <TerminalSection id="credentials" command="cat credentials">
              <dl className="rows">
                {credentials.map((item) => (
                  <div className="row" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </TerminalSection>

            <TerminalSection id="contact" command="contact --list">
              <dl className="rows">
                {contacts.map((contact) => (
                  <div className="row" key={contact.label}>
                    <dt>{contact.label}</dt>
                    <dd>
                      <a
                        className="inline-link"
                        href={contact.href}
                        {...(contact.external
                          ? { target: '_blank', rel: 'noopener noreferrer' }
                          : {})}
                      >
                        {contact.text}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </TerminalSection>

            <div className="exit-section">
              <span className="prompt-dollar" aria-hidden="true">
                $
              </span>
              <span>exit</span>
              <BlinkingCursor />
            </div>
          </div>
        </main>

        <footer className="site-footer">© 2026 Hitesh Singh</footer>
      </div>
    </div>
  )
}

export default App
