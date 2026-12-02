import { useEffect, useRef, useState } from 'react'
import { logoStages } from '../data/content'
import { infinityMark } from '../lib/infinityMark'

const MODEL_URL = `${import.meta.env.BASE_URL}models/devops-infinity.glb`

type LogoStatus = 'loading' | 'ready' | 'error'

let webglSupport: boolean | null = null

function supportsWebGL() {
  if (webglSupport !== null) return webglSupport

  try {
    const canvas = document.createElement('canvas')
    webglSupport = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    webglSupport = false
  }

  return webglSupport
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)

    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function InfinityMark() {
  return (
    <svg
      className="hero-logo-svg"
      viewBox={infinityMark.viewBox}
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="hero-logo-path"
        d={infinityMark.path}
        pathLength={1}
        vectorEffect="non-scaling-stroke"
      />
      {infinityMark.nodes.map((node, index) => (
        <circle
          key={index}
          className="hero-logo-dot"
          cx={node.x}
          cy={node.y}
          r={3.1}
          style={{ animationDelay: `${index * 0.45}s` }}
        />
      ))}
    </svg>
  )
}

export function HeroLogo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<LogoStatus>('loading')
  const [webgl] = useState(supportsWebGL)
  const isNarrow = useMediaQuery('(max-width: 767px)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const useFallback = isNarrow || reduceMotion || !webgl

  useEffect(() => {
    if (useFallback) return

    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    setStatus('loading')

    let cancelled = false
    let teardown: (() => void) | undefined
    let observer: IntersectionObserver | undefined
    let idleHandle: number | undefined
    let timeoutHandle: number | undefined
    let paintHandle: number | undefined
    let loadHandler: (() => void) | undefined

    const start = async () => {
      if (cancelled) return

      try {
        const { mountHeroLogo } = await import('../lib/heroLogo')
        if (cancelled) return

        teardown = mountHeroLogo({
          canvas,
          container,
          modelUrl: MODEL_URL,
          onReady: () => {
            if (!cancelled) setStatus('ready')
          },
          onError: (error) => {
            if (cancelled) return
            console.error('Failed to load the hero 3D logo', error)
            setStatus('error')
          },
        })
      } catch (error) {
        if (cancelled) return
        console.error('Failed to start the hero 3D logo', error)
        setStatus('error')
      }
    }

    const queueStart = () => {
      if (cancelled) return

      // Let the first post-load frame paint before fetching the 3D chunk.
      paintHandle = window.requestAnimationFrame(() => {
        if (cancelled) return
        paintHandle = window.requestAnimationFrame(() => {
          paintHandle = undefined
          if (cancelled) return

          const idleWindow = window as Window & {
            requestIdleCallback?: (
              callback: () => void,
              options?: { timeout: number },
            ) => number
          }

          if (typeof idleWindow.requestIdleCallback === 'function') {
            idleHandle = idleWindow.requestIdleCallback(() => void start(), {
              timeout: 1500,
            })
          } else {
            timeoutHandle = window.setTimeout(() => void start(), 220)
          }
        })
      })
    }

    const schedule = () => {
      // Keep the 3D chunk out of the critical path: wait until the initial
      // document, styles and fonts have settled, then use idle time.
      if (document.readyState === 'complete') {
        queueStart()
        return
      }

      loadHandler = () => {
        loadHandler = undefined
        queueStart()
      }
      window.addEventListener('load', loadHandler, { once: true })
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect()
            schedule()
          }
        },
        { rootMargin: '200px' },
      )
      observer.observe(container)
    } else {
      schedule()
    }

    return () => {
      cancelled = true
      observer?.disconnect()

      if (loadHandler) {
        window.removeEventListener('load', loadHandler)
        loadHandler = undefined
      }
      if (idleHandle !== undefined) {
        const idleWindow = window as Window & {
          cancelIdleCallback?: (handle: number) => void
        }
        idleWindow.cancelIdleCallback?.(idleHandle)
      }
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle)
      if (paintHandle !== undefined) window.cancelAnimationFrame(paintHandle)

      teardown?.()
    }
  }, [useFallback])

  return (
    <div className="hero-visual" ref={containerRef}>
      <div className="hero-visual-glow" aria-hidden="true" />

      <div
        className={`hero-logo-mark${
          status === 'ready' && !useFallback ? ' is-live' : ''
        }`}
        role="img"
        aria-label="DevOps infinity loop with eight stages: plan, code, build, test, release, deploy, operate, monitor."
      >
        <InfinityMark />
        {!useFallback && (
          <canvas
            ref={canvasRef}
            className={`hero-logo-canvas${status === 'ready' ? ' is-ready' : ''}`}
            aria-hidden="true"
          />
        )}
      </div>

      <ul className="hero-logo-labels" aria-hidden="true">
        {logoStages.map((stage) => (
          <li key={stage}>{stage}</li>
        ))}
      </ul>
    </div>
  )
}
