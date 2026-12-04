import { useEffect } from 'react'

const REVEAL_SELECTOR = '[data-reveal]:not(.is-revealed)'

/**
 * Fades elements marked `data-reveal` in once as they enter the viewport.
 * The hidden state only applies when JS is running (`has-js`, set in
 * index.html), so content stays visible if scripts fail to load. Stagger with
 * the `--reveal-delay` custom property.
 */
export function useReveal() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
    if (elements.length === 0) return

    if (!('IntersectionObserver' in window)) {
      for (const element of elements) element.classList.add('is-revealed')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )

    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [])
}
