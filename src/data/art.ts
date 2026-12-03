export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Shape {
  x: number
  y: number
  r: number
  o: number
  k: 0 | 1 | 2
}

/** Deterministic generative artwork (coordinates in a 160 x 100 space). */
export function makeArt(slug: string): { shapes: Shape[] } {
  const r = rng(hash(slug))
  const shapes: Shape[] = []
  for (let i = 0; i < 5; i++) shapes.push({ x: r() * 160, y: r() * 100, r: 30 + r() * 50, o: 0.25 + r() * 0.45, k: 0 })
  for (let i = 0; i < 7; i++) shapes.push({ x: 20 + r() * 120, y: 10 + r() * 80, r: 8 + r() * 45, o: 0.2 + r() * 0.4, k: 1 })
  for (let i = 0; i < 5; i++) shapes.push({ x: r() * 160, y: r() * 100, r: 20 + r() * 50, o: 0.15 + r() * 0.3, k: 2 })
  return { shapes }
}