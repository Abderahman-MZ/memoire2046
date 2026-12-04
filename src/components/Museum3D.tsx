'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { exhibitsOfHall, halls, hallOf, isFuture, type Exhibit } from '@/data/museum'
import { makeArt } from '@/data/art'
import { useLocale, type Locale } from '@/lib/i18n'
import { currentTheme, type Theme } from '@/lib/theme'
import { Icon } from './Icon'
import { Media } from './Media'
import { SoundButton, ThemeButton } from './Shell'

/* ────────────────────────── Layout constants (metres) */
const ROOM = 14
const HALF = 7
const DOOR = 4
const WALL_H = 6
const EYE = 1.7
const ROOMS = halls.length
const zEdge = (k: number) => HALF - ROOM * k
const roomCenter = (i: number) => -ROOM * i
const roomAt = (z: number) => Math.max(0, Math.min(ROOMS - 1, Math.floor((HALF - z) / ROOM)))

// Painting placement, in the wall's local frame (x → visitor's right, y up, z out of the wall)
const ART_Y = 2.6
const FRAME_W = 3.9
const FRAME_H = 2.7
const ART_W = 3.3
const ART_H = 2.2
const ROPE_Z = 1.0
const BENCH_X = 3.9

// 6 works per room: three on each side wall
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

/* ────────────────────────── Theme palettes for the building */
interface Palette {
  bg: string
  wall: string
  wallMix: number
  ceil: string
  floor: string
  trim: string
  sky: string
  hemiSky: string
  hemiGround: string
  hemi: number
  roomLight: number
  exposure: number
  wash: number
  washHover: number
  floorOpacity: number
  envIntensity: number
  paper: string
  ink: string
  inkMute: string
  board: string
  boardInk: string
  boardMute: string
  rug: string
  rugLine: string
  bench: string
  rope: string
  dust: number
}

