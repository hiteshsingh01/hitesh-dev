// Mirrors the lemniscate and half-step node spacing used by make_infinity.py so
// the inline SVG fallback lines up with the exported GLB.
const WIDTH = 4
const HEIGHT_SCALE = 1.4
const NODE_COUNT = 8
const PATH_SAMPLES = 192
const ARC_SAMPLES = 512
const VIEW_WIDTH = 240
const VIEW_HEIGHT = 120
const SCALE = 50

interface Point {
  x: number
  z: number
}

interface Sample extends Point {
  distance: number
}

function lemniscate(angle: number): Point {
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const denominator = 1 + sin * sin
  const radius = WIDTH / 2

  return {
    x: (radius * cos) / denominator,
    z: (HEIGHT_SCALE * radius * sin * cos) / denominator,
  }
}

function toSvg(point: Point) {
  return {
    x: VIEW_WIDTH / 2 + point.x * SCALE,
    y: VIEW_HEIGHT / 2 - point.z * SCALE,
  }
}

function buildMark() {
  const samples: Sample[] = []
  let distance = 0
  let previous = lemniscate(0)

  for (let index = 0; index < ARC_SAMPLES; index += 1) {
    const point = lemniscate((2 * Math.PI * index) / ARC_SAMPLES)
    if (index > 0) {
      distance += Math.hypot(point.x - previous.x, point.z - previous.z)
    }
    samples.push({ ...point, distance })
    previous = point
  }

  const total =
    distance + Math.hypot(samples[0].x - previous.x, samples[0].z - previous.z)

  const pointAtDistance = (target: number): Point => {
    let low = 0
    let high = samples.length - 1

    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if (samples[middle].distance <= target) low = middle
      else high = middle - 1
    }

    const start = samples[low]
    const end = samples[(low + 1) % samples.length]
    const endDistance =
      low + 1 < samples.length ? samples[low + 1].distance : total
    const span = endDistance - start.distance

    if (span <= 1e-9) return start

    const progress = (target - start.distance) / span
    return {
      x: start.x + (end.x - start.x) * progress,
      z: start.z + (end.z - start.z) * progress,
    }
  }

  const pathPoints = Array.from({ length: PATH_SAMPLES }, (_, index) =>
    toSvg(lemniscate((2 * Math.PI * index) / PATH_SAMPLES)),
  )

  const path = `${pathPoints
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(' ')} Z`

  const nodes = Array.from({ length: NODE_COUNT }, (_, index) =>
    toSvg(pointAtDistance((total * (index + 0.5)) / NODE_COUNT)),
  )

  return { path, nodes, viewBox: `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}` }
}

export const infinityMark = buildMark()
