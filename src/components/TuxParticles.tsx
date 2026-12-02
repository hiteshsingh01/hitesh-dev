import { useEffect, useRef, useState } from 'react'
import { animate, spring } from 'motion'

export interface TuxParticlesProps {
  src: string
  particleCount?: number
  repelRadius?: number
  color?: string
}

interface Particle {
  x: number
  y: number
  homeX: number
  homeY: number
  vx: number
  vy: number
  startX: number
  startY: number
  delay: number
  opacity: number
  size: number
  phase: number
}

interface PointerState {
  x: number
  y: number
  active: boolean
}

const GRID_STEP = 4
const BRIGHTNESS_THRESHOLD = 24
const PARTICLE_MIN_SIZE = 1
const PARTICLE_MAX_SIZE = 1.6
const IDLE_AMPLITUDE = 0.5
const SPRING = 0.09
const DAMPING = 0.84
const REPEL_FORCE = 0.72
const BURST_RADIUS = 115
const BURST_FORCE = 4.5
const DPR_LIMIT = 1.75

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value))
}

function smoothstep(value: number) {
  return value * value * (3 - 2 * value)
}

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

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return reducedMotion
}

async function loadImage(src: string) {
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  await image.decode()
  return image
}

function sampleTuxTargets(
  image: HTMLImageElement,
  slotWidth: number,
  slotHeight: number,
  particleCount: number,
): Array<Pick<Particle, 'homeX' | 'homeY'>> {
  const sourceWidth = Math.max(1, image.naturalWidth)
  const sourceHeight = Math.max(1, image.naturalHeight)
  const source = document.createElement('canvas')
  source.width = sourceWidth
  source.height = sourceHeight

  const context = source.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Unable to read the Tux source')

  context.drawImage(image, 0, 0, sourceWidth, sourceHeight)
  const pixels = context.getImageData(0, 0, sourceWidth, sourceHeight).data
  const candidates: Array<[number, number]> = []

  for (let y = 0; y < sourceHeight; y += GRID_STEP) {
    for (let x = 0; x < sourceWidth; x += GRID_STEP) {
      const offset = (y * sourceWidth + x) * 4
      const alpha = pixels[offset + 3]
      if (alpha === 0) continue

      const brightness = (pixels[offset] + pixels[offset + 1] + pixels[offset + 2]) / 3
      if (brightness <= BRIGHTNESS_THRESHOLD) continue
      candidates.push([x, y])
    }
  }

  if (candidates.length === 0) throw new Error('The Tux source has no visible pixels')

  const scale = Math.min(
    (slotWidth * 0.88) / sourceWidth,
    (slotHeight * 0.88) / sourceHeight,
  )
  const drawWidth = sourceWidth * scale
  const drawHeight = sourceHeight * scale
  const originX = (slotWidth - drawWidth) / 2
  const originY = (slotHeight - drawHeight) / 2
  const random = seededRandom(0x747578 + particleCount)
  const targets: Array<Pick<Particle, 'homeX' | 'homeY'>> = []

  for (let index = 0; index < particleCount; index += 1) {
    const candidate = candidates[Math.floor(random() * candidates.length)]
    targets.push({
      homeX: originX + (candidate[0] + random()) * scale,
      homeY: originY + (candidate[1] + random()) * scale,
    })
  }

  return targets
}

