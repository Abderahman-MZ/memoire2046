'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import * as THREE from 'three'
import { exhibitsOfHall, halls, hallOf, type Exhibit } from '@/data/museum'
import { makeArt } from '@/data/art'
import { useLocale, type Locale } from '@/lib/i18n'
import { Icon } from './Icon'
import { Media } from './Media'

/* ────────────────────────── Layout constants */
const ROOM = 14
const HALF = 7
const DOOR = 4
const WALL_H = 6
const EYE = 1.7
const ROOMS = halls.length
const zEdge = (k: number) => HALF - ROOM * k
const roomCenter = (i: number) => -ROOM * i
const roomAt = (z: number) => Math.max(0, Math.min(ROOMS - 1, Math.floor((HALF - z) / ROOM)))

// 6 works per room: three on the left wall, three on the right wall
const PER_HALL = 6
const SLOTS = [
  { side: -1, dz: 4 },
  { side: 1, dz: 4 },
  { side: -1, dz: 0 },
  { side: 1, dz: 0 },
  { side: -1, dz: -4 },
  { side: 1, dz: -4 },
] as const

const ORDERED: Exhibit[] = halls.flatMap((h) => exhibitsOfHall(h.slug).slice(0, PER_HALL))
const N = ORDERED.length
const pad = (n: number) => String(n).padStart(2, '0')

/* ────────────────────────── Canvas helpers */
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

function fonts(loc: Locale) {
  const v = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
  const sans = (loc === 'ar' ? [v('--font-cairo'), v('--font-inter')] : [v('--font-inter'), v('--font-cairo')])
    .filter(Boolean)
    .concat('sans-serif')
    .join(', ')
  const mono = [v('--font-jb'), 'monospace'].filter(Boolean).join(', ')
  return { sans, mono }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur)
      cur = w
    } else cur = t
  }
  if (cur) lines.push(cur)
  return lines.slice(0, maxLines)
}

