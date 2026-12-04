import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { about, profile } from '../data/content'
import { BlinkingCursor } from './BlinkingCursor'
import { TuxParticles } from './TuxParticles'

const [firstName, ...restOfName] = profile.name.split(' ')
const surname = restOfName.join(' ')

const ACCENT_PHRASE = 'Zentek Infosoft.'
const [introBefore, introAfter] = about.split(ACCENT_PHRASE)
const introBeforeWordCount = countWords(introBefore)

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

type IntroWordsProps = {
  text: string
  startIndex: number
  highlight?: boolean
}

function IntroWords({ text, startIndex, highlight = false }: IntroWordsProps) {
  const tokens = text.split(/(\s+)/)
  const isWord = (token: string) => token !== '' && !/^\s+$/.test(token)

  return (
    <>
      {tokens.map((token, tokenIndex) => {
        if (token === '') return null
        if (!isWord(token)) return token

        const wordIndex =
          startIndex + tokens.slice(0, tokenIndex).filter(isWord).length
        const isFirstHighlight = highlight && token === 'Zentek'
        const isLastHighlight = highlight && token === 'Infosoft.'
        const isHighlight = isFirstHighlight || isLastHighlight
        const className = [
          'hero-intro-word',
          isHighlight && 'hero-intro-highlight-word',
          isFirstHighlight && 'accent-text hero-intro-highlight-first',
          isLastHighlight && 'hero-intro-highlight-last',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <span
            key={`${wordIndex}-${tokenIndex}`}
            className={className}
            style={
              {
                '--word-index': wordIndex,
                '--underline-index': introBeforeWordCount,
              } as CSSProperties
            }
          >
            {isLastHighlight ? (
              <>
                <span className="accent-text">Infosoft</span>.
              </>
            ) : (
              token
            )}
          </span>
        )
      })}
    </>
  )
}

function HeroIntro() {
  const paragraphRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const paragraph = paragraphRef.current
    if (!paragraph) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const highlightWords = Array.from(
      paragraph.querySelectorAll<HTMLElement>('.hero-intro-highlight-word'),
    )

    const updateLineState = () => {
      if (highlightWords.length < 2) return
      const tops = new Set(
        highlightWords.map((word) => Math.round(word.getBoundingClientRect().top)),
      )
      paragraph.classList.toggle('is-same-line', tops.size === 1)
    }

    // Landing-page reveal plays once on load. Scrolling away never hides or
    // restarts it; only the below-the-fold sections replay on scroll.
    if (!motionQuery.matches) paragraph.classList.add('is-playing')

    updateLineState()
    const resizeObserver = new ResizeObserver(updateLineState)
    resizeObserver.observe(paragraph)

    return () => resizeObserver.disconnect()
  }, [])

  return (
    <p
      ref={paragraphRef}
      className="about-statement hero-intro hero-intro-animated"
      aria-label={about}
    >
      <IntroWords text={introBefore} startIndex={0} />
      <IntroWords text={ACCENT_PHRASE} startIndex={introBeforeWordCount} highlight />
      <IntroWords text={introAfter} startIndex={introBeforeWordCount + 2} />
    </p>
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

          <HeroIntro />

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
