import {
  ACESFilmicToneMapping,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  Timer,
  WebGLRenderer,
} from 'three'
import type { Material } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

interface HeroLogoOptions {
  canvas: HTMLCanvasElement
  container: HTMLElement
  modelUrl: string
  onReady: () => void
  onError: (error: unknown) => void
}

interface PulsingNode {
  index: number
  materials: MeshStandardMaterial[]
}

const NODE_COUNT = 8
const STAGGER_SECONDS = 0.45
const PULSE_SECONDS = 0.85
const CYCLE_SECONDS = NODE_COUNT * STAGGER_SECONDS + 1.1
const BASE_EMISSIVE = 1.05
const PEAK_EMISSIVE = 3.4
const SPIN_SPEED = 0.15
const PARALLAX_LIMIT = 0.15
const FIT_WIDTH = 4.5
const MIN_VIEW_HEIGHT = 3.2
const BASE_TILT = -0.08
const ACCENT = 0x33c482

export function mountHeroLogo({
  canvas,
  container,
  modelUrl,
  onReady,
  onError,
}: HeroLogoOptions): () => void {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  camera.position.set(0, 0, 10)
  camera.lookAt(0, 0, 0)

  scene.add(new HemisphereLight(0xffffff, 0x09090b, 1.05))

  const keyLight = new DirectionalLight(0xffffff, 2.2)
  keyLight.position.set(4, 6, 8)
  scene.add(keyLight)

  const rimLight = new DirectionalLight(ACCENT, 1.8)
  rimLight.position.set(-6, -4, 4)
  scene.add(rimLight)

  const root = new Group()
  root.rotation.set(BASE_TILT, 0, 0)
  scene.add(root)

  const parallax = { x: 0, y: 0 }
  const targetParallax = { x: 0, y: 0 }
  let spin = 0
  let elapsed = 0
  let destroyed = false
  let ready = false
  let onScreen = true
  let pageVisible = !document.hidden
  let nodes: PulsingNode[] = []

  const resize = () => {
    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)
    const aspect = width / height
    const viewHeight = Math.max(MIN_VIEW_HEIGHT, FIT_WIDTH / aspect)
    const viewWidth = viewHeight * aspect

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(width, height, false)
    camera.left = -viewWidth / 2
    camera.right = viewWidth / 2
    camera.top = viewHeight / 2
    camera.bottom = -viewHeight / 2
    camera.updateProjectionMatrix()
  }

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  const timer = new Timer()
  timer.connect(document)
  let frame: number | null = null

  const renderFrame = (timestamp: number) => {
    timer.update(timestamp)
    const delta = Math.min(timer.getDelta(), 0.05)
    elapsed += delta
    spin += delta * SPIN_SPEED

    const ease = Math.min(1, delta * 6)
    parallax.x += (targetParallax.x - parallax.x) * ease
    parallax.y += (targetParallax.y - parallax.y) * ease
    root.rotation.set(BASE_TILT + parallax.x, spin + parallax.y, 0)

    for (const node of nodes) {
      const rawPhase = elapsed - node.index * STAGGER_SECONDS
      const phase =
        ((rawPhase % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS
      const pulse =
        phase < PULSE_SECONDS
          ? Math.sin((phase / PULSE_SECONDS) * Math.PI)
          : 0
      const intensity =
        BASE_EMISSIVE + (PEAK_EMISSIVE - BASE_EMISSIVE) * pulse

      for (const material of node.materials) {
        material.emissiveIntensity = intensity
      }
    }

    renderer.render(scene, camera)
    frame = requestAnimationFrame(renderFrame)
  }

  const stop = () => {
    if (frame === null) return
    cancelAnimationFrame(frame)
    frame = null
  }

  const start = () => {
    if (frame !== null || destroyed || !ready || !onScreen || !pageVisible) {
      return
    }
    timer.reset()
    frame = requestAnimationFrame(renderFrame)
  }

  const sync = () => {
    if (ready && onScreen && pageVisible) start()
    else stop()
  }

  const screenObserver = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry?.isIntersecting ?? false
      sync()
    },
    { rootMargin: '80px' },
  )
  screenObserver.observe(container)

  const onVisibilityChange = () => {
    pageVisible = !document.hidden
    sync()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)

  const onPointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    targetParallax.y = x * 2 * PARALLAX_LIMIT
    targetParallax.x = y * 2 * PARALLAX_LIMIT
  }

  const onPointerLeave = () => {
    targetParallax.x = 0
    targetParallax.y = 0
  }

  container.addEventListener('pointermove', onPointerMove)
  container.addEventListener('pointerleave', onPointerLeave)

  const loader = new GLTFLoader()
  loader.load(
    modelUrl,
    (gltf) => {
      if (destroyed) return

      const model = gltf.scene

      model.traverse((object) => {
        if (!(object instanceof Mesh)) return
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material]

        for (const material of materials) {
          if (!(material instanceof MeshStandardMaterial)) continue
          material.emissive.set(ACCENT)
          material.emissiveIntensity = BASE_EMISSIVE
          material.metalness = 0.1
          material.roughness = 0.32
        }
      })

      const nodeMaterials = new Map<number, MeshStandardMaterial[]>()

      for (let index = 0; index < NODE_COUNT; index += 1) {
        const node = model.getObjectByName(`node_${index}`)
        if (!node) continue

        const materials: MeshStandardMaterial[] = []

        node.traverse((child) => {
          if (!(child instanceof Mesh)) return

          const isArray = Array.isArray(child.material)
          const source: Material[] = isArray
            ? child.material
            : [child.material]
          const clones = source
            .filter(
              (material): material is MeshStandardMaterial =>
                material instanceof MeshStandardMaterial,
            )
            .map((material) => {
              const clone = material.clone()
              clone.emissive.set(ACCENT)
              clone.emissiveIntensity = BASE_EMISSIVE
              clone.metalness = 0.1
              clone.roughness = 0.32
              materials.push(clone)
              return clone
            })

          if (clones.length === 0) return
          child.material = isArray ? clones : clones[0]
        })

        if (materials.length > 0) nodeMaterials.set(index, materials)
      }

      nodes = [...nodeMaterials.entries()].map(([index, materials]) => ({
        index,
        materials,
      }))

      root.add(model)
      ready = true
      onReady()
      sync()
    },
    undefined,
    (error) => {
      if (destroyed || ready) return
      onError(error)
    },
  )

  return () => {
    destroyed = true
    stop()
    timer.disconnect()
    timer.dispose()
    resizeObserver.disconnect()
    screenObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    container.removeEventListener('pointermove', onPointerMove)
    container.removeEventListener('pointerleave', onPointerLeave)

    root.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material]
      for (const material of materials) material.dispose()
    })

    nodes = []
    renderer.dispose()
  }
}
