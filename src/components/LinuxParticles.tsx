import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

type ParticleLayer = 'ink' | 'light'

export interface LinuxParticlesProps {
  src?: string
  color?: string
  repelRadius?: number
  invert?: boolean
  debug?: boolean
}

interface SourceDot {
  x: number
  y: number
  layer: ParticleLayer
  alpha: number
  size: number
}

interface Particle extends SourceDot {
  homeX: number
  homeY: number
  x: number
  y: number
  startX: number
  startY: number
  vx: number
  vy: number
  delay: number
}

interface PointerState {
  x: number
  y: number
  active: boolean
}

interface LinuxSample {
  dots: SourceDot[]
  classificationCanvas: HTMLCanvasElement
  ink: number
  interiorWhite: number
  background: number
}

const SAMPLE_STEP = 4
const SAMPLE_JITTER = 1.5
const BACKGROUND_LUMINANCE = 200
const INK_LUMINANCE = 110
const LIGHT_PROBABILITY = 0.22
const INTRO_DURATION = 2.2
const PARTICLE_DELAY = 0.35
const RANDOM_DELAY = 0.1
const SPRING = 0.06
const DAMPING = 0.85
const REPEL_FORCE = 4
const CLICK_BURST = 12
const BURST_RADIUS = 90
const SETTLE_DISTANCE = 0.05
const SETTLE_SPEED = 0.05
const PADDING_RATIO = 0.08
const MAX_PARTICLES_DESKTOP = 6000
const MAX_PARTICLES_MOBILE = 2500
const DPR_LIMIT = 1.75

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value))
}

function lerp(start: number, end: number, amount: number) {
  return start + (end - start) * amount
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3
}

/** CSS-style cubic-bezier easing, solved by bisection (plenty for 60fps). */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let low = 0
    let high = 1
    let t = x
    for (let step = 0; step < 24; step += 1) {
      t = (low + high) / 2
      if (curve(x1, x2, t) < x) low = t
      else high = t
    }
    return curve(y1, y2, t)
  }
}

const introEase = cubicBezier(0.22, 1, 0.36, 1)

function seededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function luminance(red: number, green: number, blue: number) {
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

async function loadImage(src: string) {
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  await image.decode()
  return image
}

function extractSourceDots(
  image: HTMLImageElement,
  invert: boolean,
  debug: boolean,
): LinuxSample {
  const sourceWidth = Math.max(1, image.naturalWidth)
  const sourceHeight = Math.max(1, image.naturalHeight)
  const source = document.createElement('canvas')
  source.width = sourceWidth
  source.height = sourceHeight

  const context = source.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Unable to read the Linux source')

  context.imageSmoothingEnabled = false
  context.drawImage(image, 0, 0, sourceWidth, sourceHeight)
  const pixels = context.getImageData(0, 0, sourceWidth, sourceHeight).data
  const pixelCount = sourceWidth * sourceHeight
  const levels = new Float32Array(pixelCount)
  const background = new Uint8Array(pixelCount)

  for (let index = 0; index < pixelCount; index += 1) {
    const offset = index * 4
    const alpha = pixels[offset + 3] / 255
    // Composite over white. Never trust RGB on transparent pixels.
    const sourceLuminance = luminance(pixels[offset], pixels[offset + 1], pixels[offset + 2])
    levels[index] = alpha * sourceLuminance + (1 - alpha) * 255
  }

  // Flood-fill white pixels from every corner and every edge (4-neighbour).
  const queue: number[] = []
  const push = (index: number) => {
    if (index < 0 || index >= pixelCount || background[index]) return
    if (levels[index] <= BACKGROUND_LUMINANCE) return
    background[index] = 1
    queue.push(index)
  }

  for (let x = 0; x < sourceWidth; x += 1) {
    push(x)
    push((sourceHeight - 1) * sourceWidth + x)
  }
  for (let y = 0; y < sourceHeight; y += 1) {
    push(y * sourceWidth)
    push(y * sourceWidth + sourceWidth - 1)
  }

  while (queue.length > 0) {
    const index = queue.pop()!
    const x = index % sourceWidth
    const y = Math.floor(index / sourceWidth)

    if (x > 0) push(index - 1)
    if (x + 1 < sourceWidth) push(index + 1)
    if (y > 0) push(index - sourceWidth)
    if (y + 1 < sourceHeight) push(index + sourceWidth)
  }

  const dots: SourceDot[] = []
  const inkProbability = invert ? LIGHT_PROBABILITY : 1
  const lightProbability = invert ? 1 : LIGHT_PROBABILITY
  const random = seededRandom(0x545558 + sourceWidth * sourceHeight + Number(invert))
  const classificationCanvas = document.createElement('canvas')
  classificationCanvas.width = sourceWidth
  classificationCanvas.height = sourceHeight
  const classificationContext = classificationCanvas.getContext('2d')
  if (!classificationContext) throw new Error('Unable to create the classification mask')
  const classificationPixels = new Uint8ClampedArray(pixelCount * 4)
  let ink = 0
  let interiorWhite = 0
  let backgroundCount = 0

  // BACKGROUND has top priority; INTERIOR_WHITE is every non-background lum >= 110.
  for (let index = 0; index < pixelCount; index += 1) {
    if (background[index] === 1) {
      backgroundCount += 1
      continue
    }

    const pixelOffset = index * 4
    if (levels[index] < INK_LUMINANCE) {
      ink += 1
      classificationPixels[pixelOffset] = 255
      classificationPixels[pixelOffset + 3] = 255
    } else {
      interiorWhite += 1
      classificationPixels[pixelOffset + 2] = 255
      classificationPixels[pixelOffset + 3] = 255
    }
  }

  classificationContext.putImageData(
    new ImageData(classificationPixels, sourceWidth, sourceHeight),
    0,
    0,
  )
  if (debug) {
    console.log(
      '[LinuxParticles] classification',
      JSON.stringify({ ink, interiorWhite, background: backgroundCount }),
    )
  }

  for (let y = 0; y < sourceHeight; y += SAMPLE_STEP) {
    for (let x = 0; x < sourceWidth; x += SAMPLE_STEP) {
      const index = y * sourceWidth + x
      if (background[index] === 1) continue

      const level = levels[index]
      const isInk = level < INK_LUMINANCE
      const layer: ParticleLayer = isInk ? 'ink' : 'light'
      const probability = layer === 'ink' ? inkProbability : lightProbability
      if (random() >= probability) continue

      dots.push({
        x: x + (random() - 0.5) * SAMPLE_JITTER * 2,
        y: y + (random() - 0.5) * SAMPLE_JITTER * 2,
        layer,
        alpha: layer === 'ink' ? 0.9 : 0.35,
        size: layer === 'ink' ? 1.4 : 1.1,
      })
    }
  }

  if (dots.length === 0) throw new Error('The Linux source has no sampled dots')

  // `invert` only swaps keep-probabilities; BACKGROUND can never emit dots.
  return {
    dots,
    classificationCanvas,
    ink,
    interiorWhite,
    background: backgroundCount,
  }
}

function capParticles(dots: SourceDot[], maximum: number) {
  if (dots.length <= maximum) return dots

  const random = seededRandom(0x4c494748 + dots.length)
  let result = [...dots]
  const lightCount = result.filter((dot) => dot.layer === 'light').length
  const targetLightCount = Math.max(0, maximum - result.filter((dot) => dot.layer === 'ink').length)
  const lightToRemove = Math.min(lightCount, lightCount - Math.min(lightCount, targetLightCount))

  // Prefer dropping dim light dots before ink dots, then randomly drop the rest.
  if (lightToRemove > 0) {
    const lightIndices = result
      .map((dot, index) => (dot.layer === 'light' ? index : -1))
      .filter((index) => index >= 0)
    const shuffled = [...lightIndices]
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const target = Math.floor(random() * (index + 1))
      ;[shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]]
    }
    const removed = new Set(shuffled.slice(0, lightToRemove))
    result = result.filter((_, index) => !removed.has(index))
  }

  while (result.length > maximum) {
    result.splice(Math.floor(random() * result.length), 1)
  }

  return result
}