function drawArt(ctx: CanvasRenderingContext2D, w: number, h: number, slug: string, accent: string) {
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#0b0f15')
  g.addColorStop(1, '#151c27')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  for (const s of makeArt(slug).shapes) {
    const x = (s.x / 160) * w
    const y = (s.y / 100) * h
    const r = (s.r / 160) * w
    ctx.globalAlpha = s.o
    if (s.k === 0) {
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
      rg.addColorStop(0, rgba(accent, 0.85))
      rg.addColorStop(1, rgba(accent, 0))
      ctx.fillStyle = rg
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    } else if (s.k === 1) {
      ctx.strokeStyle = accent
      ctx.lineWidth = w / 300
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.strokeStyle = accent
      ctx.lineWidth = w / 420
      ctx.beginPath()
      ctx.moveTo(x - r, y)
      ctx.lineTo(x + r, y + r * 0.4)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

function cover(tex: THREE.Texture, aspect: number) {
  const img = tex.image as HTMLImageElement
  const ia = img.width / img.height
  if (ia > aspect) {
    tex.repeat.set(aspect / ia, 1)
    tex.offset.set((1 - aspect / ia) / 2, 0)
  } else {
    tex.repeat.set(1, ia / aspect)
    tex.offset.set(0, (1 - ia / aspect) / 2)
  }
}

function paintPlaque(c: HTMLCanvasElement, ex: Exhibit, loc: Locale, accent: string, title: string) {
  const ctx = c.getContext('2d')!
  const { sans, mono } = fonts(loc)
  const w = c.width
  const h = c.height
  const rtl = loc === 'ar'
  ctx.fillStyle = '#0e1218'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = accent
  ctx.fillRect(rtl ? w - 14 : 0, 0, 14, h)
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? w - 56 : 56
  ctx.fillStyle = accent
  ctx.font = `500 34px ${mono}`
  ctx.fillText(String(ex.year), x, 64)
  ctx.fillStyle = '#f1eee7'
  ctx.font = `600 46px ${sans}`
  wrapText(ctx, title, w - 112, 2).forEach((l, i) => ctx.fillText(l, x, 128 + i * 56))
}

function paintBoard(
  c: HTMLCanvasElement,
  loc: Locale,
  accent: string,
  label: string,
  name: string,
  tagline: string,
) {
  const ctx = c.getContext('2d')!
  const { sans, mono } = fonts(loc)
  const w = c.width
  const h = c.height
  const rtl = loc === 'ar'
  ctx.fillStyle = '#0e1218'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = accent
  ctx.fillRect(0, h - 10, w, 10)
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? w - 64 : 64
  ctx.fillStyle = accent
  ctx.font = `500 36px ${mono}`
  ctx.fillText(label, x, 84)
  ctx.fillStyle = '#f5f2ea'
  ctx.font = `600 82px ${sans}`
  const lines = wrapText(ctx, name, w - 128, 2)
  lines.forEach((l, i) => ctx.fillText(l, x, 176 + i * 92))
  ctx.fillStyle = '#a1a7b0'
  ctx.font = `400 32px ${sans}`
  const ty = lines.length > 1 ? 376 : 300
  wrapText(ctx, tagline, w - 128, lines.length > 1 ? 1 : 2).forEach((l, i) => ctx.fillText(l, x, ty + i * 40))
}

/* ────────────────────────── Collision */
function blocked(x: number, z: number) {
  if (Math.abs(x) > 6.3) return true
  if (z > 6.4 || z < zEdge(ROOMS) + 0.6) return true
  for (let k = 1; k < ROOMS; k++) {
    if (Math.abs(z - zEdge(k)) < 0.55 && Math.abs(x) > DOOR / 2 - 0.3) return true
  }
  return false
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

interface Api {
  focus: (i: number) => void
  goRoom: (i: number) => void
  hold: (code: string, down: boolean) => void
  refresh: () => void
}

export default function Museum3D() {
  const { locale, t, tr } = useLocale()
  const rootRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const localeRef = useRef(locale)
  localeRef.current = locale

  const [ready, setReady] = useState(false)
  const [current, setCurrent] = useState(-1)
  const [cardOpen, setCardOpen] = useState(false)
  const [room, setRoom] = useState(0)
  const [hover, setHover] = useState<string | null>(null)
  const [help, setHelp] = useState(true)
  const [panel, setPanel] = useState(false)
  const [auto, setAuto] = useState(false)

  const selected = current >= 0 && cardOpen ? ORDERED[current] : null

  /* ───── Scene */
  useEffect(() => {
    const mount = mountRef.current!
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#07090d')
    scene.fog = new THREE.Fog('#07090d', 14, 48)

    const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 120)
    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, 5.5)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    mount.appendChild(renderer.domElement)

    const resize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)

    scene.add(new THREE.AmbientLight('#ffffff', 1.05))
    scene.add(new THREE.HemisphereLight('#fff3dd', '#1a2230', 0.55))

    const totalLen = ROOM * ROOMS
    const midZ = (zEdge(0) + zEdge(ROOMS)) / 2
    const wallMat = new THREE.MeshStandardMaterial({ color: '#1b212b', roughness: 0.92 })
    const ceilMat = new THREE.MeshStandardMaterial({ color: '#0d1015', roughness: 1 })

    const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      m.position.set(x, y, z)
      scene.add(m)
      return m
    }

    // Floor (tiled)
    const fc = document.createElement('canvas')
    fc.width = fc.height = 256
    const fx = fc.getContext('2d')!
    fx.fillStyle = '#141922'
    fx.fillRect(0, 0, 256, 256)
    fx.strokeStyle = 'rgba(255,255,255,.07)'
    fx.lineWidth = 2
    fx.strokeRect(0, 0, 256, 256)
    const floorTex = new THREE.CanvasTexture(fc)
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping
    floorTex.repeat.set(HALF * 2 / 2, totalLen / 2)
    floorTex.colorSpace = THREE.SRGBColorSpace
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF * 2, totalLen),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0.25 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0, midZ)
    scene.add(floor)

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, totalLen), ceilMat)
    ceil.rotation.x = Math.PI / 2
    ceil.position.set(0, WALL_H, midZ)
    scene.add(ceil)

    // Side walls + end walls
    box(0.5, WALL_H, totalLen, wallMat, -HALF - 0.25, WALL_H / 2, midZ)
    box(0.5, WALL_H, totalLen, wallMat, HALF + 0.25, WALL_H / 2, midZ)
    box(HALF * 2 + 1, WALL_H, 0.5, wallMat, 0, WALL_H / 2, zEdge(0) + 0.25)
    box(HALF * 2 + 1, WALL_H, 0.5, wallMat, 0, WALL_H / 2, zEdge(ROOMS) - 0.25)

    // Partitions with doorways
    const sideW = (HALF * 2 - DOOR) / 2
    const doorH = 3.6
    for (let k = 1; k < ROOMS; k++) {
      const z = zEdge(k)
      const acc = new THREE.Color(halls[k].accent)
      box(sideW, WALL_H, 0.5, wallMat, -(DOOR / 2 + sideW / 2), WALL_H / 2, z)
      box(sideW, WALL_H, 0.5, wallMat, DOOR / 2 + sideW / 2, WALL_H / 2, z)
      box(DOOR, WALL_H - doorH, 0.5, wallMat, 0, doorH + (WALL_H - doorH) / 2, z)
      const frameMat = new THREE.MeshBasicMaterial({ color: acc })
      box(0.1, doorH, 0.6, frameMat, -DOOR / 2, doorH / 2, z)
      box(0.1, doorH, 0.6, frameMat, DOOR / 2, doorH / 2, z)
      box(DOOR + 0.1, 0.1, 0.6, frameMat, 0, doorH, z)
    }

    // Rooms: carpet strip, ceiling lights, point light, floating shape
    const geos: THREE.BufferGeometry[] = [
      new THREE.IcosahedronGeometry(0.9, 1),
      new THREE.OctahedronGeometry(1),
      new THREE.TorusGeometry(0.8, 0.25, 12, 36),
      new THREE.DodecahedronGeometry(0.9),
      new THREE.TetrahedronGeometry(1.1),
      new THREE.TorusKnotGeometry(0.6, 0.16, 64, 10),
      new THREE.IcosahedronGeometry(0.9, 0),
      new THREE.OctahedronGeometry(0.9, 1),
    ]
    const decos: THREE.Mesh[] = []
    halls.forEach((h, i) => {
      const zc = roomCenter(i)
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, ROOM - 1.6),
        new THREE.MeshBasicMaterial({ color: h.accent, transparent: true, opacity: 0.32 }),
      )
      strip.rotation.x = -Math.PI / 2
      strip.position.set(0, 0.012, zc)
      scene.add(strip)
      for (const dz of [-3.2, 3.2]) {
        const lamp = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.45), new THREE.MeshBasicMaterial({ color: '#fff2d9' }))
        lamp.rotation.x = Math.PI / 2
        lamp.position.set(0, WALL_H - 0.02, zc + dz)
        scene.add(lamp)
      }
      const pl = new THREE.PointLight('#fff1d6', 30, 18, 1.6)
      pl.position.set(0, 5, zc)
      scene.add(pl)
      const deco = new THREE.Mesh(
        geos[i % geos.length],
        new THREE.MeshBasicMaterial({ color: h.accent, wireframe: true, transparent: true, opacity: 0.7 }),
      )
      deco.position.set(0, 4.5, zc)
      scene.add(deco)
      decos.push(deco)
    })

    // Artworks
    interface Station {
      view: THREE.Vector3
      look: THREE.Vector3
    }
    const stations: Station[] = []
    const clickable: THREE.Mesh[] = []
    const repaint: (() => void)[] = []
    const loader = new THREE.TextureLoader()
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    let idx = 0

    halls.forEach((h, ri) => {
      exhibitsOfHall(h.slug)
        .slice(0, PER_HALL)
        .forEach((ex, k) => {
          const slot = SLOTS[k]
          const zc = roomCenter(ri) + slot.dz
          const side = slot.side
          const rotY = -side * (Math.PI / 2)
          const px = side * (HALF - 0.1)

          const c = document.createElement('canvas')
          c.width = 768
          c.height = 512
          drawArt(c.getContext('2d')!, 768, 512, ex.slug, h.accent)
          const tex = new THREE.CanvasTexture(c)
          tex.colorSpace = THREE.SRGBColorSpace
          const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
          const art = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), mat)
          art.position.set(px, 2.7, zc)
          art.rotation.y = rotY
          art.userData.index = idx
          scene.add(art)
          clickable.push(art)

          if (ex.image) {
            loader.load(ex.image, (tx) => {
              tx.colorSpace = THREE.SRGBColorSpace
              tx.anisotropy = aniso
              cover(tx, 1.5)
              mat.map = tx
              mat.needsUpdate = true
              tex.dispose()
            })
          }

          const frame = new THREE.Mesh(
            new THREE.BoxGeometry(3.8, 2.6, 0.08),
            new THREE.MeshStandardMaterial({ color: h.accent, metalness: 0.5, roughness: 0.4 }),
          )
          frame.position.set(side * (HALF - 0.04), 2.7, zc)
          frame.rotation.y = rotY
          scene.add(frame)

          const pc = document.createElement('canvas')
          pc.width = 1024
          pc.height = 256
          const ptex = new THREE.CanvasTexture(pc)
          ptex.colorSpace = THREE.SRGBColorSpace
          const plaque = new THREE.Mesh(
            new THREE.PlaneGeometry(3.6, 0.9),
            new THREE.MeshBasicMaterial({ map: ptex, toneMapped: false }),
          )
          plaque.position.set(px, 1.0, zc)
          plaque.rotation.y = rotY
          scene.add(plaque)
          repaint.push(() => {
            paintPlaque(pc, ex, localeRef.current, h.accent, ex.title[localeRef.current])
            ptex.needsUpdate = true
          })

          stations.push({
            view: new THREE.Vector3(side * (HALF - 4.8), EYE, zc),
            look: new THREE.Vector3(side * HALF, 2.5, zc),
          })
          idx++
        })
    })

    // Room title boards above each doorway + closing board
    for (let k = 1; k <= ROOMS; k++) {
      const closing = k === ROOMS
      const hall = closing ? null : halls[k]
      const bc = document.createElement('canvas')
      bc.width = 1024
      bc.height = closing ? 512 : 420
      const btex = new THREE.CanvasTexture(bc)
      btex.colorSpace = THREE.SRGBColorSpace
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(closing ? 8 : 3.6, closing ? 4 : 1.48),
        new THREE.MeshBasicMaterial({ map: btex, toneMapped: false }),
      )
      board.position.set(0, closing ? 3 : 4.8, zEdge(k) + (closing ? 0.02 : 0.27))
      scene.add(board)
      repaint.push(() => {
        const loc = localeRef.current
        if (closing) {
          paintBoard(bc, loc, '#f0b35a', '2046', t.tour3d.end, t.hero.quote.join(' '))
        } else if (hall) {
          paintBoard(bc, loc, hall.accent, `${t.tour3d.room.toUpperCase()} ${hall.num}`, hall.name[loc], hall.tagline[loc])
        }
        btex.needsUpdate = true
      })
    }

    // Dust
    const dustGeo = new THREE.BufferGeometry()
    const dp = new Float32Array(450 * 3)
    for (let i = 0; i < 450; i++) {
      dp[i * 3] = (Math.random() - 0.5) * 12
      dp[i * 3 + 1] = 0.4 + Math.random() * 5
      dp[i * 3 + 2] = midZ + (Math.random() - 0.5) * totalLen
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
    scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#f5d9a0', size: 0.045, transparent: true, opacity: 0.5 })))

    const refresh = () => repaint.forEach((f) => f())
    refresh()
    document.fonts?.ready.then(refresh).catch(() => {})

    /* ───── Controls */
    let yaw = 0
    let pitch = 0
    let path: THREE.Vector3[] = []
    let finalLook: THREE.Vector3 | null = null
    const keys = new Set<string>()
    const vel = new THREE.Vector3()
    const fwdVec = new THREE.Vector3()
    const rightVec = new THREE.Vector3()
    const tmp = new THREE.Vector3()

    const move = (dx: number, dz: number) => {
      const p = camera.position
      if (!blocked(p.x + dx, p.z)) p.x += dx
      if (!blocked(p.x, p.z + dz)) p.z += dz
    }

    const lookAngles = (from: THREE.Vector3, to: THREE.Vector3) => {
      const d = tmp.subVectors(to, from)
      return { y: Math.atan2(-d.x, -d.z), p: Math.asin(Math.max(-1, Math.min(1, d.y / (d.length() || 1)))) }
    }

    const flyTo = (view: THREE.Vector3, look: THREE.Vector3) => {
      const r0 = roomAt(camera.position.z)
      const r1 = roomAt(view.z)
      const pts: THREE.Vector3[] = []
      if (r0 !== r1) {
        const dir = r1 > r0 ? 1 : -1
        for (let r = r0; r !== r1; r += dir) pts.push(new THREE.Vector3(0, EYE, zEdge(dir > 0 ? r + 1 : r)))
        pts.push(new THREE.Vector3(0, EYE, view.z))
      }
      pts.push(view.clone())
      path = pts
      finalLook = look.clone()
    }

    const focus = (i: number) => {
      const n = ((i % N) + N) % N
      setCurrent(n)
      setCardOpen(true)
      flyTo(stations[n].view, stations[n].look)
    }
    const goRoom = (i: number) => {
      setCardOpen(false)
      const z = roomCenter(i)
      flyTo(new THREE.Vector3(0, EYE, z + 4.5), new THREE.Vector3(0, EYE, z - 6))
    }

    const cancel = () => {
      if (path.length) path = []
    }

    const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
    const onKeyDown = (e: KeyboardEvent) => {
      if (MOVE_KEYS.includes(e.code)) {
        e.preventDefault()
        keys.add(e.code)
        cancel()
        setAuto(false)
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.add('Shift')
    }
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code)
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.delete('Shift')
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    const onBlur = () => keys.clear()
    window.addEventListener('blur', onBlur)

    const el = renderer.domElement
    el.style.touchAction = 'none'
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let down = false
    let sx = 0
    let sy = 0
    let moved = 0
    let t0 = 0
    let lastHover: number | null = null

    const pick = (e: PointerEvent, click: boolean) => {
      const r = el.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(clickable, false)[0]
      const i = hit ? (hit.object.userData.index as number) : null
      if (click) {
        if (i !== null) focus(i)
        return
      }
      if (i !== lastHover) {
        lastHover = i
        el.style.cursor = i !== null ? 'pointer' : 'grab'
        setHover(i !== null ? `${ORDERED[i].year} · ${ORDERED[i].title[localeRef.current]}` : null)
      }
    }

    const onDown = (e: PointerEvent) => {
      down = true
      sx = e.clientX
      sy = e.clientY
      moved = 0
      t0 = performance.now()
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const onMove = (e: PointerEvent) => {
      if (!down) {
        pick(e, false)
        return
      }
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      sx = e.clientX
      sy = e.clientY
      moved += Math.abs(dx) + Math.abs(dy)
      if (moved > 6) {
        cancel()
        setAuto(false)
        yaw += dx * 0.0042
        pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.0035))
      }
    }
    const onUp = (e: PointerEvent) => {
      const wasClick = down && moved < 6 && performance.now() - t0 < 500
      down = false
      el.style.cursor = 'grab'
      if (wasClick) pick(e, true)
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      cancel()
      setAuto(false)
      const d = Math.max(-120, Math.min(120, e.deltaY)) * -0.012
      move(-Math.sin(yaw) * d, -Math.cos(yaw) * d)
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })

    // Deep link: /3d?s=slug
    const s = new URLSearchParams(window.location.search).get('s')
    const start = s ? ORDERED.findIndex((x) => x.slug === s) : -1
    if (start >= 0) {
      camera.position.copy(stations[start].view)
      const a = lookAngles(camera.position, stations[start].look)
      yaw = a.y
      pitch = a.p
      setCurrent(start)
      setCardOpen(true)
      setRoom(roomAt(camera.position.z))
    }

    /* ───── Loop */
    const clock = new THREE.Clock()
    let raf = 0
    let lastRoom = roomAt(camera.position.z)

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05)

      if (path.length) {
        const wp = path[0]
        const d = tmp.subVectors(wp, camera.position)
        const len = d.length()
        const last = path.length === 1
        const speed = last ? Math.max(2.2, len * 3.2) : 11
        const step = Math.min(len, speed * dt)
        if (len > 0.001) camera.position.addScaledVector(d.normalize(), step)
        let ty = yaw
        let tp = pitch
        if (last && finalLook) {
          const a = lookAngles(camera.position, finalLook)
          ty = a.y
          tp = a.p
        } else if (len > 0.3) {
          ty = Math.atan2(-(wp.x - camera.position.x), -(wp.z - camera.position.z))
          tp = 0
        }
        const k = 1 - Math.exp(-dt * 5)
        yaw += wrapAngle(ty - yaw) * k
        pitch += (tp - pitch) * k
        if (len < 0.06) path.shift()
      } else {
        const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0)
        const str = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0)
        const turn = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)
        yaw += turn * 1.7 * dt
        fwdVec.set(-Math.sin(yaw), 0, -Math.cos(yaw))
        rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw))
        const target = new THREE.Vector3().addScaledVector(fwdVec, fwd).addScaledVector(rightVec, str)
        if (target.lengthSq() > 0) target.normalize().multiplyScalar(keys.has('Shift') ? 7.5 : 4.2)
        vel.lerp(target, 1 - Math.exp(-dt * 10))
        if (vel.lengthSq() > 0.0004) move(vel.x * dt, vel.z * dt)
      }

      camera.rotation.set(pitch, yaw, 0)
      decos.forEach((m, i) => {
        m.rotation.y += dt * (0.3 + i * 0.03)
        m.rotation.x += dt * 0.12
      })

      const r = roomAt(camera.position.z)
      if (r !== lastRoom) {
        lastRoom = r
        setRoom(r)
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    setReady(true)

    api.current = {
      focus,
      goRoom,
      hold: (code, isDown) => {
        if (isDown) {
          keys.add(code)
          cancel()
          setAuto(false)
        } else keys.delete(code)
      },
      refresh,
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose())
      })
      renderer.dispose()
      if (el.parentNode === mount) mount.removeChild(el)
      api.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Re-paint labels when the language changes
  useEffect(() => {
    api.current?.refresh()
  }, [locale, ready])

  // Esc closes overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanel(false)
        setCardOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const focus = useCallback((i: number) => api.current?.focus(i), [])

  // Automatic tour
  useEffect(() => {
    if (!auto) return
    const id = window.setTimeout(() => focus(current < 0 ? 0 : current + 1), 7000)
    return () => window.clearTimeout(id)
  }, [auto, current, focus])

  const step = (d: number) => {
    setAuto(false)
    focus(current < 0 ? (d > 0 ? 0 : N - 1) : current + d)
  }

  const toggleAuto = () => {
    if (!auto) focus(current < 0 ? 0 : current)
    setAuto((a) => !a)
  }

  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void rootRef.current?.requestFullscreen?.()
  }

  const holdProps = (code: string) => ({
    onPointerDown: (e: RPointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      api.current?.hold(code, true)
    },
    onPointerUp: () => api.current?.hold(code, false),
    onPointerCancel: () => api.current?.hold(code, false),
  })

  const hallNow = halls[room]

  return (
    <div ref={rootRef} className="m3d">
      <div ref={mountRef} className="m3d-canvas" />

      {!ready && (
        <div className="m3d-loading">
          <span className="spinner" />
          {t.tour3d.loading}
        </div>
      )}

      <div className="m3d-top">
        <div className="m3d-group">
          <Link href="/" className="pill">
            <Icon name="left" size={16} className="flip" />
            {t.tour3d.exit}
          </Link>
          <div className="pill" style={{ '--a': hallNow.accent } as CSSProperties}>
            <span className="dot" style={{ background: hallNow.accent }} />
            <span className="mono">
              {t.tour3d.room} {hallNow.num}
            </span>
            <b>{tr(hallNow.name)}</b>
          </div>
        </div>
        <div className="m3d-group">
          <button className="round" onClick={() => setHelp((h) => !h)} aria-label={t.tour3d.help} aria-pressed={help}>
            <Icon name="help" size={19} />
          </button>
          <button className="round" onClick={toggleFs} aria-label={t.tour3d.fullscreen}>
            <Icon name="fullscreen" size={19} />
          </button>
        </div>
      </div>

      {help && (
        <aside className="m3d-help">
          <div className="mh-head">
            <b>{t.tour3d.controls}</b>
            <button className="round sm" onClick={() => setHelp(false)} aria-label={t.nav.close}>
              <Icon name="close" size={15} />
            </button>
          </div>
          <ul>
            <li>{t.tour3d.c1}</li>
            <li>{t.tour3d.c2}</li>
            <li>{t.tour3d.c3}</li>
            <li>{t.tour3d.c4}</li>
            <li>{t.tour3d.c5}</li>
          </ul>
        </aside>
      )}

      {hover && <div className="m3d-hover">{hover}</div>}

      {panel && (
        <aside className="m3d-panel">
          <div className="mh-head">
            <b>{t.tour3d.rooms}</b>
            <button className="round sm" onClick={() => setPanel(false)} aria-label={t.nav.close}>
              <Icon name="close" size={15} />
            </button>
          </div>
          <div className="pn-scroll">
            {halls.map((h, ri) => (
              <div key={h.slug} className="pn-room">
                <button
                  className="pn-head"
                  style={{ '--a': h.accent } as CSSProperties}
                  onClick={() => {
                    setAuto(false)
                    api.current?.goRoom(ri)
                    setPanel(false)
                  }}
                >
                  <span className="mono">{h.num}</span>
                  {tr(h.name)}
                </button>
                {ORDERED.map(
                  (e, i) =>
                    e.hall === h.slug && (
                      <button
                        key={e.slug}
                        className={`pn-item${i === current ? ' on' : ''}`}
                        onClick={() => {
                          setAuto(false)
                          focus(i)
                          setPanel(false)
                        }}
                      >
                        <span className="mono">{pad(i + 1)}</span>
                        {tr(e.title)}
                      </button>
                    ),
                )}
              </div>
            ))}
          </div>
        </aside>
      )}

      {selected && (
        <aside className="m3d-card">
          <button className="round sm mc-close" onClick={() => setCardOpen(false)} aria-label={t.nav.close}>
            <Icon name="close" size={15} />
          </button>
          <div className="mc-media">
            <Media e={selected} />
          </div>
          <div className="mc-body">
            <span className="kicker mono">
              {selected.year} · {tr(hallOf(selected.hall).name)}
            </span>
            <h3>{tr(selected.title)}</h3>
            <p>{tr(selected.summary)}</p>
            <a className="btn primary sm" href={`/exhibits/${selected.slug}`} target="_blank" rel="noopener noreferrer">
              {t.tour3d.open}
              <Icon name="external" size={16} />
            </a>
          </div>
        </aside>
      )}

      <div className="m3d-nav">
        <button className="round" onClick={() => step(-1)} aria-label="prev">
          <Icon name="left" size={18} className="flip" />
        </button>
        <button className="counter" onClick={() => setPanel((p) => !p)} aria-label={t.tour3d.rooms}>
          <Icon name="list" size={17} />
          <span className="mono">
            {current < 0 ? '––' : pad(current + 1)} / {N}
          </span>
        </button>
        <button className="round" onClick={() => step(1)} aria-label="next">
          <Icon name="right" size={18} className="flip" />
        </button>
        <button className={`pill auto${auto ? ' on' : ''}`} onClick={toggleAuto}>
          <Icon name={auto ? 'pause' : 'play'} size={16} />
          <span>{auto ? t.tour3d.autoStop : t.tour3d.auto}</span>
        </button>
      </div>

      <div className="m3d-pad">
        <button className="round lg" aria-label={t.tour3d.forward} {...holdProps('KeyW')}>
          <Icon name="up" size={22} />
        </button>
        <button className="round lg" aria-label={t.tour3d.back} {...holdProps('KeyS')}>
          <Icon name="down" size={22} />
        </button>
      </div>
    </div>
  )
}