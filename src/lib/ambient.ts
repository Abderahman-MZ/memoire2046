'use client'

/**
 * Ambient score for the museum, synthesised live with the Web Audio API
 * (no audio files, no licences, works offline).
 *
 *   pad      slow four-chord progression (Am9 → Fmaj7♯11 → Cmaj9 → G6/9),
 *            detuned voices through a breathing low-pass filter
 *   bells    sparse, soft mallet notes from the current chord, mostly reverb
 *   bass     a quiet root note under each chord
 *   air      a whisper of filtered noise, like the room tone of a large hall
 *   reverb   a generated 5 s impulse response (a big stone gallery)
 *
 * A module-level singleton, so the music keeps playing across page changes
 * (including the 3D tour) and every button shows the same state.
 */

type Listener = (on: boolean) => void

const CHORDS: { bass: number; pad: number[]; bells: number[] }[] = [
  // Am9
  { bass: 45, pad: [57, 60, 64, 67, 71], bells: [69, 72, 76, 79, 83, 81] },
  // Fmaj7#11
  { bass: 41, pad: [53, 57, 60, 64, 71], bells: [69, 72, 76, 77, 81, 83] },
  // Cmaj9
  { bass: 48, pad: [55, 59, 62, 64, 67], bells: [67, 71, 74, 76, 79, 83] },
  // G6/9
  { bass: 43, pad: [55, 59, 62, 64, 69], bells: [67, 69, 71, 74, 76, 79] },
]
const CHORD_SECONDS = 11
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

let ctx: AudioContext | null = null
let master: GainNode | null = null
let timers: number[] = []
let stopFns: (() => void)[] = []
let on = false
const listeners = new Set<Listener>()

function emit() {
  listeners.forEach((l) => l(on))
}

function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
  }
  return buf
}

