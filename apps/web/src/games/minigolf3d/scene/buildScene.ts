// Vanilla Three.js scene for one Mini-Golf 3D hole. Draws only; the page owns the game loop and
// calls setBall / update / render. No React state, no external assets.
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DataTexture, DirectionalLight, DoubleSide, Group, Material, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  NearestFilter, PCFShadowMap, PerspectiveCamera, RepeatWrapping, RGBAFormat, Scene, SphereGeometry,
  SRGBColorSpace, UnsignedByteType, WebGLRenderer, MeshStandardMaterial, RingGeometry,
} from 'three'
import { terrainHeight, type HillHole } from '../../../utils/miniGolfHills'
import {
  BALL_VISUAL_RADIUS, CUP_VISUAL_RADIUS, WALL_HEIGHT, WALL_THICKNESS,
  buildTerrainGrid, wallPlacement, windmillRotationY, ballWorldPosition,
} from './geometry'
import { surfacePixels, TEX_SIZE, type SurfaceKind } from './textures'

export interface MiniGolfSceneOptions {
  /** Real shadow maps. When false a blob shadow under the ball is the only shadow. Default true. */
  shadows?: boolean
  /** Upper bound for devicePixelRatio. Default 2; low-end devices pass 1. */
  pixelRatioCap?: number
}

export interface MiniGolfScene {
  readonly scene: Scene
  readonly camera: PerspectiveCamera
  readonly renderer: WebGLRenderer
  readonly ball: Mesh
  /** Place the ball at 2D physics position (x, y). */
  setBall(x: number, y: number): void
  /** Advance visuals that follow the simulation clock (windmill blades), in simulation ms. */
  update(simTimeMs: number): void
  resize(width: number, height: number): void
  render(): void
  dispose(): void
}

const BLOB_Y = 0.12

