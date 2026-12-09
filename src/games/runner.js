import { setPace, sfx, startMusic, stopMusic } from './music.js'

const W = 640
const H = 180
const GROUND = 150
const GRAVITY = 0.6
const JUMP_V = -10.5
const PLAYER = { x: 50, size: 28 }
const START_SPEED = 3.5
const MAX_SPEED = 12
const RAMP_FRAMES = 45 * 60 // reach MAX_SPEED after ~45s of play

export function startRunner(canvas, scoreEl, bestEl) {
  const ctx = canvas.getContext('2d')
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  let y, vy, obstacles, speed, score, nextSpawn, state, best, played, last

  const reset = () => {
    y = GROUND - PLAYER.size
    vy = 0
    obstacles = []
    speed = START_SPEED
    score = 0
    played = 0
    nextSpawn = 60
    state = 'ready' // ready | running | over
  }

  const jump = () => {
    if (state === 'over') reset()
    if (state === 'ready') {
      state = 'running'
      startMusic('runner')
    }
    if (y >= GROUND - PLAYER.size) {
      vy = JUMP_V
      sfx('jump')
    }
  }

  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'ArrowUp') {
      e.preventDefault()
      jump()
    }
  })
  canvas.addEventListener('pointerdown', jump)

  // dt = elapsed time in 60fps frames, so speed is the same on 60Hz and 120Hz screens.
  function update(dt) {
    vy += GRAVITY * dt
    y = Math.min(y + vy * dt, GROUND - PLAYER.size)
    if (y === GROUND - PLAYER.size) vy = 0

    played += dt
    speed = START_SPEED + (MAX_SPEED - START_SPEED) * Math.min(1, played / RAMP_FRAMES)
    setPace(played / RAMP_FRAMES)
    // Spawn gaps are constant in time, so every jump stays clearable as speed grows.
    if ((nextSpawn -= dt) <= 0) {
      const h = 22 + Math.random() * 22
      obstacles.push({ x: W, w: 14 + Math.random() * 10, h })
      nextSpawn = 45 + Math.random() * 45
    }
    for (const o of obstacles) o.x -= speed * dt
    obstacles = obstacles.filter((o) => o.x + o.w > 0)

    score += (speed / 5) * dt
    scoreEl.textContent = Math.floor(score)

    const hit = obstacles.some(
      (o) =>
        PLAYER.x + PLAYER.size - 4 > o.x &&
        PLAYER.x + 4 < o.x + o.w &&
        y + PLAYER.size - 2 > GROUND - o.h,
    )
    if (hit) {
      state = 'over'
      stopMusic()
      sfx('hit')
      best = Math.max(best, Math.floor(score))
      bestEl.textContent = best
    }
  }

  function draw() {
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fillRect(0, GROUND, W, 2)

    // mascot
    ctx.fillStyle = '#181818'
    ctx.strokeStyle = accent
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(PLAYER.x, y, PLAYER.size, PLAYER.size, 7)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#f1efe9'
    ctx.fillRect(PLAYER.x + 7, y + 9, 5, 7)
    ctx.fillRect(PLAYER.x + 17, y + 9, 5, 7)

    // bugs
    ctx.fillStyle = '#ff6b8a'
    for (const o of obstacles) ctx.fillRect(o.x, GROUND - o.h, o.w, o.h)

    if (state !== 'running') {
      ctx.fillStyle = '#f1efe9'
      ctx.font = '15px "Geist Mono Variable", ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(state === 'over' ? 'caught! jump to retry' : 'jump to start', W / 2, 80)
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / (1000 / 60), 3)
    last = now
    if (state === 'running') update(dt)
    draw()
    requestAnimationFrame(frame)
  }

  best = 0
  reset()
  requestAnimationFrame((t) => {
    last = t
    frame(t)
  })
}
