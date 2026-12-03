import { useEffect, useState } from 'react'

/**
 * Tracks which main section is under the reading line and returns its id
 * (without the leading `#`). Used for the nav's active indicator.
 *
 * Scroll-position based rather than ratio based, so short sections near the
 * bottom of the page (contact) still become active once they reach the
 * reading line.
 */
export function useActiveSection() {
  const [activeId, setActiveId] = useState('top')

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section[id]'),
    )
    if (sections.length === 0) return

    let frame = 0

    const update = () => {
      frame = 0
      const navbar = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--navbar-height',
        ),
      )
      const offset = Number.isFinite(navbar) ? navbar : 64
      const line = window.scrollY + offset + window.innerHeight * 0.35
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4

      if (atBottom) {
        setActiveId(sections[sections.length - 1].id)
        return
      }

      let current = sections[0].id
      for (const section of sections) {
        const top = section.getBoundingClientRect().top + window.scrollY
        if (top <= line) current = section.id
      }
      setActiveId(current)
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [])

  return activeId
}
