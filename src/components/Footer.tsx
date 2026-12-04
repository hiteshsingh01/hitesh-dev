import { useEffect, useRef } from 'react'
import { profile } from '../data/content'
import { ArrowUpIcon } from './Icons'
import type { NavItem } from './Navbar'
import { BlinkingCursor, SocialLinks } from './ui'

const YEAR = new Date().getFullYear()

/** Floating "back to top" button, shown after the first screen. */
function BackToTop() {
  const buttonRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      buttonRef.current?.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.9)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
    }
  }, [])

  return (
    <a ref={buttonRef} href="#top" className="icon-btn back-to-top" aria-label="Back to top">
      <ArrowUpIcon size={18} />
    </a>
  )
}

export function Footer({ items }: Readonly<{ items: readonly NavItem[] }>) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand" href="#top">
            <span className="brand-mark" aria-hidden="true">
              ~$
            </span>
            <span className="brand-name">
              hitesh<span className="brand-dim">@dev</span>
            </span>
          </a>
          <p>{profile.tagline}</p>
          <SocialLinks />
        </div>

        <nav aria-label="Footer">
          <ul className="footer-links">
            {items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="container footer-bottom">
        <p>
          © {YEAR} {profile.name}. Built with React, Vite & TypeScript.
        </p>
        <p className="footer-exit" aria-hidden="true">
          <span className="accent">$</span> exit 0
          <BlinkingCursor />
        </p>
      </div>

      <BackToTop />
    </footer>
  )
}
