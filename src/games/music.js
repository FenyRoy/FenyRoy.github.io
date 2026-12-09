// Tiny chiptune loops and sound effects, synthesized with Web Audio. No audio files.
const VOLUME = 0.07 // music
const SFX_VOLUME = 0.12
const KEY = 'music-muted'
// Tempo multiplier as a game speeds up: starts slow, ends fast (see setPace).
const SLOW = 0.75
const FAST = 1.25

// One tune per game, each with its own character. Every tune loops over 4 bars of
// 8 eighth notes. Per eighth note:
//   lead   – melody notes (MIDI, null = rest), or an arpeggio over the bar's chord
//   bass   – semitones above the bar's root (null = rest)
//   drums  – k kick, s snare, h hi-hat, - nothing
const TUNES = {
  // Snake: calm, minor, flowing arpeggios, no drums. Am · F · C · G
  snake: {
    bpm: 132,
    roots: [45, 41, 36, 43],
    chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
    arp: [0, 1, 2, 1, 2, 1, 0, 2],
    lead: { type: 'square', gain: 0.35, len: 0.9, octave: 12 },
    bass: [0, null, 0, null, 0, null, 0, null],
    drums: '--------',
  },
  // Bug hunt: fast and frantic. Buzzy stabs, octave-jumping bass, driving drums. Em · C · D · B
  bughunt: {
    bpm: 168,
    roots: [40, 36, 38, 35],
    chords: [[52, 55, 59], [52, 55, 60], [50, 54, 57], [51, 54, 59]],
    arp: [0, 0, 2, 0, 1, 0, 2, 1],
    lead: { type: 'sawtooth', gain: 0.18, len: 0.45, octave: 12 },
    bass: [0, 12, 0, 12, 0, 12, 0, 12],
    drums: 'khkhkhkh',
  },
  // Runner: bright, major, a real hummable melody over a walking bass and backbeat. C · G · Am · F
  runner: {
    bpm: 150,
    roots: [36, 43, 45, 41],
    melody: [
      72, null, 76, 79, 76, null, 72, 74,
      74, null, 71, 74, 79, null, 74, null,
      72, null, 76, 81, 79, null, 76, 72,
      77, null, 76, 72, 74, null, null, null,
    ],
    lead: { type: 'square', gain: 0.22, len: 0.85, octave: 0 },
    bass: [0, null, 7, null, 12, null, 7, null],
    drums: 'k-s-k-s-',
  },
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

let ctx, master, sfxOut, noiseBuf, timer, step, nextAt, btn, tune, pace
let muted = localStorage.getItem(KEY) === '1'

// Lazily set up the audio graph. Must first run inside a user gesture.
function audio() {
  ctx ??= new AudioContext()
  ctx.resume()
  if (!sfxOut) {
    sfxOut = ctx.createGain()
    sfxOut.gain.value = muted ? 0 : SFX_VOLUME
    sfxOut.connect(ctx.destination)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate) // 1s of white noise
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
}

// A tone, optionally sliding from `freq` to `to` over its length.
function tone(dest, type, freq, at, len, gain, to = freq) {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, at + len)
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.001, at + len)
  osc.connect(env).connect(dest)
  osc.start(at)
  osc.stop(at + len)
}

// A burst of filtered noise (drums, crunches).
function noise(dest, at, len, gain, filter, freq) {
  const src = ctx.createBufferSource()
  const f = ctx.createBiquadFilter()
  const env = ctx.createGain()
  src.buffer = noiseBuf
  f.type = filter
  f.frequency.value = freq
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.001, at + len)
  src.connect(f).connect(env).connect(dest)
  src.start(at)
  src.stop(at + len)
}

const DRUMS = {
  k: (at) => tone(master, 'sine', 150, at, 0.18, 1.4, 40),
  s: (at) => noise(master, at, 0.12, 0.7, 'bandpass', 1800),
  h: (at) => noise(master, at, 0.04, 0.35, 'highpass', 7000),
}

