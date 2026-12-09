import { setPace, sfx, startMusic, stopMusic } from './music.js'

const CELLS = 20
const SIZE = 16
const TICK_MS = 110
const SCORE_FOR_MAX_PACE = 25 // snake never speeds up, so the music builds with the score
const DIRS = {
  ArrowUp: [0, -1], w: [0, -1],
  ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0],
}

let dialog

function build() {
  dialog = document.createElement('dialog')
  dialog.className = 'game'
  dialog.innerHTML = `
    <p class="game-title">snake <span id="snake-score">0</span></p>
    <canvas width="${CELLS * SIZE}" height="${CELLS * SIZE}"></canvas>
    <p class="game-hint">arrows / WASD / swipe · Enter to restart · M to mute · Esc to close</p>`
  document.body.append(dialog)
  return dialog
}

export function openSnake() {
  const d = dialog ?? build()
  if (d.open) return
  d.showModal()

  const ctx = d.querySelector('canvas').getContext('2d')
  const scoreEl = d.querySelector('#snake-score')
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
  let snake, dir, queued, food, score, over, timer

  const spawnFood = () => {
    do food = [Math.floor(Math.random() * CELLS), Math.floor(Math.random() * CELLS)]
    while (snake.some(([x, y]) => x === food[0] && y === food[1]))
  }

  const reset = () => {
    snake = [[10, 10], [9, 10], [8, 10]]
    dir = queued = [1, 0]
    score = 0
    over = false
    scoreEl.textContent = 0
    spawnFood()
    startMusic('snake', d)
    clearInterval(timer)
    timer = null
  }

  const turn = (next) => {
    // No 180° reversal into yourself.
    if (next[0] !== -dir[0] || next[1] !== -dir[1]) queued = next
    if (!timer && !over) timer = setInterval(tick, TICK_MS) // first move starts the game
  }

  function tick() {
    dir = queued
    const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]]
    const hit = head[0] < 0 || head[1] < 0 || head[0] >= CELLS || head[1] >= CELLS ||
      snake.some(([x, y]) => x === head[0] && y === head[1])
    if (hit) {
      over = true
      stopMusic()
      sfx('crash')
      clearInterval(timer)
      timer = null
      draw()
      return
    }
    snake.unshift(head)
    if (head[0] === food[0] && head[1] === food[1]) {
      scoreEl.textContent = ++score
      sfx('eat')
      setPace(score / SCORE_FOR_MAX_PACE)
      spawnFood()
    } else {
      snake.pop()
    }
    draw()
  }

  function draw() {
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, CELLS * SIZE, CELLS * SIZE)
    ctx.fillStyle = '#ff6b8a'
    ctx.fillRect(food[0] * SIZE + 2, food[1] * SIZE + 2, SIZE - 4, SIZE - 4)
    ctx.fillStyle = accent
    for (const [x, y] of snake) ctx.fillRect(x * SIZE + 1, y * SIZE + 1, SIZE - 2, SIZE - 2)
    if (over) {
      ctx.fillStyle = 'rgba(0,0,0,.7)'
      ctx.fillRect(0, 0, CELLS * SIZE, CELLS * SIZE)
      ctx.fillStyle = '#fff'
      ctx.font = '15px "Geist Mono Variable", ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(`game over · ${score}`, (CELLS * SIZE) / 2, (CELLS * SIZE) / 2)
      ctx.fillText('Enter to retry', (CELLS * SIZE) / 2, (CELLS * SIZE) / 2 + 24)
    }
  }

  let touch
  const ac = new AbortController()
  const { signal } = ac
  addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (DIRS[k]) {
      e.preventDefault()
      turn(DIRS[k])
    } else if (k === 'Enter' && over) reset()
  }, { signal })
  d.addEventListener('touchstart', (e) => { touch = e.touches[0] }, { signal, passive: true })
  d.addEventListener('touchend', (e) => {
    if (!touch) return
    const dx = e.changedTouches[0].clientX - touch.clientX
    const dy = e.changedTouches[0].clientY - touch.clientY
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])
  }, { signal, passive: true })
  d.addEventListener('close', () => { clearInterval(timer); ac.abort(); stopMusic() }, { once: true })

  reset()
  draw()
}