export function LinuxParticles({
  src = '/linuxlogo.png',
  color = '#d4d4d4',
  repelRadius = 90,
  invert = false,
  debug = false,
}: LinuxParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  // Colour changes (theme switches) repaint in place instead of re-running
  // the whole effect, which would replay the intro.
  const colorRef = useRef(color)
  const repaintRef = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    const slot = canvas.parentElement ?? canvas
    const pointer: PointerState = { x: -1e6, y: -1e6, active: false }
    let particles: Particle[] = []
    let sourceDots: SourceDot[] = []
    let classificationCanvas: HTMLCanvasElement | undefined
    let sourceImage: HTMLImageElement | undefined
    let width = 1
    let height = 1
    let dpr = 1
    let progress = 0
    let physics = false
    let introRunning = false
    let visible = false
    let pageVisible = !document.hidden
    let destroyed = false
    let cancelled = false
    let frame: number | null = null
    let introStartedAt = 0
    let resizeObserver: ResizeObserver | undefined
    let screenObserver: IntersectionObserver | undefined
    let introStarted = false
    let lastLoggedCount = -1
    let debugSourceWidth = 1
    let debugSourceHeight = 1
    let debugOriginX = 0
    let debugOriginY = 0
    let debugScale = 1
    const debugMode =
      debug || new URLSearchParams(window.location.search).get('debug') === '1'

    const stopLoop = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    const renderOnce = () => {
      if (destroyed) return

      context.clearRect(0, 0, width, height)

      if (debugMode && classificationCanvas) {
        context.drawImage(
          classificationCanvas,
          0,
          0,
          debugSourceWidth,
          debugSourceHeight,
          debugOriginX,
          debugOriginY,
          debugSourceWidth * debugScale,
          debugSourceHeight * debugScale,
        )
        context.globalAlpha = 1
        return
      }

      if (particles.length === 0) return
      context.fillStyle = colorRef.current

      for (const layer of ['ink', 'light'] as const) {
        context.globalAlpha = 1
        for (const particle of particles) {
          if (particle.layer !== layer) continue

          let drawX: number
          let drawY: number
          let alpha: number

          if (physics && !reducedMotion) {
            drawX = particle.x
            drawY = particle.y
            alpha = particle.alpha
          } else if (reducedMotion || physics) {
            drawX = particle.homeX
            drawY = particle.homeY
            alpha = particle.alpha
          } else {
            const local = clamp((progress - particle.delay) / (1 - particle.delay || 1), 0, 1)
            const eased = easeOutCubic(local)
            drawX = lerp(particle.startX, particle.homeX, eased)
            drawY = lerp(particle.startY, particle.homeY, eased)
            alpha = particle.alpha * local
          }

          context.globalAlpha = alpha
          const size = particle.size
          // These dots are smaller than 2px; fillRect keeps rendering batched.
          context.fillRect(drawX - size / 2, drawY - size / 2, size, size)
        }
      }

      context.globalAlpha = 1
    }

    const rebuildTargets = () => {
      if (!sourceImage || width <= 0 || height <= 0 || sourceDots.length === 0) return

      const maximum = window.innerWidth < 768 ? MAX_PARTICLES_MOBILE : MAX_PARTICLES_DESKTOP
      const dots = capParticles(sourceDots, maximum)
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity

      for (const dot of dots) {
        minX = Math.min(minX, dot.x)
        minY = Math.min(minY, dot.y)
        maxX = Math.max(maxX, dot.x)
        maxY = Math.max(maxY, dot.y)
      }

      const sourceWidth = Math.max(1, maxX - minX)
      const sourceHeight = Math.max(1, maxY - minY)
      const paddingX = width * PADDING_RATIO
      const paddingY = height * PADDING_RATIO
      const availableWidth = Math.max(1, width - paddingX * 2)
      const availableHeight = Math.max(1, height - paddingY * 2)
      const scale = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight)
      const drawWidth = sourceWidth * scale
      const drawHeight = sourceHeight * scale
      const originX = paddingX + (availableWidth - drawWidth) / 2 - minX * scale
      const originY = paddingY + (availableHeight - drawHeight) / 2 - minY * scale
      debugSourceWidth = Math.max(1, sourceImage.naturalWidth)
      debugSourceHeight = Math.max(1, sourceImage.naturalHeight)
      debugOriginX = originX
      debugOriginY = originY
      debugScale = scale
      const maxDistance = Math.hypot(width / 2, height / 2) || 1
      const previous = particles
      const random = seededRandom(0x484f4d45 + dots.length + width + height)

      particles = dots.map((dot, index) => {
        const homeX = originX + dot.x * scale
        const homeY = originY + dot.y * scale
        const old = previous[index]
        const startX = width / 2 + (random() - 0.5) * width * 3
        const startY = height / 2 + (random() - 0.5) * height * 3
        const distanceFromCentre = Math.hypot(homeX - width / 2, homeY - height / 2)
        // Keep any live pointer displacement relative to the new home so a
        // resize does not restart the spring after the logo has settled.
        const displacementX = physics && old ? old.x - old.homeX : 0
        const displacementY = physics && old ? old.y - old.homeY : 0

        return {
          ...dot,
          homeX,
          homeY,
          x: physics ? homeX + displacementX : old?.x ?? startX,
          y: physics ? homeY + displacementY : old?.y ?? startY,
          startX: old?.startX ?? startX,
          startY: old?.startY ?? startY,
          vx: 0,
          vy: 0,
          delay: PARTICLE_DELAY * (distanceFromCentre / maxDistance) + random() * RANDOM_DELAY,
        }
      })

      if (debugMode && particles.length !== lastLoggedCount) {
        lastLoggedCount = particles.length
        console.log('[LinuxParticles] particle count', particles.length)
      }
    }

    const resize = () => {
      const bounds = slot.getBoundingClientRect()
      width = Math.max(1, bounds.width)
      height = Math.max(1, bounds.height)
      dpr = Math.min(window.devicePixelRatio || 1, DPR_LIMIT)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.imageSmoothingEnabled = false
      rebuildTargets()
      renderOnce()
    }

    const settleParticles = () => {
      for (const particle of particles) {
        particle.x = particle.homeX
        particle.y = particle.homeY
        particle.vx = 0
        particle.vy = 0
      }
    }

    const isSettled = () => {
      if (introRunning || pointer.active) return false
      if (!physics || reducedMotion) return true

      for (const particle of particles) {
        if (
          Math.abs(particle.x - particle.homeX) > SETTLE_DISTANCE ||
          Math.abs(particle.y - particle.homeY) > SETTLE_DISTANCE ||
          Math.abs(particle.vx) > SETTLE_SPEED ||
          Math.abs(particle.vy) > SETTLE_SPEED
        ) {
          return false
        }
      }

      return true
    }

    const renderFrame = () => {
      if (destroyed) return

      if (introRunning) {
        const elapsed = (performance.now() - introStartedAt) / (INTRO_DURATION * 1000)
        progress = introEase(Math.min(1, elapsed))
        if (elapsed >= 1) {
          // The intro drew from startX/startY; move the live physics state to
          // the same final frame so the spring does not replay the assembly.
          progress = 1
          settleParticles()
          physics = true
          introRunning = false
        }
      }

      if (physics && !reducedMotion) {
        for (const particle of particles) {
          if (pointer.active) {
            const dx = particle.x - pointer.x
            const dy = particle.y - pointer.y
            const distance = Math.hypot(dx, dy)
            if (distance > 0.0001 && distance < repelRadius) {
              const force = REPEL_FORCE * (1 - distance / repelRadius)
              particle.vx += (dx / distance) * force
              particle.vy += (dy / distance) * force
            }
          }

          particle.vx = (particle.vx + (particle.homeX - particle.x) * SPRING) * DAMPING
          particle.vy = (particle.vy + (particle.homeY - particle.y) * SPRING) * DAMPING
          particle.x += particle.vx
          particle.y += particle.vy
        }
      }

      const settled = isSettled()
      if (settled) settleParticles()

      renderOnce()

      if (visible && pageVisible && !destroyed && !settled) {
        frame = requestAnimationFrame(renderFrame)
      } else {
        frame = null
      }
    }

    const startLoop = () => {
      if (frame !== null || destroyed || !visible || !pageVisible || reducedMotion) return
      if (isSettled()) {
        // The intro can finish while the slot is off-screen or hidden; draw the
        // final frame when it comes back instead of leaving a stale intro frame.
        renderOnce()
        return
      }
      frame = requestAnimationFrame(renderFrame)
    }

    const sync = () => {
      if (visible && pageVisible) startLoop()
      else stopLoop()
    }

    const startIntro = () => {
      // One-shot: this flag lives for the whole effect, so scrolling the hero
      // out and back in (or resizing) cannot replay the assembly.
      if (introStarted || particles.length === 0 || reducedMotion) return
      introStarted = true
      progress = 0
      physics = false
      introRunning = true
      // Time-based, so a paused loop (hidden tab / off-screen slot) resumes on
      // the correct frame, or the final one if the intro already elapsed.
      introStartedAt = performance.now()
      startLoop()
    }

    const updatePointer = (event: PointerEvent) => {
      const bounds = slot.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      pointer.active = true
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!physics || reducedMotion || event.pointerType === 'touch') return
      updatePointer(event)
      startLoop()
    }

    const onPointerLeave = () => {
      pointer.active = false
      startLoop()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!physics || reducedMotion) return
      updatePointer(event)

      for (const particle of particles) {
        const dx = particle.x - pointer.x
        const dy = particle.y - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < 0.0001) continue

        const influence = distance < BURST_RADIUS ? 1 - distance / BURST_RADIUS : 0.15
        particle.vx += (dx / distance) * CLICK_BURST * influence
        particle.vy += (dy / distance) * CLICK_BURST * influence
      }
      startLoop()
    }

    const onVisibilityChange = () => {
      pageVisible = !document.hidden
      sync()
    }

    const start = async () => {
      try {
        sourceImage = await loadImage(src)
        if (cancelled) return

        const sample = extractSourceDots(sourceImage, invert, debugMode)
        sourceDots = sample.dots
        classificationCanvas = sample.classificationCanvas
        resize()

        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(slot)

        if (debugMode) {
          progress = 1
          physics = false
          renderOnce()
          return
        }

        screenObserver = new IntersectionObserver(
          ([entry]) => {
            visible = entry?.isIntersecting ?? false
            if (visible && !reducedMotion) startIntro()
            sync()
          },
          { rootMargin: '80px' },
        )
        screenObserver.observe(slot)

        document.addEventListener('visibilitychange', onVisibilityChange)

        if (reducedMotion) {
          progress = 1
          physics = false
          renderOnce()
        } else {
          slot.addEventListener('pointermove', onPointerMove, { passive: true })
          slot.addEventListener('pointerleave', onPointerLeave, { passive: true })
          slot.addEventListener('pointerdown', onPointerDown, { passive: true })
          slot.addEventListener('pointercancel', onPointerLeave, { passive: true })
        }
      } catch {
        // Keep the hero stable if the source cannot be decoded.
      }
    }

    repaintRef.current = renderOnce
    void start()

    return () => {
      cancelled = true
      destroyed = true
      repaintRef.current = undefined
      stopLoop()
      resizeObserver?.disconnect()
      screenObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      slot.removeEventListener('pointermove', onPointerMove)
      slot.removeEventListener('pointerleave', onPointerLeave)
      slot.removeEventListener('pointerdown', onPointerDown)
      slot.removeEventListener('pointercancel', onPointerLeave)
      particles = []
      sourceDots = []
    }
  }, [src, repelRadius, invert, debug, reducedMotion])

  useEffect(() => {
    colorRef.current = color
    repaintRef.current?.()
  }, [color])

  return <canvas ref={canvasRef} className="linux-particles-canvas" aria-hidden="true" />
}
