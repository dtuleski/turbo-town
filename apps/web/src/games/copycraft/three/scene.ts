import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Fog,
  GridHelper,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'
import type { Object3D } from 'three'
import { createBlockMaterials } from './textures'
import { dragAction, isTap, pinchRatio, tapAction } from '../core/gesture'
import type { PointerMode } from '../core/gesture'
import {
  ORBIT_DEFAULT,
  orbitDrag,
  orbitKeyStep,
  orbitPinch,
  orbitPosition,
  orbitWheel,
  orbitZoomStep,
} from '../core/orbit'
import type { OrbitState } from '../core/orbit'
import type { BuildStore } from '../core/buildStore'
import {
  copycraftBreakTarget,
  copycraftCellKey,
  copycraftPlaceTarget,
} from '../shared'
import type { CopyCraftBlockType, CopyCraftCell, CopyCraftHit, CopyCraftLevel } from '../shared'

export interface CopyCraftSceneOptions {
  level: CopyCraftLevel
  store: BuildStore
  reducedMotion?: boolean
  mode?: PointerMode
  selected?: CopyCraftBlockType
  ghostVisible?: boolean
  /** Called after a pick changed the build (place or break). */
  onBuildChange?: () => void
}
export interface CopyCraftScene {
  setMode(m: PointerMode): void
  setSelected(t: CopyCraftBlockType): void
  setGhostVisible(v: boolean): void
  orbitKey(k: 'left' | 'right' | 'up' | 'down'): void
  zoom(direction: 1 | -1): void
  resetView(): void
  dispose(): void
}

const SKY = '#7ec0ee'

