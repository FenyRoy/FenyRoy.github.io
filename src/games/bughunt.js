import { setPace, sfx, startMusic, stopMusic } from './music.js'

const DURATION_MS = 20000
// Starts gentle, ramps up over the round.
const SPAWN_MS = [1100, 380] // [start, end] delay between bugs
const LIFE_MS = [2400, 1000] // [start, end] how long a bug stays
const MARGIN = 56

const lerp = ([from, to], p) => from + (to - from) * p
let running = false

// Squash as many bugs as you can. Calls onDone(score) at the end.
export function startBugHunt(onDone) {
  if (running) return
  running = true
  startMusic('bughunt')

  let score = 0
  const start = Date.now()
  const hud = document.createElement('div')
  hud.className = 'bug-hud'
  hud.setAttribute('role', 'status')
  document.body.append(hud)

  const renderHud = () => {
    const left = Math.max(0, Math.ceil((DURATION_MS - (Date.now() - start)) / 1000))
    hud.textContent = `bugs squashed ${score} · ${left}s`
  }
  renderHud()

  const progress = () => Math.min(1, (Date.now() - start) / DURATION_MS)

  const spawn = () => {
    const bug = document.createElement('button')
    bug.type = 'button'
    bug.className = 'bug'
    bug.textContent = '🐞'
    bug.setAttribute('aria-label', 'Squash bug')
    bug.style.left = `${MARGIN + Math.random() * (innerWidth - MARGIN * 2)}px`
    bug.style.top = `${MARGIN + Math.random() * (innerHeight - MARGIN * 2)}px`
    bug.addEventListener('click', () => {
      score++
      sfx('squash')
      bug.remove()
      renderHud()
    })
    document.body.append(bug)
    setTimeout(() => bug.remove(), lerp(LIFE_MS, progress()))
  }

  let spawner
  const next = () => {
    spawn()
    spawner = setTimeout(next, lerp(SPAWN_MS, progress()))
  }
  next()

  const clock = setInterval(() => {
    renderHud()
    setPace(progress())
  }, 250)
  setTimeout(() => {
    clearTimeout(spawner)
    clearInterval(clock)
    hud.remove()
    document.querySelectorAll('.bug').forEach((b) => b.remove())
    running = false
    stopMusic()
    sfx('done')
    onDone(score)
  }, DURATION_MS)
}