export function TuxParticles({
  src,
  particleCount = 3200,
  repelRadius = 100,
  color = '#d4d4d4',
}: TuxParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    const slot = canvas.parentElement ?? canvas
    const pointer: PointerState = { x: -1e6, y: -1e6, active: false }
    const requestedCount = clamp(Math.round(particleCount), 1, 10000)
    const springOptions = {
      type: 'spring' as const,
      stiffness: 60,
      damping: 14,
    }

    let particles: Particle[] = []
    let image: HTMLImageElement | undefined
    let width = 1
    let height = 1
    let dpr = 1
    let time = 0
    let lastTimestamp = 0
    let frame: number | null = null
    let introAnimation: { stop: () => void } | undefined
    let resizeObserver: ResizeObserver | undefined
    let screenObserver: IntersectionObserver | undefined
    let ready = false
    let visible = false
    let pageVisible = !document.hidden
    let introStarted = false
    let assembly = reducedMotion ? 1 : 0
    let destroyed = false
    let cancelled = false

    void spring

    const stopLoop = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    const renderOnce = () => {
      if (!ready || destroyed) return
      context.clearRect(0, 0, width, height)
      context.fillStyle = color

      for (const particle of particles) {
        context.globalAlpha = particle.opacity
        context.beginPath()
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        context.fill()
      }

      context.globalAlpha = 1
    }

    const rebuildTargets = () => {
      if (!image || width <= 0 || height <= 0) return

      const count = width < 768 ? Math.min(requestedCount, 1500) : requestedCount
      const targets = sampleTuxTargets(image, width, height, count)
      const previous = particles
      const nextParticles: Particle[] = []
      const random = seededRandom(0x545558 + count)

      for (let index = 0; index < targets.length; index += 1) {
        const target = targets[index]
        const old = previous[index]
        const distanceFromCenter = Math.hypot(
          target.homeX - width / 2,
          target.homeY - height / 2,
        )
        const maxDistance = Math.hypot(width / 2, height / 2) || 1
        const startX = -width * 0.15 + random() * width * 1.3
        const startY = -height * 0.15 + random() * height * 1.3

        nextParticles.push({
          x: old?.x ?? startX,
          y: old?.y ?? startY,
          homeX: target.homeX,
          homeY: target.homeY,
          vx: old?.vx ?? 0,
          vy: old?.vy ?? 0,
          startX: old?.startX ?? startX,
          startY: old?.startY ?? startY,
          delay: clamp(distanceFromCenter / maxDistance, 0, 1) * 0.32,
          opacity: 0.62 + random() * 0.32,
          size: PARTICLE_MIN_SIZE + random() * (PARTICLE_MAX_SIZE - PARTICLE_MIN_SIZE),
          phase: random() * Math.PI * 2,
        })
      }

      particles = nextParticles
      ready = true

      // Keep resize changes stable and avoid accumulating stale velocity.
      if (introStarted || reducedMotion) {
        for (const particle of particles) {
          particle.x = particle.homeX
          particle.y = particle.homeY
          particle.vx = 0
          particle.vy = 0
        }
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

      if (image) {
        rebuildTargets()
        renderOnce()
      }
    }

    const startLoop = () => {
      if (frame !== null || destroyed || !ready || !visible || !pageVisible || reducedMotion) return
      lastTimestamp = performance.now()
      frame = requestAnimationFrame(renderFrame)
    }

    const startIntro = () => {
      if (introStarted || !ready) return
      introStarted = true

      if (reducedMotion) {
        assembly = 1
        renderOnce()
        return
      }

      introAnimation?.stop()
      introAnimation = animate(0, 1, {
        ...springOptions,
        onUpdate: (value: number) => {
          assembly = value
        },
      })
    }

    const sync = () => {
      if (!ready) return

      if (visible && pageVisible) {
        if (reducedMotion) renderOnce()
        else {
          startIntro()
          startLoop()
        }
      } else {
        stopLoop()
      }
    }

    const renderFrame = (timestamp: number) => {
      if (destroyed) return

      const delta = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000 || 0.016))
      lastTimestamp = timestamp
      time += delta

      for (const particle of particles) {
        const particleAssembly = smoothstep(
          clamp((assembly - particle.delay) / (1 - particle.delay || 1), 0, 1),
        )
        const idleX = reducedMotion
          ? 0
          : Math.sin(time * 0.85 + particle.phase) * IDLE_AMPLITUDE
        const idleY = reducedMotion
          ? 0
          : Math.cos(time * 0.72 + particle.phase * 1.17) * IDLE_AMPLITUDE
        const restX = particle.homeX + idleX
        const restY = particle.homeY + idleY
        const targetX = particle.startX + (restX - particle.startX) * particleAssembly
        const targetY = particle.startY + (restY - particle.startY) * particleAssembly

        if (pointer.active && !reducedMotion) {
          const dx = particle.x - pointer.x
          const dy = particle.y - pointer.y
          const distanceSquared = dx * dx + dy * dy
          const radiusSquared = repelRadius * repelRadius

          if (distanceSquared > 0.0001 && distanceSquared < radiusSquared) {
            const distance = Math.sqrt(distanceSquared)
            const force = (1 - distance / repelRadius) * REPEL_FORCE
            particle.vx += (dx / distance) * force
            particle.vy += (dy / distance) * force
          }
        }

        particle.vx = (particle.vx + (targetX - particle.x) * SPRING) * DAMPING
        particle.vy = (particle.vy + (targetY - particle.y) * SPRING) * DAMPING
        particle.x += particle.vx
        particle.y += particle.vy
      }

      renderOnce()

      if (visible && pageVisible && !destroyed) {
        frame = requestAnimationFrame(renderFrame)
      } else {
        frame = null
      }
    }

    const updatePointer = (event: PointerEvent) => {
      const bounds = slot.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return

      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      pointer.active = true
    }

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) return
      updatePointer(event)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion) return
      updatePointer(event)

      for (const particle of particles) {
        const dx = particle.x - pointer.x
        const dy = particle.y - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < 0.0001 || distance >= BURST_RADIUS) continue

        const force = (1 - distance / BURST_RADIUS) * BURST_FORCE
        particle.vx += (dx / distance) * force
        particle.vy += (dy / distance) * force
      }
    }

    const onPointerEnd = () => {
      pointer.active = false
    }

    const onVisibilityChange = () => {
      pageVisible = !document.hidden
      sync()
    }

    const start = async () => {
      try {
        image = await loadImage(src)
        if (cancelled) return

        resize()
        rebuildTargets()
        ready = true
        renderOnce()

        resizeObserver = new ResizeObserver(() => resize())
        resizeObserver.observe(slot)

        screenObserver = new IntersectionObserver(
          ([entry]) => {
            visible = entry?.isIntersecting ?? false
            sync()
          },
          { rootMargin: '80px' },
        )
        screenObserver.observe(slot)

        if (!reducedMotion) {
          slot.addEventListener('pointermove', onPointerMove, { passive: true })
          slot.addEventListener('pointerdown', onPointerDown, { passive: true })
          slot.addEventListener('pointerup', onPointerEnd, { passive: true })
          slot.addEventListener('pointerleave', onPointerEnd, { passive: true })
          slot.addEventListener('pointercancel', onPointerEnd, { passive: true })
        }

        document.addEventListener('visibilitychange', onVisibilityChange)
        sync()
      } catch {
        // Keep the hero stable if the source image cannot be loaded.
      }
    }

    void start()

    return () => {
      cancelled = true
      destroyed = true
      stopLoop()
      introAnimation?.stop()
      resizeObserver?.disconnect()
      screenObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      slot.removeEventListener('pointermove', onPointerMove)
      slot.removeEventListener('pointerdown', onPointerDown)
      slot.removeEventListener('pointerup', onPointerEnd)
      slot.removeEventListener('pointerleave', onPointerEnd)
      slot.removeEventListener('pointercancel', onPointerEnd)
      particles = []
    }
  }, [src, particleCount, repelRadius, color, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      className="tux-particles-canvas"
      aria-hidden="true"
    />
  )
}