export function createCopyCraftScene(
  container: HTMLElement,
  options: CopyCraftSceneOptions
): CopyCraftScene {
  const { level, store } = options
  let mode: PointerMode = options.mode ?? 'place'
  let selected: CopyCraftBlockType = options.selected ?? 'planks'
  let ghostVisible = options.ghostVisible ?? false
  let orbit: OrbitState = { ...ORBIT_DEFAULT }
  const target = { x: 0, y: level.cameraTargetY, z: 0 }
  let frame = 0
  let disposed = false

  const renderer = new WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const canvas = renderer.domElement
  canvas.style.touchAction = 'none'
  canvas.style.display = 'block'
  canvas.setAttribute('role', 'img')
  container.appendChild(canvas)

  const scene = new Scene()
  scene.background = new Color(SKY)
  scene.fog = new Fog(SKY, 25, 60)
  const camera = new PerspectiveCamera(45, 1, 0.1, 200)
  scene.add(new AmbientLight(0xffffff, 1.6))
  const sun = new DirectionalLight(0xffffff, 2.2)
  sun.position.set(8, 16, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 })
  scene.add(sun)

  // Ground: 11 x 11 grass slab with its top face at y = -0.5, plus grid overlay.
  const groundGeo = new BoxGeometry(11, 1, 11)
  const groundMat = new MeshLambertMaterial({ color: '#5fae45' })
  const ground = new Mesh(groundGeo, groundMat)
  ground.position.set(0, -1, 0)
  ground.receiveShadow = true
  ground.userData.ground = true
  scene.add(ground)
  const grid = new GridHelper(11, 11, 0x2f6b24, 0x2f6b24)
  grid.position.y = -0.49
  scene.add(grid)

  const blockGeo = new BoxGeometry(1, 1, 1)
  const mats = createBlockMaterials()
  const ghostMat = new MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.28, depthWrite: false })
  const ghostEdgeMat = new LineBasicMaterial({ color: '#38bdf8' })
  const edgesGeo = new EdgesGeometry(blockGeo)
  const blockMeshes = new Map<string, Mesh>()
  const ghostMeshes = new Map<string, Mesh>()
  const pickables: Object3D[] = [ground]

  const hoverMat = new LineBasicMaterial({ color: '#facc15' })
  const hoverBox = new LineSegments(new EdgesGeometry(new BoxGeometry(1.02, 1.02, 1.02)), hoverMat)
  hoverBox.visible = false
  scene.add(hoverBox)

  const requestRender = () => {
    if (frame || disposed) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (disposed) return
      const p = orbitPosition(orbit, target)
      camera.position.set(p.x, p.y, p.z)
      camera.lookAt(target.x, target.y, target.z)
      renderer.render(scene, camera)
    })
  }

  const addBlock = (cell: CopyCraftCell, type: CopyCraftBlockType) => {
    const m = new Mesh(blockGeo, mats.materials[type])
    m.position.set(cell.x, cell.y, cell.z)
    m.castShadow = type !== 'glass'
    m.receiveShadow = true
    m.userData.cell = { ...cell }
    scene.add(m)
    pickables.push(m)
    blockMeshes.set(copycraftCellKey(cell), m)
  }
  const removeBlock = (cell: CopyCraftCell) => {
    const key = copycraftCellKey(cell)
    const m = blockMeshes.get(key)
    if (!m) return
    scene.remove(m)
    pickables.splice(pickables.indexOf(m), 1)
    blockMeshes.delete(key)
  }
  const syncGhosts = () => {
    ghostMeshes.forEach((g) => {
      const key = copycraftCellKey(g.userData.cell as CopyCraftCell)
      g.visible = ghostVisible && !blockMeshes.has(key)
    })
  }
  for (const b of level.blocks) {
    const g = new Mesh(blockGeo, ghostMat)
    g.position.set(b.x, b.y, b.z)
    g.add(new LineSegments(edgesGeo, ghostEdgeMat))
    g.userData.cell = { x: b.x, y: b.y, z: b.z }
    g.visible = false
    scene.add(g)
    ghostMeshes.set(copycraftCellKey(b), g)
  }
  store.entries().forEach((e) => addBlock(e.cell, e.type))
  syncGhosts()

  const unsubscribe = store.subscribe((c) => {
    if (c.kind === 'place') addBlock(c.cell, c.type)
    else if (c.kind === 'remove') removeBlock(c.cell)
    else [...blockMeshes.values()].forEach((m) => removeBlock(m.userData.cell as CopyCraftCell))
    syncGhosts()
    requestRender()
  })

  // --- picking ---
  const ray = new Raycaster()
  const ndc = new Vector2()
  const pick = (clientX: number, clientY: number): CopyCraftHit | null => {
    const r = canvas.getBoundingClientRect()
    if (!r.width || !r.height) return null
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(pickables, false)[0]
    if (!hit) return null
    if (hit.object.userData.ground) {
      if (hit.face && hit.face.normal.y < 0.5) return null
      return { kind: 'ground', x: Math.round(hit.point.x) + 0, z: Math.round(hit.point.z) + 0 }
    }
    const cell = hit.object.userData.cell as CopyCraftCell
    const n = hit.face?.normal
    if (!n) return null
    return {
      kind: 'block',
      cell: { ...cell },
      normal: { x: Math.round(n.x) + 0, y: Math.round(n.y) + 0, z: Math.round(n.z) + 0 },
    }
  }
  const occupied = () => new Set(blockMeshes.keys())
  const updateHover = (clientX: number, clientY: number) => {
    let cell: CopyCraftCell | null = null
    if (mode !== 'rotate') {
      const hit = pick(clientX, clientY)
      if (hit) {
        cell = mode === 'place' ? copycraftPlaceTarget(hit, occupied()) : copycraftBreakTarget(hit, occupied())
      }
    }
    hoverMat.color.set(mode === 'break' ? '#ef4444' : '#facc15')
    hoverBox.visible = !!cell
    if (cell) hoverBox.position.set(cell.x, cell.y, cell.z)
    requestRender()
  }

  // --- pointer, wheel, pinch ---
  const pointers = new Map<number, { x: number; y: number }>()
  let press: { id: number; sx: number; sy: number; lx: number; ly: number; button: number; shift: boolean; moved: boolean } | null = null
  let pinchDist = 0
  const dist = () => {
    const [a, b] = [...pointers.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture?.(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 2) { press = null; pinchDist = dist(); return }
    press = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, button: e.button, shift: e.shiftKey, moved: false }
  }
  const onMove = (e: PointerEvent) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 2) {
      const d = dist()
      orbit = orbitPinch(orbit, pinchRatio(pinchDist, d))
      pinchDist = d
      requestRender()
      return
    }
    if (press && press.id === e.pointerId) {
      if (!isTap(e.clientX - press.sx, e.clientY - press.sy)) press.moved = true
      if (press.moved && dragAction({ button: press.button, shiftKey: press.shift, mode }) === 'orbit') {
        orbit = orbitDrag(orbit, e.clientX - press.lx, e.clientY - press.ly)
        press.lx = e.clientX
        press.ly = e.clientY
        hoverBox.visible = false
        requestRender()
      }
      return
    }
    if (e.pointerType === 'mouse') updateHover(e.clientX, e.clientY)
  }
  const onUp = (e: PointerEvent) => {
    pointers.delete(e.pointerId)
    const p = press
    if (!p || p.id !== e.pointerId) return
    press = null
    if (p.moved) return
    const action = tapAction({ button: p.button, shiftKey: p.shift, mode })
    if (!action) return
    const hit = pick(e.clientX, e.clientY)
    if (!hit) return
    const changed = action === 'place' ? store.place(hit, selected) : store.remove(hit)
    if (changed) options.onBuildChange?.()
    updateHover(e.clientX, e.clientY)
  }
  const onCancel = (e: PointerEvent) => { pointers.delete(e.pointerId); press = null }
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    orbit = orbitWheel(orbit, e.deltaY)
    requestRender()
  }
  const onContext = (e: Event) => e.preventDefault()
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onCancel)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('contextmenu', onContext)

  const resize = () => {
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    renderer.setSize(w, h, false)
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    requestRender()
  }
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  observer?.observe(container)
  resize()

  return {
    setMode(m) { mode = m; hoverBox.visible = false; requestRender() },
    setSelected(t) { selected = t },
    setGhostVisible(v) { ghostVisible = v; syncGhosts(); requestRender() },
    orbitKey(k) { orbit = orbitKeyStep(orbit, k); requestRender() },
    zoom(direction) { orbit = orbitZoomStep(orbit, direction); requestRender() },
    resetView() { orbit = { ...ORBIT_DEFAULT }; requestRender() },
    dispose() {
      if (disposed) return
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      unsubscribe()
      observer?.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onCancel)
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('contextmenu', onContext)
      groundGeo.dispose(); groundMat.dispose(); grid.geometry.dispose()
      ;(grid.material as { dispose(): void }).dispose()
      blockGeo.dispose(); edgesGeo.dispose(); hoverBox.geometry.dispose()
      hoverMat.dispose(); ghostMat.dispose(); ghostEdgeMat.dispose()
      mats.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