export function createMiniGolfScene(
  container: HTMLElement,
  hole: HillHole,
  options: MiniGolfSceneOptions = {}
): MiniGolfScene {
  const useShadows = options.shadows !== false
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.pixelRatioCap ?? 2))
  renderer.shadowMap.enabled = useShadows
  renderer.shadowMap.type = PCFShadowMap
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  scene.background = new Color(hole.theme)
  const camera = new PerspectiveCamera(50, 1, 1, 3000)
  camera.position.set(hole.width / 2, Math.max(hole.width, hole.height) * 0.9, hole.height * 1.1)
  camera.lookAt(hole.width / 2, 0, hole.height / 2)

  const textures: DataTexture[] = []
  const materials: Material[] = []
  const geometries: BufferGeometry[] = []
  const track = <T extends Material>(m: T): T => { materials.push(m); return m }
  const geo = <T extends BufferGeometry>(g: T): T => { geometries.push(g); return g }
  const surface = (kind: SurfaceKind, repeat = true) => {
    const t = new DataTexture(surfacePixels(kind), TEX_SIZE, TEX_SIZE, RGBAFormat, UnsignedByteType)
    t.magFilter = NearestFilter
    t.minFilter = NearestFilter
    t.generateMipmaps = false
    t.colorSpace = SRGBColorSpace
    if (repeat) t.wrapS = t.wrapT = RepeatWrapping
    t.needsUpdate = true
    textures.push(t)
    return track(new MeshLambertMaterial({ map: t }))
  }
  const place = (m: Mesh, cast: boolean, receive: boolean): Mesh => {
    m.castShadow = cast && useShadows
    m.receiveShadow = receive && useShadows
    scene.add(m)
    return m
  }

  scene.add(new AmbientLight(0xffffff, 0.65))
  const sun = new DirectionalLight(0xffffff, 1.1)
  sun.position.set(hole.width * 0.2, 300, -hole.height * 0.2)
  sun.target.position.set(hole.width / 2, 0, hole.height / 2)
  sun.castShadow = useShadows
  const span = Math.max(hole.width, hole.height) * 0.75
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 800 })
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(sun, sun.target)

  // Terrain from the same height field the physics reads.
  const grid = buildTerrainGrid(hole)
  const terrainGeo = geo(new BufferGeometry())
  terrainGeo.setAttribute('position', new BufferAttribute(grid.positions, 3))
  terrainGeo.setAttribute('uv', new BufferAttribute(grid.uvs, 2))
  terrainGeo.setIndex(new BufferAttribute(grid.indices, 1))
  terrainGeo.computeVertexNormals()
  // Tint by height so hills and valleys read from above (lighting alone is too faint at 12-18 units).
  const pos = grid.positions
  let maxH = 0
  for (let i = 1; i < pos.length; i += 3) maxH = Math.max(maxH, Math.abs(pos[i]))
  if (maxH > 0) {
    const tint = new Float32Array(pos.length)
    for (let v = 0; v < pos.length / 3; v++) {
      const k = 1 + 0.5 * (pos[v * 3 + 1] / maxH)
      tint[v * 3] = tint[v * 3 + 1] = tint[v * 3 + 2] = k
    }
    terrainGeo.setAttribute('color', new BufferAttribute(tint, 3))
  }
  const grassMat = surface('grass') as MeshLambertMaterial
  grassMat.vertexColors = maxH > 0
  place(new Mesh(terrainGeo, grassMat), false, true)

  // Walls
  const wallMat = surface('brick')
  const wallGeo = geo(new BoxGeometry(1, WALL_HEIGHT, WALL_THICKNESS))
  for (const w of hole.walls) {
    const p = wallPlacement(hole, w)
    const m = place(new Mesh(wallGeo, wallMat), true, true)
    m.scale.x = Math.max(p.length, 0.001)
    m.position.set(p.x, p.y, p.z)
    m.rotation.y = p.rotY
  }

  // Obstacles
  const windmills: { group: Group; speed: number | undefined }[] = []
  const bumperMat = track(new MeshStandardMaterial({ color: 0xe53935, roughness: 0.4 }))
  const postMat = track(new MeshLambertMaterial({ color: 0xcfd8dc }))
  const bladeMat = track(new MeshLambertMaterial({ color: 0xffffff, side: DoubleSide }))
  const sandMat = surface('sand')
  const waterMat = surface('water')
  for (const o of hole.obstacles) {
    const gy = terrainHeight(hole, o.x, o.y)
    if (o.type === 'bumper' || o.type === 'circle') {
      const r = o.radius || 14
      const m = place(new Mesh(geo(new CylinderGeometry(r, r, 14, 24)), o.type === 'bumper' ? bumperMat : postMat), true, true)
      m.position.set(o.x, gy + 7, o.y)
    } else if (o.type === 'sand' || o.type === 'water' || o.type === 'rect') {
      const w = o.width || 40
      const h = o.height || 40
      const cx = o.x + w / 2
      const cz = o.y + h / 2
      const top = Math.max(terrainHeight(hole, o.x, o.y), terrainHeight(hole, o.x + w, o.y),
        terrainHeight(hole, o.x, o.y + h), terrainHeight(hole, o.x + w, o.y + h), terrainHeight(hole, cx, cz))
      const mat = o.type === 'sand' ? sandMat : o.type === 'water' ? waterMat : postMat
      const flat = o.type !== 'rect'
      const m = place(new Mesh(geo(new BoxGeometry(w, flat ? 0.3 : 12, h)), mat), !flat, true)
      m.position.set(cx, top + (flat ? 0.2 : 6), cz)
    } else if (o.type === 'windmill') {
      const r = o.radius || 50
      const g = new Group()
      g.position.set(o.x, gy + 10, o.y)
      scene.add(g)
      const post = place(new Mesh(geo(new CylinderGeometry(3, 4, 20, 12)), postMat), true, true)
      post.position.set(o.x, gy + 10, o.y)
      const bladeGeo = geo(new BoxGeometry(r, 2, 3))
      for (let i = 0; i < 4; i++) {
        const arm = new Group()
        arm.rotation.y = -(i * Math.PI) / 2
        const b = new Mesh(bladeGeo, bladeMat)
        b.position.x = r / 2
        b.castShadow = useShadows
        arm.add(b)
        g.add(arm)
      }
      windmills.push({ group: g, speed: o.speed })
    }
  }

  // Cup and flag
  const cupY = terrainHeight(hole, hole.cup.x, hole.cup.y)
  const cup = place(new Mesh(geo(new CircleGeometry(CUP_VISUAL_RADIUS, 32)), track(new MeshBasicMaterial({ color: 0x050505 }))), false, false)
  cup.rotation.x = -Math.PI / 2
  cup.position.set(hole.cup.x, cupY + 0.15, hole.cup.y)
  const rim = place(new Mesh(geo(new RingGeometry(CUP_VISUAL_RADIUS, CUP_VISUAL_RADIUS + 1.5, 32)), track(new MeshBasicMaterial({ color: 0xeeeeee }))), false, false)
  rim.rotation.x = -Math.PI / 2
  rim.position.set(hole.cup.x, cupY + 0.2, hole.cup.y)
  const pole = place(new Mesh(geo(new CylinderGeometry(0.8, 0.8, 50, 8)), postMat), true, false)
  pole.position.set(hole.cup.x, cupY + 25, hole.cup.y)
  const flagGeo = geo(new BufferGeometry())
  flagGeo.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 0, -14, 0, 22, -7, 0]), 3))
  flagGeo.computeVertexNormals()
  const flag = place(new Mesh(flagGeo, track(new MeshBasicMaterial({ color: 0xffd600, side: DoubleSide }))), false, false)
  flag.position.set(hole.cup.x, cupY + 50, hole.cup.y)

  // Ball and blob shadow (always drawn, it is the fallback when shadow maps are off)
  const ball = place(new Mesh(geo(new SphereGeometry(BALL_VISUAL_RADIUS, 24, 16)), track(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }))), true, false)
  const blob = place(new Mesh(geo(new CircleGeometry(BALL_VISUAL_RADIUS * 1.2, 20)), track(new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }))), false, false)
  blob.rotation.x = -Math.PI / 2
  const setBall = (x: number, y: number) => {
    const p = ballWorldPosition(hole, x, y)
    ball.position.set(p.x, p.y, p.z)
    blob.position.set(p.x, p.y - BALL_VISUAL_RADIUS + BLOB_Y, p.z)
  }
  setBall(hole.ball.x, hole.ball.y)

  let disposed = false
  return {
    scene, camera, renderer, ball,
    setBall,
    update(simTimeMs) {
      for (const w of windmills) w.group.rotation.y = windmillRotationY(simTimeMs, w.speed)
    },
    resize(width, height) {
      renderer.setSize(width, height)
      camera.aspect = width / Math.max(1, height)
      camera.updateProjectionMatrix()
    },
    render() { if (!disposed) renderer.render(scene, camera) },
    dispose() {
      if (disposed) return
      disposed = true
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      scene.clear()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}