function start() {
  const Ctor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return false
  const c = new Ctor()
  ctx = c
  const now = c.currentTime

  master = c.createGain()
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(0.55, now + 3)
  const comp = c.createDynamicsCompressor()
  comp.threshold.value = -18
  comp.ratio.value = 3
  master.connect(comp).connect(c.destination)

  const reverb = c.createConvolver()
  reverb.buffer = impulse(c, 5, 2.6)
  const wet = c.createGain()
  wet.gain.value = 0.85
  reverb.connect(wet).connect(master)
  const dry = c.createGain()
  dry.gain.value = 0.5
  dry.connect(master)

  // Pad bus: low-pass that slowly breathes
  const padBus = c.createGain()
  padBus.gain.value = 0.11
  const padLp = c.createBiquadFilter()
  padLp.type = 'lowpass'
  padLp.frequency.value = 900
  padLp.Q.value = 0.4
  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  lfo.frequency.value = 0.045
  lfoGain.gain.value = 420
  lfo.connect(lfoGain).connect(padLp.frequency)
  lfo.start()
  padBus.connect(padLp)
  padLp.connect(dry)
  padLp.connect(reverb)

  // Room tone
  const noiseBuf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)
  const nd = noiseBuf.getChannelData(0)
  let last = 0
  for (let i = 0; i < nd.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    nd[i] = last * 3.5
  }
  const noise = c.createBufferSource()
  noise.buffer = noiseBuf
  noise.loop = true
  const nf = c.createBiquadFilter()
  nf.type = 'bandpass'
  nf.frequency.value = 380
  nf.Q.value = 0.6
  const ng = c.createGain()
  ng.gain.value = 0.05
  noise.connect(nf).connect(ng).connect(reverb)
  noise.start()

  stopFns.push(() => {
    lfo.stop()
    noise.stop()
  })

  const playChord = (i: number, t: number) => {
    const ch = CHORDS[i % CHORDS.length]
    const len = CHORD_SECONDS + 4
    const voices: OscillatorNode[] = []
    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(1, t + 3.5)
    env.gain.setValueAtTime(1, t + CHORD_SECONDS)
    env.gain.exponentialRampToValueAtTime(0.0001, t + len)
    env.connect(padBus)
    ch.pad.forEach((n, k) => {
      for (const det of [-6, 6]) {
        const o = c.createOscillator()
        o.type = k % 2 ? 'triangle' : 'sawtooth'
        o.frequency.value = hz(n)
        o.detune.value = det + (Math.random() - 0.5) * 3
        const g = c.createGain()
        g.gain.value = (o.type === 'sawtooth' ? 0.08 : 0.22) / (1 + k * 0.25)
        o.connect(g).connect(env)
        o.start(t)
        o.stop(t + len + 0.1)
        voices.push(o)
      }
    })
    // Bass
    const b = c.createOscillator()
    b.type = 'sine'
    b.frequency.value = hz(ch.bass)
    const bg = c.createGain()
    bg.gain.setValueAtTime(0.0001, t)
    bg.gain.exponentialRampToValueAtTime(0.16, t + 3)
    bg.gain.setValueAtTime(0.16, t + CHORD_SECONDS)
    bg.gain.exponentialRampToValueAtTime(0.0001, t + len)
    b.connect(bg).connect(dry)
    b.start(t)
    b.stop(t + len + 0.1)
  }

  const bell = (midi: number, t: number, vel: number) => {
    const f = hz(midi)
    const out = c.createGain()
    out.gain.setValueAtTime(0.0001, t)
    out.gain.exponentialRampToValueAtTime(vel, t + 0.012)
    out.gain.exponentialRampToValueAtTime(0.0001, t + 4.2)
    const pan = c.createStereoPanner?.()
    if (pan) {
      pan.pan.value = (Math.random() - 0.5) * 0.9
      out.connect(pan)
      pan.connect(reverb)
      pan.connect(dry)
    } else {
      out.connect(reverb)
    }
    ;[
      [1, 1],
      [2.0, 0.22],
      [3.01, 0.07],
      [4.2, 0.03],
    ].forEach(([mult, amp]) => {
      const o = c.createOscillator()
      o.type = 'sine'
      o.frequency.value = f * mult
      const g = c.createGain()
      g.gain.value = amp
      o.connect(g).connect(out)
      o.start(t)
      o.stop(t + 4.3)
    })
  }

  // Scheduler: one chord every CHORD_SECONDS, a few bells inside it
  let chordIndex = 0
  let nextChord = now + 0.1
  const schedule = () => {
    if (!ctx) return
    while (nextChord < c.currentTime + 1.5) {
      playChord(chordIndex, nextChord)
      const ch = CHORDS[chordIndex % CHORDS.length]
      const count = 2 + Math.floor(Math.random() * 3)
      for (let k = 0; k < count; k++) {
        const bt = nextChord + 1.5 + Math.random() * (CHORD_SECONDS - 2)
        const note = ch.bells[Math.floor(Math.random() * ch.bells.length)]
        bell(note, bt, 0.05 + Math.random() * 0.04)
        if (Math.random() < 0.3) bell(note + 12, bt + 0.32, 0.025)
      }
      chordIndex++
      nextChord += CHORD_SECONDS
    }
    timers = [window.setTimeout(schedule, 500)]
  }
  schedule()

  const onVis = () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  }
  document.addEventListener('visibilitychange', onVis)
  stopFns.push(() => document.removeEventListener('visibilitychange', onVis))
  return true
}

function stop() {
  const c = ctx
  const m = master
  timers.forEach((t) => window.clearTimeout(t))
  timers = []
  const fns = stopFns
  stopFns = []
  ctx = null
  master = null
  if (!c || !m) return
  m.gain.cancelScheduledValues(c.currentTime)
  m.gain.setTargetAtTime(0.0001, c.currentTime, 0.4)
  window.setTimeout(() => {
    fns.forEach((f) => {
      try {
        f()
      } catch {}
    })
    void c.close()
  }, 1600)
}

export const ambient = {
  get on() {
    return on
  },
  toggle() {
    if (on) {
      stop()
      on = false
    } else {
      on = start()
    }
    emit()
  },
  subscribe(l: Listener) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}