const PALETTES: Record<Theme, Palette> = {
  dark: {
    bg: '#07090d',
    wall: '#22272f',
    wallMix: 0.08,
    ceil: '#0c0e12',
    floor: '#6e5a46',
    trim: '#14161a',
    sky: '#5b5246',
    hemiSky: '#ffe8c6',
    hemiGround: '#151820',
    hemi: 0.5,
    roomLight: 24,
    exposure: 1.0,
    wash: 0.42,
    washHover: 0.75,
    floorOpacity: 0.82,
    envIntensity: 0.35,
    paper: '#eee8dc',
    ink: '#1b1a18',
    inkMute: '#6e675c',
    board: '#0e1218',
    boardInk: '#f1eee7',
    boardMute: '#a1a7b0',
    rug: '#191c22',
    rugLine: 'rgba(233,177,97,0.35)',
    bench: '#3a2f27',
    rope: '#5b2328',
    dust: 0.4,
  },
  light: {
    bg: '#e9e5de',
    wall: '#f1eee8',
    wallMix: 0.05,
    ceil: '#f4f2ee',
    floor: '#e0cdb2',
    trim: '#d9d2c6',
    sky: '#ffffff',
    hemiSky: '#ffffff',
    hemiGround: '#c9bfae',
    hemi: 1.25,
    roomLight: 12,
    exposure: 1.0,
    wash: 0.16,
    washHover: 0.32,
    floorOpacity: 0.9,
    envIntensity: 0.6,
    paper: '#ffffff',
    ink: '#17191e',
    inkMute: '#6b6459',
    board: '#f8f6f1',
    boardInk: '#17191e',
    boardMute: '#626a75',
    rug: '#cfc5b5',
    rugLine: 'rgba(120,90,50,0.35)',
    bench: '#7a5f48',
    rope: '#7a2a30',
    dust: 0,
  },
}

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
  const serif = (loc === 'ar' ? [v('--font-amiri'), v('--font-cairo')] : [v('--font-serif-latin')])
    .filter(Boolean)
    .concat('Georgia, serif')
    .join(', ')
  return { sans, mono, serif }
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
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/\s+\S*$/, '')}…`
    return kept
  }
  return lines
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

/** Oak parquet, drawn in light neutral tones and tinted by the material colour. */
function parquetCanvas() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const x = c.getContext('2d')!
  x.fillStyle = '#d8c4a6'
  x.fillRect(0, 0, 1024, 1024)
  const pw = 128
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let col = 0; col < 1024 / pw; col++) {
    let y = -rnd() * 500
    while (y < 1024) {
      const len = 340 + rnd() * 420
      const s = 0.84 + rnd() * 0.24
      x.fillStyle = `rgb(${(226 * s) | 0},${(204 * s) | 0},${(172 * s) | 0})`
      x.fillRect(col * pw, y, pw, len)
      x.globalAlpha = 0.09
      for (let g = 0; g < 16; g++) {
        x.strokeStyle = rnd() < 0.6 ? '#6b5236' : '#fff6e6'
        x.lineWidth = 0.8 + rnd() * 1.8
        const gx = col * pw + 4 + rnd() * (pw - 8)
        x.beginPath()
        x.moveTo(gx, y)
        x.bezierCurveTo(gx + (rnd() - 0.5) * 18, y + len * 0.33, gx + (rnd() - 0.5) * 18, y + len * 0.66, gx + (rnd() - 0.5) * 8, y + len)
        x.stroke()
      }
      x.globalAlpha = 1
      x.fillStyle = 'rgba(60,42,24,.55)'
      x.fillRect(col * pw, y, pw, 2)
      y += len
    }
    x.fillStyle = 'rgba(60,42,24,.5)'
    x.fillRect(col * pw, 0, 2, 1024)
  }
  return c
}

/** Fine plaster grain for the walls. */
function plasterCanvas() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')!
  const img = x.createImageData(256, 256)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 236 + Math.random() * 19
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  x.putImageData(img, 0, 0)
  return c
}

/** Laylight ceiling: frosted glass panes between thin mullions. */
function laylightCanvas() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(256, 256, 40, 256, 256, 360)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(1, '#d9d6d0')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 512)
  x.strokeStyle = 'rgba(60,60,60,.55)'
  x.lineWidth = 5
  for (let i = 0; i <= 512; i += 64) {
    x.beginPath()
    x.moveTo(i, 0)
    x.lineTo(i, 512)
    x.moveTo(0, i)
    x.lineTo(512, i)
    x.stroke()
  }
  x.lineWidth = 18
  x.strokeRect(0, 0, 512, 512)
  return c
}

/** Soft elliptical pool of light, used for wall washes and floor pools. */
function poolCanvas(inner: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, inner)
  g.addColorStop(0.45, inner.replace(/[\d.]+\)$/, '0.45)'))
  g.addColorStop(1, inner.replace(/[\d.]+\)$/, '0)'))
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return c
}

function paintLabel(c: HTMLCanvasElement, ex: Exhibit, loc: Locale, pal: Palette, accent: string, era: string, hallName: string) {
  const ctx = c.getContext('2d')!
  const { sans, mono } = fonts(loc)
  const w = c.width
  const h = c.height
  const rtl = loc === 'ar'
  ctx.fillStyle = pal.paper
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(0,0,0,.08)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, w - 2, h - 2)
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? w - 34 : 34
  ctx.fillStyle = accent
  ctx.fillRect(rtl ? w - 34 - 40 : 34, 30, 40, 4)
  ctx.fillStyle = pal.inkMute
  ctx.font = `500 22px ${mono}`
  ctx.fillText(`${ex.year} · ${era}`.toUpperCase(), x, 72)
  ctx.fillStyle = pal.ink
  ctx.font = `600 36px ${sans}`
  const lines = wrapText(ctx, ex.title[loc], w - 68, 3)
  lines.forEach((l, i) => ctx.fillText(l, x, 124 + i * 44))
  ctx.fillStyle = pal.inkMute
  ctx.font = `400 21px ${sans}`
  ctx.fillText(hallName, x, h - 30)
}

function paintBoard(c: HTMLCanvasElement, loc: Locale, pal: Palette, accent: string, label: string, name: string, tagline: string, serifTag = false) {
  const ctx = c.getContext('2d')!
  const { sans, mono, serif } = fonts(loc)
  const w = c.width
  const h = c.height
  const rtl = loc === 'ar'
  ctx.fillStyle = pal.board
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = accent
  ctx.fillRect(0, h - 8, w, 8)
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? w - 64 : 64
  ctx.fillStyle = accent
  ctx.font = `500 34px ${mono}`
  ctx.fillText(label, x, 84)
  ctx.fillStyle = pal.boardInk
  ctx.font = `600 80px ${sans}`
  const lines = wrapText(ctx, name, w - 128, 2)
  lines.forEach((l, i) => ctx.fillText(l, x, 176 + i * 92))
  ctx.fillStyle = pal.boardMute
  ctx.font = serifTag ? `italic 400 44px ${serif}` : `400 32px ${sans}`
  const ty = lines.length > 1 ? 376 : 300
  wrapText(ctx, tagline, w - 128, lines.length > 1 ? 1 : 2).forEach((l, i) => ctx.fillText(l, x, ty + i * (serifTag ? 54 : 40)))
}

function paintRug(c: HTMLCanvasElement, pal: Palette) {
  const x = c.getContext('2d')!
  const w = c.width
  const h = c.height
  x.fillStyle = pal.rug
  x.fillRect(0, 0, w, h)
  x.strokeStyle = pal.rugLine
  x.lineWidth = 4
  x.strokeRect(14, 14, w - 28, h - 28)
  x.lineWidth = 1.5
  x.strokeRect(24, 24, w - 48, h - 48)
}

/* ────────────────────────── Collision */
function blocked(x: number, z: number) {
  if (Math.abs(x) > HALF - ROPE_Z - 0.25) return true
  if (z > 6.4 || z < zEdge(ROOMS) + 0.6) return true
  for (let k = 1; k < ROOMS; k++) {
    if (Math.abs(z - zEdge(k)) < 0.55 && Math.abs(x) > DOOR / 2 - 0.3) return true
  }
  const zc = roomCenter(roomAt(z))
  if (Math.abs(Math.abs(x) - BENCH_X) < 0.45 && Math.abs(z - zc) < 1.35) return true
  return false
}

function segClear(a: THREE.Vector3, b: THREE.Vector3) {
  const d = a.distanceTo(b)
  const n = Math.ceil(d / 0.2)
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (blocked(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false
  }
  return true
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

interface Api {
  focus: (i: number) => void
  goRoom: (i: number) => void
  hold: (code: string, down: boolean) => void
  joy: (x: number, y: number) => void
  refresh: () => void
}

/* Minimap geometry: the museum is drawn left → right (entrance on the left) */
const MAP_S = 2.4
const mapX = (z: number) => (zEdge(0) - z) * MAP_S
const mapY = (x: number) => (x + HALF) * MAP_S
const MAP_W = ROOM * ROOMS * MAP_S
const MAP_H = HALF * 2 * MAP_S

export default function Museum3D() {
  const { locale, t, tr } = useLocale()
  const rootRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<SVGGElement>(null)
  const joyRef = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const localeRef = useRef(locale)
  localeRef.current = locale
  const tRef = useRef(t)
  tRef.current = t

  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(0)
  const [current, setCurrent] = useState(-1)
  const [cardOpen, setCardOpen] = useState(false)
  const [room, setRoom] = useState(0)
  const [toastKey, setToastKey] = useState(0)
  const [hover, setHover] = useState<string | null>(null)
  const [help, setHelp] = useState(false)
  const [panel, setPanel] = useState(false)
  const [map, setMap] = useState(false)
  const [auto, setAuto] = useState(false)
  const [joyActive, setJoyActive] = useState(false)

  const selected = current >= 0 && cardOpen ? ORDERED[current] : null
  const totalImages = ORDERED.filter((e) => e.image).length

  // First visit: show the controls; on wide screens, show the map
  useEffect(() => {
    try {
      if (!localStorage.getItem('m46-3d-help')) {
        setHelp(true)
        localStorage.setItem('m46-3d-help', '1')
      }
    } catch {}
    setMap(window.matchMedia('(min-width: 900px) and (pointer: fine)').matches)
  }, [])

  /* ───── Scene */
  useEffect(() => {
    const mount = mountRef.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      setFailed(true)
      return
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches
    const lowEnd = coarse || (navigator.hardwareConcurrency ?? 8) <= 4 || window.innerWidth < 800
    let pal = PALETTES[currentTheme()]

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(pal.bg)
    scene.fog = new THREE.Fog(pal.bg, 16, 52)

    const camera = new THREE.PerspectiveCamera(66, 1, 0.08, 140)
    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, 5.5)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowEnd ? 1.5 : 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = pal.exposure
    mount.appendChild(renderer.domElement)

    // Image-based lighting: soft reflections on metal, varnish and parquet
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex
    scene.environmentIntensity = pal.envIntensity
    pmrem.dispose()

    const totalLen = ROOM * ROOMS
    const midZ = (zEdge(0) + zEdge(ROOMS)) / 2
    const Y = new THREE.Vector3(0, 1, 0)
    const textures: THREE.Texture[] = []
    const canvasTex = (c: HTMLCanvasElement, srgb = true) => {
      const tx = new THREE.CanvasTexture(c)
      if (srgb) tx.colorSpace = THREE.SRGBColorSpace
      tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      textures.push(tx)
      return tx
    }

    /* Lights */
    const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.hemi)
    scene.add(hemi)
    const roomLights: THREE.PointLight[] = []
    halls.forEach((_, i) => {
      const pl = new THREE.PointLight('#ffe9cc', pal.roomLight, 20, 1.4)
      pl.position.set(0, 5.2, roomCenter(i))
      scene.add(pl)
      roomLights.push(pl)
    })

    /* Materials */
    const plaster = canvasTex(plasterCanvas(), true)
    plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping
    plaster.repeat.set(3, 1.4)
    const wallMats = halls.map(
      (h) =>
        new THREE.MeshStandardMaterial({
          map: plaster,
          color: new THREE.Color(pal.wall).lerp(new THREE.Color(h.accent), pal.wallMix),
          roughness: 0.94,
        }),
    )
    const partitionMat = new THREE.MeshStandardMaterial({ map: plaster, color: pal.wall, roughness: 0.94 })
    const trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.6, metalness: 0.1 })
    const ceilMat = new THREE.MeshStandardMaterial({ color: pal.ceil, roughness: 1 })
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1c1712', roughness: 0.32, metalness: 0.55 })
    const brassMat = new THREE.MeshStandardMaterial({ color: '#b8925a', roughness: 0.28, metalness: 1 })
    const matboardMat = new THREE.MeshStandardMaterial({ color: '#f1ebe0', roughness: 0.9 })
    const ropeMat = new THREE.MeshStandardMaterial({ color: pal.rope, roughness: 0.7 })
    const benchMat = new THREE.MeshStandardMaterial({ color: pal.bench, roughness: 0.55 })
    const benchLegMat = new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.35, metalness: 0.9 })
    const glowMat = new THREE.MeshBasicMaterial({ color: '#fff0d4', toneMapped: false })

    const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      m.position.set(x, y, z)
      scene.add(m)
      return m
    }

    /* Floor: parquet over a mirror for a polished, reflective finish (desktop) */
    const parquet = canvasTex(parquetCanvas())
    parquet.wrapS = parquet.wrapT = THREE.RepeatWrapping
    parquet.repeat.set((HALF * 2) / 2, totalLen / 2)
    let reflector: Reflector | null = null
    const floorMat = new THREE.MeshStandardMaterial({
      map: parquet,
      color: pal.floor,
      roughness: 0.42,
      metalness: 0,
      transparent: !lowEnd,
      opacity: lowEnd ? 1 : pal.floorOpacity,
    })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, totalLen), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0.002, midZ)
    floor.renderOrder = -1
    scene.add(floor)
    if (!lowEnd) {
      const pr = renderer.getPixelRatio()
      reflector = new Reflector(new THREE.PlaneGeometry(HALF * 2, totalLen), {
        clipBias: 0.003,
        textureWidth: Math.floor(window.innerWidth * pr * 0.5),
        textureHeight: Math.floor(window.innerHeight * pr * 0.5),
        color: 0x8a8a8a,
      })
      reflector.rotation.x = -Math.PI / 2
      reflector.position.set(0, 0, midZ)
      scene.add(reflector)
    }

    /* Ceiling with a laylight per room */
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, totalLen), ceilMat)
    ceil.rotation.x = Math.PI / 2
    ceil.position.set(0, WALL_H, midZ)
    scene.add(ceil)
    const skyTex = canvasTex(laylightCanvas())
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, color: pal.sky, toneMapped: false })

    /* Walls, trims and partitions */
    halls.forEach((_, i) => {
      const zc = roomCenter(i)
      for (const s of [-1, 1]) {
        box(0.5, WALL_H, ROOM, wallMats[i], s * (HALF + 0.25), WALL_H / 2, zc)
        box(0.06, 0.16, ROOM, trimMat, s * (HALF - 0.03), 0.08, zc) // skirting
        box(0.18, 0.22, ROOM, trimMat, s * (HALF - 0.09), WALL_H - 0.11, zc) // cornice
      }
      // laylight + its frame
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), skyMat)
      sky.rotation.x = Math.PI / 2
      sky.position.set(0, WALL_H - 0.03, zc)
      scene.add(sky)
      box(7.4, 0.12, 0.2, trimMat, 0, WALL_H - 0.06, zc + 4.6)
      box(7.4, 0.12, 0.2, trimMat, 0, WALL_H - 0.06, zc - 4.6)
      box(0.2, 0.12, 9.4, trimMat, 3.6, WALL_H - 0.06, zc)
      box(0.2, 0.12, 9.4, trimMat, -3.6, WALL_H - 0.06, zc)
    })
    box(HALF * 2 + 1, WALL_H, 0.5, partitionMat, 0, WALL_H / 2, zEdge(0) + 0.25)
    box(HALF * 2 + 1, WALL_H, 0.5, partitionMat, 0, WALL_H / 2, zEdge(ROOMS) - 0.25)

    const sideW = (HALF * 2 - DOOR) / 2
    const doorH = 3.8
    for (let k = 1; k < ROOMS; k++) {
      const z = zEdge(k)
      box(sideW, WALL_H, 0.5, partitionMat, -(DOOR / 2 + sideW / 2), WALL_H / 2, z)
      box(sideW, WALL_H, 0.5, partitionMat, DOOR / 2 + sideW / 2, WALL_H / 2, z)
      box(DOOR, WALL_H - doorH, 0.5, partitionMat, 0, doorH + (WALL_H - doorH) / 2, z)
      // architrave
      box(0.16, doorH + 0.16, 0.62, trimMat, -DOOR / 2 - 0.08, (doorH + 0.16) / 2, z)
      box(0.16, doorH + 0.16, 0.62, trimMat, DOOR / 2 + 0.08, (doorH + 0.16) / 2, z)
      box(DOOR + 0.32, 0.16, 0.62, trimMat, 0, doorH + 0.08, z)
      // threshold
      box(DOOR, 0.012, 0.5, brassMat, 0, 0.006, z)
    }

    /* Per-room furniture: rug, benches, hanging sculpture, light pool */
    const geos: THREE.BufferGeometry[] = [
      new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.OctahedronGeometry(0.85),
      new THREE.TorusGeometry(0.65, 0.2, 24, 64),
      new THREE.DodecahedronGeometry(0.75),
      new THREE.TetrahedronGeometry(0.95),
      new THREE.TorusKnotGeometry(0.5, 0.14, 160, 20),
      new THREE.IcosahedronGeometry(0.8, 0),
      new THREE.OctahedronGeometry(0.75, 1),
    ]
    const sculptures: THREE.Mesh[] = []
    const repaint: (() => void)[] = []
    const poolTex = canvasTex(poolCanvas('rgba(255,224,178,1)'))
    const shadowTex = canvasTex(poolCanvas('rgba(0,0,0,1)'))
    const floorPools: THREE.MeshBasicMaterial[] = []

    halls.forEach((h, i) => {
      const zc = roomCenter(i)
      // Runner rug along the aisle
      const rc = document.createElement('canvas')
      rc.width = 256
      rc.height = 1024
      const rtex = canvasTex(rc)
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, ROOM - 2.6), new THREE.MeshStandardMaterial({ map: rtex, roughness: 1 }))
      rug.rotation.x = -Math.PI / 2
      rug.position.set(0, 0.006, zc)
      scene.add(rug)
      repaint.push(() => {
        paintRug(rc, pal)
        rtex.needsUpdate = true
      })

      // Benches facing the middle painting of each wall
      for (const s of [-1, 1]) {
        box(0.6, 0.1, 2.3, benchMat, s * BENCH_X, 0.46, zc)
        box(0.5, 0.4, 0.06, benchLegMat, s * BENCH_X, 0.2, zc + 0.95)
        box(0.5, 0.4, 0.06, benchLegMat, s * BENCH_X, 0.2, zc - 0.95)
        const sh = new THREE.Mesh(
          new THREE.PlaneGeometry(1.3, 3),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false }),
        )
        sh.rotation.x = -Math.PI / 2
        sh.position.set(s * BENCH_X, 0.008, zc)
        scene.add(sh)
      }

      // Hanging sculpture: polished metal lightly tinted with the room colour
      const sMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#e9e4da').lerp(new THREE.Color(h.accent), 0.3),
        metalness: 1,
        roughness: 0.18,
      })
      const sc = new THREE.Mesh(geos[i % geos.length], sMat)
      sc.position.set(0, 4.55, zc)
      sc.scale.setScalar(0.72)
      scene.add(sc)
      sculptures.push(sc)
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, WALL_H - 4.55), benchLegMat)
      cable.position.set(0, (WALL_H + 4.55) / 2, zc)
      scene.add(cable)
      const poolMat = new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      floorPools.push(poolMat)
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), poolMat)
      pool.rotation.x = -Math.PI / 2
      pool.position.set(0, 0.01, zc)
      scene.add(pool)
    })

    /* Artworks */
    interface Station {
      view: THREE.Vector3
      look: THREE.Vector3
    }
    const stations: Station[] = []
    const clickable: THREE.Object3D[] = []
    const washes: THREE.MeshBasicMaterial[] = []
    const labels: { mesh: THREE.Mesh; base: THREE.Vector3; q: THREE.Quaternion }[] = []
    const manager = new THREE.LoadingManager()
    let imagesDone = 0
    manager.onProgress = () => {
      imagesDone++
      setLoaded(imagesDone)
    }
    manager.onError = () => {
      imagesDone++
      setLoaded(imagesDone)
    }
    const loader = new THREE.TextureLoader(manager)
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    const washTex = canvasTex(poolCanvas('rgba(255,226,186,1)'))

    // Instanced fittings shared by all 48 works
    const barGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.5, 12)
    barGeo.rotateZ(Math.PI / 2)
    const armGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6)
    armGeo.rotateX(Math.PI / 2)
    const stripGeo = new THREE.PlaneGeometry(1.4, 0.035)
    stripGeo.rotateX(Math.PI / 2)
    const postGeo = new THREE.CylinderGeometry(0.025, 0.032, 0.95, 12)
    const knobGeo = new THREE.SphereGeometry(0.045, 12, 8)
    const baseGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.03, 20)
    const bars = new THREE.InstancedMesh(barGeo, brassMat, N)
    const arms = new THREE.InstancedMesh(armGeo, brassMat, N)
    const strips = new THREE.InstancedMesh(stripGeo, glowMat, N)
    const posts = new THREE.InstancedMesh(postGeo, brassMat, N * 2)
    const knobs = new THREE.InstancedMesh(knobGeo, brassMat, N * 2)
    const bases = new THREE.InstancedMesh(baseGeo, brassMat, N * 2)
    ;[bars, arms, strips, posts, knobs, bases].forEach((m) => scene.add(m))
    const mtx = new THREE.Matrix4()
    const one = new THREE.Vector3(1, 1, 1)
    const local = (base: THREE.Vector3, q: THREE.Quaternion, x: number, y: number, z: number) =>
      new THREE.Vector3(x, y, z).applyQuaternion(q).add(base)

    let idx = 0
    halls.forEach((h, ri) => {
      exhibitsOfHall(h.slug)
        .slice(0, PER_HALL)
        .forEach((ex, k) => {
          const slot = SLOTS[k]
          const zc = roomCenter(ri) + slot.dz
          const side = slot.side
          const rotY = -side * (Math.PI / 2)
          const q = new THREE.Quaternion().setFromAxisAngle(Y, rotY)
          const base = new THREE.Vector3(side * HALF, 0, zc)
          const place = (o: THREE.Object3D, x: number, y: number, z: number) => {
            o.position.copy(local(base, q, x, y, z))
            o.quaternion.copy(q)
            scene.add(o)
            return o
          }

          // Light wash on the wall behind the frame
          const washMat = new THREE.MeshBasicMaterial({
            map: washTex,
            transparent: true,
            opacity: pal.wash,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
          washes.push(washMat)
          place(new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.8), washMat), 0, ART_Y + 0.3, 0.006)

          // Frame, mat board, artwork
          const frame = place(new THREE.Mesh(new THREE.BoxGeometry(FRAME_W, FRAME_H, 0.09), frameMat), 0, ART_Y, 0.045)
          place(new THREE.Mesh(new THREE.PlaneGeometry(FRAME_W - 0.16, FRAME_H - 0.16), matboardMat), 0, ART_Y, 0.092)

          const c = document.createElement('canvas')
          c.width = 768
          c.height = 512
          drawArt(c.getContext('2d')!, 768, 512, ex.slug, h.accent)
          const tex = canvasTex(c)
          const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#f2f2f2' })
          const art = place(new THREE.Mesh(new THREE.PlaneGeometry(ART_W, ART_H), mat), 0, ART_Y, 0.096)
          art.userData.index = idx
          frame.userData.index = idx
          clickable.push(art, frame)

          if (ex.image) {
            loader.load(ex.image, (tx) => {
              tx.colorSpace = THREE.SRGBColorSpace
              tx.anisotropy = aniso
              cover(tx, ART_W / ART_H)
              textures.push(tx)
              mat.map = tx
              mat.needsUpdate = true
              tex.dispose()
            })
          }

          // Picture light: brass bar on an arm, glowing underside
          mtx.compose(local(base, q, 0, ART_Y + FRAME_H / 2 + 0.2, 0.32), q, one)
          bars.setMatrixAt(idx, mtx)
          mtx.compose(local(base, q, 0, ART_Y + FRAME_H / 2 + 0.2, 0.16), q, one)
          arms.setMatrixAt(idx, mtx)
          mtx.compose(local(base, q, 0, ART_Y + FRAME_H / 2 + 0.17, 0.32), q, one)
          strips.setMatrixAt(idx, mtx)

          // Stanchions and a velvet rope
          for (const [j, px] of [-1.9, 1.9].entries()) {
            mtx.compose(local(base, q, px, 0.475, ROPE_Z), q, one)
            posts.setMatrixAt(idx * 2 + j, mtx)
            mtx.compose(local(base, q, px, 0.97, ROPE_Z), q, one)
            knobs.setMatrixAt(idx * 2 + j, mtx)
            mtx.compose(local(base, q, px, 0.015, ROPE_Z), q, one)
            bases.setMatrixAt(idx * 2 + j, mtx)
          }
          const curve = new THREE.QuadraticBezierCurve3(
            local(base, q, -1.88, 0.92, ROPE_Z),
            local(base, q, 0, 0.62, ROPE_Z),
            local(base, q, 1.88, 0.92, ROPE_Z),
          )
          scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.017, 8, false), ropeMat))

          // Wall label beside the frame (on the visitor's right; left in Arabic)
          const lc = document.createElement('canvas')
          lc.width = 512
          lc.height = 320
          const ltex = canvasTex(lc)
          const label = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), new THREE.MeshBasicMaterial({ map: ltex, toneMapped: false }))
          label.quaternion.copy(q)
          scene.add(label)
          labels.push({ mesh: label, base, q })
          repaint.push(() => {
            const loc = localeRef.current
            const tt = tRef.current
            paintLabel(lc, ex, loc, pal, h.accent, isFuture(ex) ? tt.era.future : tt.era.past, `${h.num} · ${h.name[loc]}`)
            ltex.needsUpdate = true
            const dir = loc === 'ar' ? -1 : 1
            label.position.copy(local(base, q, dir * (FRAME_W / 2 + 0.55), 1.5, 0.02))
          })

          stations.push({
            view: new THREE.Vector3(side * (HALF - 4.8), EYE, zc),
            look: new THREE.Vector3(side * HALF, ART_Y - 0.1, zc),
          })
          idx++
        })
    })
    ;[bars, arms, strips, posts, knobs, bases].forEach((m) => (m.instanceMatrix.needsUpdate = true))

    // Room title boards above each doorway + closing board on the last wall
    for (let k = 1; k <= ROOMS; k++) {
      const closing = k === ROOMS
      const hall = closing ? null : halls[k]
      const bc = document.createElement('canvas')
      bc.width = 1024
      bc.height = closing ? 512 : 420
      const btex = canvasTex(bc)
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(closing ? 7 : 3.6, closing ? 3.5 : 1.48),
        new THREE.MeshBasicMaterial({ map: btex, toneMapped: false }),
      )
      board.position.set(0, closing ? 3 : 4.95, zEdge(k) + (closing ? 0.02 : 0.27))
      scene.add(board)
      repaint.push(() => {
        const loc = localeRef.current
        const tt = tRef.current
        if (closing) {
          paintBoard(bc, loc, pal, '#e9b161', '2046', tt.tour3d.end, tt.hero.quote.join(' '), true)
        } else if (hall) {
          paintBoard(bc, loc, pal, hall.accent, `${tt.tour3d.room.toUpperCase()} ${hall.num}`, hall.name[loc], hall.tagline[loc])
        }
        btex.needsUpdate = true
      })
    }

    // Dust in the light (dark theme only)
    let dust: THREE.Points | null = null
    if (!lowEnd) {
      const dustGeo = new THREE.BufferGeometry()
      const dp = new Float32Array(600 * 3)
      for (let i = 0; i < 600; i++) {
        dp[i * 3] = (Math.random() - 0.5) * 12
        dp[i * 3 + 1] = 0.4 + Math.random() * 5
        dp[i * 3 + 2] = midZ + (Math.random() - 0.5) * totalLen
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
      dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: '#f5dcae', size: 0.03, transparent: true, opacity: pal.dust, depthWrite: false }),
      )
      scene.add(dust)
    }

    const refresh = () => repaint.forEach((f) => f())
    refresh()
    document.fonts?.ready.then(refresh).catch(() => {})

    /* ───── Theme */
    const applyTheme = () => {
      pal = PALETTES[currentTheme()]
      ;(scene.background as THREE.Color).set(pal.bg)
      ;(scene.fog as THREE.Fog).color.set(pal.bg)
      renderer.toneMappingExposure = pal.exposure
      scene.environmentIntensity = pal.envIntensity
      hemi.color.set(pal.hemiSky)
      hemi.groundColor.set(pal.hemiGround)
      hemi.intensity = pal.hemi
      roomLights.forEach((l) => (l.intensity = pal.roomLight))
      wallMats.forEach((m, i) => m.color.set(pal.wall).lerp(new THREE.Color(halls[i].accent), pal.wallMix))
      partitionMat.color.set(pal.wall)
      trimMat.color.set(pal.trim)
      ceilMat.color.set(pal.ceil)
      floorMat.color.set(pal.floor)
      if (reflector) floorMat.opacity = pal.floorOpacity
      skyMat.color.set(pal.sky)
      ropeMat.color.set(pal.rope)
      benchMat.color.set(pal.bench)
      washes.forEach((w) => (w.opacity = pal.wash))
      floorPools.forEach((p) => (p.opacity = pal.dust ? 0.22 : 0.08))
      if (dust) dust.visible = pal.dust > 0
      refresh()
    }
    applyTheme()
    const onTheme = () => applyTheme()
    window.addEventListener('m46:theme', onTheme)

    /* ───── Resize */
    const resize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.fov = w / h < 0.8 ? 78 : 66
      camera.updateProjectionMatrix()
      if (reflector) {
        const pr = renderer.getPixelRatio()
        reflector.getRenderTarget().setSize(Math.floor(w * pr * 0.5), Math.floor(h * pr * 0.5))
      }
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)

    /* ───── Controls */
    let yaw = 0
    let pitch = -0.03
    let yawT = yaw
    let pitchT = pitch
    let path: THREE.Vector3[] = []
    let finalLook: THREE.Vector3 | null = null
    let bob = 0
    let hovered: number | null = null
    let focused = -1
    const keys = new Set<string>()
    const joy = new THREE.Vector2()
    const vel = new THREE.Vector3()
    const fwdVec = new THREE.Vector3()
    const rightVec = new THREE.Vector3()
    const tmp = new THREE.Vector3()
    const target = new THREE.Vector3()

    const move = (dx: number, dz: number) => {
      const p = camera.position
      if (!blocked(p.x + dx, p.z)) p.x += dx
      if (!blocked(p.x, p.z + dz)) p.z += dz
    }

    const lookAngles = (from: THREE.Vector3, to: THREE.Vector3) => {
      const d = tmp.subVectors(to, from)
      return { y: Math.atan2(-d.x, -d.z), p: Math.asin(Math.max(-1, Math.min(1, d.y / (d.length() || 1)))) }
    }

    /** Route through doorway centres, then around benches, to the destination. */
    const flyTo = (view: THREE.Vector3, look: THREE.Vector3 | null) => {
      const r0 = roomAt(camera.position.z)
      const r1 = roomAt(view.z)
      const pts: THREE.Vector3[] = []
      let from = camera.position.clone()
      if (r0 !== r1) {
        const dir = r1 > r0 ? 1 : -1
        const doorZ = zEdge(dir > 0 ? r0 + 1 : r0)
        // From anywhere in the room, first step into the aisle, then to the door
        const aisle = new THREE.Vector3(0, EYE, from.z)
        if (!segClear(from, new THREE.Vector3(0, EYE, doorZ))) pts.push(aisle)
        for (let r = r0; r !== r1; r += dir) pts.push(new THREE.Vector3(0, EYE, zEdge(dir > 0 ? r + 1 : r)))
        from = pts[pts.length - 1]
      }
      if (!segClear(from, view)) {
        const zc = roomCenter(r1)
        const zb = zc + (view.z >= zc ? 1.6 : -1.6)
        pts.push(new THREE.Vector3(from.x, EYE, zb), new THREE.Vector3(view.x, EYE, zb))
      }
      pts.push(view.clone())
      path = pts
      finalLook = look ? look.clone() : null
    }

    const focus = (i: number) => {
      const n = ((i % N) + N) % N
      focused = n
      setCurrent(n)
      setCardOpen(true)
      flyTo(stations[n].view, stations[n].look)
    }
    const goRoom = (i: number) => {
      setCardOpen(false)
      focused = -1
      const z = roomCenter(i)
      flyTo(new THREE.Vector3(0, EYE, z + 5), new THREE.Vector3(0, EYE, z - 6))
    }

    const cancel = () => {
      if (path.length) path = []
    }

    const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyZ', 'KeyQ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
      if (MOVE_KEYS.includes(e.code) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        keys.add(e.code)
        cancel()
        setAuto(false)
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.add('Shift')
      else if (e.code === 'KeyM') setMap((m) => !m)
      else if (/^Digit[1-8]$/.test(e.code)) {
        setAuto(false)
        goRoom(Number(e.code.slice(5)) - 1)
      }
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
    el.tabIndex = 0
    el.setAttribute('aria-label', tRef.current.nav.tour3d)
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    let down = false
    let sx = 0
    let sy = 0
    let moved = 0
    let t0 = 0
    let lastTap = 0

    const setNdc = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
    }

    const pick = (e: PointerEvent, click: boolean) => {
      setNdc(e)
      const hit = ray.intersectObjects(clickable, false)[0]
      const i = hit && hit.distance < 30 ? (hit.object.userData.index as number) : null
      if (click) {
        if (i !== null) focus(i)
        return i !== null
      }
      if (i !== hovered) {
        hovered = i
        el.style.cursor = i !== null ? 'pointer' : 'grab'
        setHover(i !== null ? `${ORDERED[i].year} · ${ORDERED[i].title[localeRef.current]}` : null)
      }
      return i !== null
    }

    const walkTo = (e: PointerEvent | MouseEvent) => {
      setNdc(e)
      if (!ray.ray.intersectPlane(floorPlane, target)) return
      if (target.distanceTo(camera.position) > 40) return
      target.y = EYE
      if (blocked(target.x, target.z)) return
      setAuto(false)
      setCardOpen(false)
      focused = -1
      flyTo(target.clone(), null)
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
        if (e.pointerType === 'mouse') pick(e, false)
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
        const sens = e.pointerType === 'touch' ? 0.0055 : 0.0042
        yawT += dx * sens
        pitchT = Math.max(-1.0, Math.min(1.0, pitchT + dy * sens * 0.8))
      }
    }
    const onUp = (e: PointerEvent) => {
      const wasClick = down && moved < 6 && performance.now() - t0 < 500
      down = false
      el.style.cursor = 'grab'
      if (!wasClick) return
      const now = performance.now()
      const hitArt = pick(e, true)
      // Double tap / double click on the floor walks there
      if (!hitArt && now - lastTap < 350) walkTo(e)
      lastTap = now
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
      yaw = yawT = a.y
      pitch = pitchT = a.p
      focused = start
      setCurrent(start)
      setCardOpen(true)
      setRoom(roomAt(camera.position.z))
    }

    /* ───── Loop */
    const clock = new THREE.Clock()
    let raf = 0
    let lastRoom = roomAt(camera.position.z)
    let frames = 0
    let slowTime = 0
    let firstFrame = true

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05)
      let speedNorm = 0

      if (path.length) {
        const wp = path[0]
        const d = tmp.subVectors(wp, camera.position)
        d.y = 0
        const len = d.length()
        const last = path.length === 1
        const speed = last ? Math.max(2.4, len * 3.0) : 7
        const step = Math.min(len, speed * dt)
        if (len > 0.001) camera.position.addScaledVector(d.normalize(), step)
        speedNorm = Math.min(1, speed / 7) * (len > 0.3 ? 1 : 0)
        if (last && finalLook) {
          const a = lookAngles(camera.position, finalLook)
          yawT = a.y
          pitchT = a.p
        } else if (len > 0.3) {
          yawT = Math.atan2(-(wp.x - camera.position.x), -(wp.z - camera.position.z))
          pitchT = -0.03
        }
        if (len < 0.05) path.shift()
      } else {
        const fwd =
          (keys.has('KeyW') || keys.has('KeyZ') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) -
          joy.y
        const str = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') || keys.has('KeyQ') ? 1 : 0) + joy.x * 0.8
        const turn = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)
        yawT += turn * 1.8 * dt
        fwdVec.set(-Math.sin(yaw), 0, -Math.cos(yaw))
        rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw))
        const want = tmp.set(0, 0, 0).addScaledVector(fwdVec, fwd).addScaledVector(rightVec, str)
        const mag = Math.min(1, want.length())
        if (mag > 0) want.normalize().multiplyScalar((keys.has('Shift') ? 7 : 3.8) * mag)
        vel.lerp(want, 1 - Math.exp(-dt * 9))
        if (vel.lengthSq() > 0.0004) move(vel.x * dt, vel.z * dt)
        speedNorm = Math.min(1, vel.length() / 3.8)
      }

      // Smoothed look, subtle walking bob
      const k = 1 - Math.exp(-dt * (path.length ? 5 : 16))
      yaw += wrapAngle(yawT - yaw) * k
      pitch += (pitchT - pitch) * k
      bob += dt * 9 * speedNorm
      camera.position.y = EYE + Math.sin(bob) * 0.022 * speedNorm
      camera.rotation.set(pitch, yaw, 0)

      sculptures.forEach((m, i) => {
        m.rotation.y += dt * (0.22 + i * 0.02)
        m.rotation.x = Math.sin(clock.elapsedTime * 0.3 + i) * 0.15
      })
      // Spotlight on the hovered / focused work brightens
      washes.forEach((w, i) => {
        const goal = i === hovered || i === focused ? pal.washHover : pal.wash
        w.opacity += (goal - w.opacity) * Math.min(1, dt * 6)
      })

      const r = roomAt(camera.position.z)
      if (r !== lastRoom) {
        lastRoom = r
        setRoom(r)
        setToastKey((x) => x + 1)
      }

      const mk = markerRef.current
      if (mk) mk.setAttribute('transform', `translate(${mapX(camera.position.z)} ${mapY(camera.position.x)}) rotate(${(-yaw * 180) / Math.PI})`)

      renderer.render(scene, camera)

      // Adaptive quality: drop the mirror floor if the device struggles
      if (reflector && clock.elapsedTime > 2 && frames < 180) {
        frames++
        slowTime += dt > 1 / 35 ? 1 : 0
        if (frames === 180 && slowTime > 90) {
          scene.remove(reflector)
          reflector.dispose()
          reflector = null
          floorMat.transparent = false
          floorMat.opacity = 1
          floorMat.needsUpdate = true
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25))
          resize()
        }
      }
      if (firstFrame) {
        firstFrame = false
        setReady(true)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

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
      joy: (x, y) => {
        joy.set(x, y)
        if (x || y) {
          cancel()
          setAuto(false)
        }
      },
      refresh,
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('m46:theme', onTheme)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
      reflector?.dispose()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose())
      })
      textures.forEach((tx) => tx.dispose())
      envTex.dispose()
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
        setHelp(false)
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

  /* Virtual joystick (touch) */
  const joyStart = useRef<{ x: number; y: number; id: number } | null>(null)
  const joyKnob = (x: number, y: number) => {
    const knob = joyRef.current?.querySelector('i') as HTMLElement | null
    if (knob) knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`
  }
  const joyProps = {
    onPointerDown: (e: RPointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      const r = e.currentTarget.getBoundingClientRect()
      joyStart.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId }
      setJoyActive(true)
    },
    onPointerMove: (e: RPointerEvent<HTMLDivElement>) => {
      const s = joyStart.current
      if (!s || s.id !== e.pointerId) return
      let x = (e.clientX - s.x) / 46
      let y = (e.clientY - s.y) / 46
      const m = Math.hypot(x, y)
      if (m > 1) {
        x /= m
        y /= m
      }
      joyKnob(x, y)
      api.current?.joy(Math.abs(x) < 0.12 ? 0 : x, Math.abs(y) < 0.12 ? 0 : y)
    },
    onPointerUp: () => {
      joyStart.current = null
      setJoyActive(false)
      joyKnob(0, 0)
      api.current?.joy(0, 0)
    },
  }

  const hallNow = halls[room]
  const progress = totalImages ? Math.min(1, loaded / totalImages) : 1

  if (failed) {
    return (
      <div className="m3d-loading">
        <div className="m3d-error">
          <Icon name="cube" size={34} />
          <p>{t.tour3d.error}</p>
          <Link href="/explore" className="btn primary">
            {t.tour3d.gallery}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div ref={rootRef} className={`m3d${selected ? ' card-open' : ''}`}>
      <div ref={mountRef} className="m3d-canvas" />
      <div className="m3d-vignette" />

      <div className={`m3d-loading${ready ? ' done' : ''}`} aria-hidden={ready}>
        <span className="brand mono">Mémoire 2046</span>
        <span className="spinner" />
        <span>{t.tour3d.loading}</span>
        <span className="bar">
          <i style={{ width: `${Math.round(progress * 100)}%` }} />
        </span>
      </div>

      {ready && progress < 1 && (
        <div className="m3d-progress" aria-hidden="true">
          <i style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}

      <div className="m3d-top">
        <div className="m3d-group">
          <Link href="/" className="pill" aria-label={t.tour3d.exit}>
            <Icon name="left" size={16} className="flip" />
            <span className="lbl">{t.tour3d.exit}</span>
          </Link>
          <button
            className="pill"
            style={{ '--a': hallNow.accent } as CSSProperties}
            onClick={() => setPanel((p) => !p)}
            aria-label={t.tour3d.rooms}
          >
            <span className="dot" style={{ background: hallNow.accent }} />
            <span className="mono">
              {t.tour3d.room} {hallNow.num}
            </span>
            <b>{tr(hallNow.name)}</b>
          </button>
        </div>
        <div className="m3d-group">
          <button className="round" onClick={() => setHelp((h) => !h)} aria-label={t.tour3d.help} aria-pressed={help}>
            <Icon name="help" size={19} />
          </button>
          <button className="round hide-m" onClick={() => setMap((m) => !m)} aria-label={t.tour3d.map} aria-pressed={map}>
            <Icon name="map" size={18} />
          </button>
          <ThemeButton className="round" />
          <SoundButton className="round" />
          <button className="round hide-m" onClick={toggleFs} aria-label={t.tour3d.fullscreen}>
            <Icon name="fullscreen" size={19} />
          </button>
        </div>
      </div>

      {ready && (
        <div key={toastKey} className="m3d-toast" style={{ '--a': hallNow.accent } as CSSProperties} aria-live="polite">
          <small className="mono">
            {t.tour3d.room} {hallNow.num}
          </small>
          <b>{tr(hallNow.name)}</b>
          <span>{tr(hallNow.tagline)}</span>
        </div>
      )}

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
            <li>{t.tour3d.c6}</li>
            <li>{t.tour3d.c5}</li>
            <li>{t.tour3d.c7}</li>
          </ul>
        </aside>
      )}

      {hover && <div className="m3d-hover">{hover}</div>}

      {map && !panel && (
        <aside className="m3d-map hide-m" aria-label={t.tour3d.map}>
          <div className="mh-head">
            <span className="mono">{t.tour3d.map}</span>
            <button className="round sm" onClick={() => setMap(false)} aria-label={t.nav.close}>
              <Icon name="close" size={14} />
            </button>
          </div>
          <svg width={MAP_W} height={MAP_H} viewBox={`-2 -2 ${MAP_W + 4} ${MAP_H + 4}`} style={{ direction: 'ltr' }}>
            {halls.map((h, i) => (
              <rect
                key={h.slug}
                className={`room${i === room ? ' on' : ''}`}
                x={mapX(zEdge(i))}
                y={0}
                width={ROOM * MAP_S}
                height={MAP_H}
                rx={3}
                onClick={() => {
                  setAuto(false)
                  api.current?.goRoom(i)
                }}
              >
                <title>{`${h.num} · ${tr(h.name)}`}</title>
              </rect>
            ))}
            {ORDERED.map((e, i) => {
              const ri = halls.findIndex((h) => h.slug === e.hall)
              const slot = SLOTS[i % PER_HALL]
              const z = roomCenter(ri) + slot.dz
              return (
                <circle
                  key={e.slug}
                  className="art-dot"
                  cx={mapX(z)}
                  cy={slot.side < 0 ? 2.5 : MAP_H - 2.5}
                  r={i === current ? 3.6 : 2.4}
                  fill={i === current ? 'var(--amber)' : hallOf(e.hall).accent}
                  onClick={() => {
                    setAuto(false)
                    focus(i)
                  }}
                >
                  <title>{`${e.year} · ${tr(e.title)}`}</title>
                </circle>
              )
            })}
            <g ref={markerRef}>
              <path className="me-cone" d="M0 0 L22 -11 A24 24 0 0 1 22 11 Z" />
              <path className="me" d="M6 0 L-4 -4.5 L-2 0 L-4 4.5 Z" />
            </g>
          </svg>
        </aside>
      )}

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
        <aside className="m3d-card" aria-live="polite">
          <button className="round sm mc-close" onClick={() => setCardOpen(false)} aria-label={t.nav.close}>
            <Icon name="close" size={15} />
          </button>
          <div className="mc-media">
            <Media e={selected} />
          </div>
          <div className="mc-body">
            <span className="kicker mono" style={{ '--a': hallOf(selected.hall).accent } as CSSProperties}>
              {selected.year} · {tr(hallOf(selected.hall).name)}
            </span>
            <h3>{tr(selected.title)}</h3>
            <p>{tr(selected.summary)}</p>
            <div className="mc-actions">
              <a className="btn primary sm" href={`/exhibits/${selected.slug}`} target="_blank" rel="noopener noreferrer">
                {t.tour3d.open}
                <Icon name="external" size={16} />
              </a>
            </div>
          </div>
        </aside>
      )}

      <div
        ref={joyRef}
        className={`m3d-joy${joyActive ? ' active' : ''}`}
        aria-label={t.tour3d.joystick}
        role="application"
        {...joyProps}
        onPointerCancel={joyProps.onPointerUp}
      >
        <i />
      </div>

      <div className="m3d-nav">
        <button className="round" onClick={() => step(-1)} aria-label={t.tour3d.prev}>
          <Icon name="left" size={18} className="flip" />
        </button>
        <button className="counter" onClick={() => setPanel((p) => !p)} aria-label={t.tour3d.rooms}>
          <Icon name="list" size={17} />
          <span className="mono">
            {current < 0 ? '––' : pad(current + 1)} / {N}
          </span>
        </button>
        <button className="round" onClick={() => step(1)} aria-label={t.tour3d.next}>
          <Icon name="right" size={18} className="flip" />
        </button>
        <button
          key={auto ? `a${current}` : 'off'}
          className={`pill auto${auto ? ' on auto-ring' : ''}`}
          onClick={toggleAuto}
          aria-pressed={auto}
          aria-label={auto ? t.tour3d.autoStop : t.tour3d.auto}
        >
          <Icon name={auto ? 'pause' : 'play'} size={16} />
          <span>{auto ? t.tour3d.autoStop : t.tour3d.auto}</span>
        </button>
      </div>
    </div>
  )
}