// Lookahead scheduler: queue notes ~120ms ahead so timer jitter never drifts the beat.
function schedule() {
  while (nextAt < ctx.currentTime + 0.12) {
    const STEP = 60 / (tune.bpm * (SLOW + (FAST - SLOW) * pace)) / 2 // eighth notes
    const { roots, chords, arp, melody, lead, bass, drums } = tune
    const bar = Math.floor(step / 8) % roots.length
    const i = step % 8
    const midi = melody ? melody[step % melody.length] : chords[bar][arp[i]]
    if (midi != null) tone(master, lead.type, hz(midi + lead.octave), nextAt, STEP * lead.len, lead.gain)
    if (bass[i] != null) tone(master, 'triangle', hz(roots[bar] + bass[i]), nextAt, STEP * 1.8, 0.9)
    DRUMS[drums[i]]?.(nextAt)
    step++
    nextAt += STEP
  }
}

const SFX = {
  // Snake hits a wall or itself: classic two-step "error" buzz, falling.
  crash: (t) => {
    tone(sfxOut, 'sawtooth', 330, t, 0.12, 0.9)
    tone(sfxOut, 'sawtooth', 220, t + 0.14, 0.45, 0.9, 70)
  },
  // Runner hits a bug: a crunchy thud.
  hit: (t) => {
    noise(sfxOut, t, 0.3, 1.2, 'lowpass', 1200)
    tone(sfxOut, 'square', 200, t, 0.35, 0.7, 45)
  },
  eat: (t) => tone(sfxOut, 'square', 660, t, 0.09, 0.6, 1320),
  jump: (t) => tone(sfxOut, 'square', 280, t, 0.14, 0.4, 620),
  squash: (t) => {
    noise(sfxOut, t, 0.07, 0.9, 'highpass', 2500)
    tone(sfxOut, 'square', 900, t, 0.08, 0.4, 180)
  },
  // Bug hunt over: quick rising fanfare.
  done: (t) => [72, 76, 79, 84].forEach((m, i) => tone(sfxOut, 'triangle', hz(m), t + i * 0.09, 0.22, 1)),
}

// How far into the game we are, 0..1. Speeds the music up from SLOW to FAST.
export function setPace(p) {
  pace = Math.min(1, Math.max(0, p))
}

export function sfx(name) {
  if (muted) return
  audio()
  SFX[name](ctx.currentTime + 0.01)
}

function render() {
  btn.textContent = muted ? '♪ sound off' : '♪ sound on'
  btn.setAttribute('aria-pressed', String(!muted))
}

function toggle() {
  muted = !muted
  localStorage.setItem(KEY, muted ? '1' : '0')
  master.gain.setTargetAtTime(muted ? 0 : VOLUME, ctx.currentTime, 0.05)
  sfxOut.gain.setTargetAtTime(muted ? 0 : SFX_VOLUME, ctx.currentTime, 0.05)
  render()
}

const onKey = (e) => {
  if (e.key === 'm' || e.key === 'M') toggle()
}

// Start must run inside a user gesture (browsers block audio otherwise).
// `parent` is where the mute button goes: a modal dialog makes everything outside it inert.
export function startMusic(name, parent = document.body) {
  if (timer) return
  tune = TUNES[name]
  pace = 0
  audio()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : VOLUME
  master.connect(ctx.destination)
  step = 0
  nextAt = ctx.currentTime + 0.05
  schedule()
  timer = setInterval(schedule, 25)

  btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'music-btn'
  btn.title = 'Toggle sound (M)'
  btn.addEventListener('click', toggle)
  render()
  parent.append(btn)
  addEventListener('keydown', onKey)
}

export function stopMusic() {
  if (!timer) return
  clearInterval(timer)
  timer = null
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
  const old = master
  setTimeout(() => old.disconnect(), 500)
  btn.remove()
  removeEventListener('keydown', onKey)
}
