import { useEffect, useRef, useState } from 'react'
import { CloseIcon, MenuIcon } from './Icons'
import { ThemeToggle } from './ThemeToggle'
import { SocialLinks } from './ui'

export type NavItem = { id: string; label: string; primary?: boolean }

type NavbarProps = Readonly<{ items: readonly NavItem[]; activeId: string }>

const DESKTOP_QUERY = '(min-width: 1024px)'

export function Navbar({ items, activeId }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const primaryItems = items.filter((item) => item.primary)

  // Scroll progress bar + "scrolled" styling, written straight to the DOM so
  // scrolling never re-renders React.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0
      progressRef.current?.style.setProperty('transform', `scaleX(${progress})`)
      headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 8)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  // Mobile menu: Esc closes, background becomes inert, focus moves in and
  // returns to the toggle on close, and it closes when resized to desktop.
  useEffect(() => {
    if (!open) return

    const root = document.documentElement
    const background = [document.getElementById('main'), document.querySelector('.site-footer')]
    root.classList.add('menu-open')
    background.forEach((element) => element?.setAttribute('inert', ''))
    // Wait a frame so the panel is no longer `visibility: hidden` (focus
    // calls on hidden elements are ignored).
    const focusFrame = requestAnimationFrame(() =>
      panelRef.current?.querySelector<HTMLElement>('a, button')?.focus(),
    )

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const onDesktop = () => desktop.matches && setOpen(false)

    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onDesktop)
    const menuButton = menuButtonRef.current

    return () => {
      cancelAnimationFrame(focusFrame)
      root.classList.remove('menu-open')
      background.forEach((element) => element?.removeAttribute('inert'))
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onDesktop)
      menuButton?.focus({ preventScroll: true })
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header ref={headerRef} className={`site-header${open ? ' is-open' : ''}`}>
      <div className="container nav">
        <a className="brand" href="#top" onClick={close} aria-label="Hitesh Singh, back to top">
          <span className="brand-mark" aria-hidden="true">
            ~$
          </span>
          <span className="brand-name">
            hitesh<span className="brand-dim">@dev</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {primaryItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeId === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle className="nav-theme" />
          <a className="btn btn-primary btn-sm nav-cta" href="#contact">
            Let&apos;s talk
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <div className="scroll-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      <div
        id="mobile-menu"
        ref={panelRef}
        className="mobile-menu"
        data-open={open}
        inert={!open}
      >
        <div className="container">
          <nav aria-label="Mobile">
            <ul className="mobile-links">
              {items.map((item, index) => (
                <li key={item.id} style={{ transitionDelay: open ? `${index * 30}ms` : '0ms' }}>
                  <a
                    href={`#${item.id}`}
                    onClick={close}
                    aria-current={activeId === item.id ? 'location' : undefined}
                  >
                    <span className="mobile-link-index">{String(index + 1).padStart(2, '0')}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mobile-menu-foot">
            <ThemeToggle showLabels />
            <SocialLinks />
          </div>
        </div>
      </div>
    </header>
  )
}
