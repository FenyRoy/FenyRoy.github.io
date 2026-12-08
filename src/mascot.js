const LINES = [
  'hi. i live here.',
  'ow. ok, that tickled.',
  'i only know CSS. and vibes.',
  'psst... try the Konami code.',
  'click the logo. five times. fast.',
  'have you checked the 404 page?',
]
const MAX_PUPIL_OFFSET = 3.5

let say = () => {}
export const mascotSay = (text) => say(text)

export function initMascot() {
  const root = document.getElementById('mascot')
  const btn = document.getElementById('mascot-btn')
  const bubble = document.getElementById('bubble')
  const pupils = [document.getElementById('pupil-l'), document.getElementById('pupil-r')]
  let line = 0
  let hideTimer

  // Eyes follow the pointer.
  addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy) || 1
    const k = Math.min(MAX_PUPIL_OFFSET, d / 40) / d
    for (const p of pupils) p.style.transform = `translate(${dx * k}px, ${dy * k}px)`
  })

  // Hop and show a speech bubble for a few seconds.
  say = (text) => {
    bubble.textContent = text
    bubble.hidden = false
    root.classList.remove('hop')
    void root.offsetWidth // restart the animation
    root.classList.add('hop')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => (bubble.hidden = true), 3000)
  }

  btn.addEventListener('click', () => say(LINES[line++ % LINES.length]))
}
