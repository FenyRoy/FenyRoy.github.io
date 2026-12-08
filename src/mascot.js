const LINES = [
  'hi. i live here.',
  'ow. ok, that tickled.',
  'i only know CSS. and vibes.',
  'psst... try the Konami code.',
  'click the logo. five times. fast.',
  'have you checked the 404 page?',
  'zero frameworks went into me. just vanilla.',
  "my eyes follow you. it's a feature.",
  'works on my machine. i am the machine.',
  "it's not a bug, it's an easter egg.",
  'flutter or react native? yes.',
  'i asked for a backend. i got a speech bubble.',
  'i have memory now. no wait, that was the agents.',
  'git commit -m "poked the mascot"',
  'have you tried turning it off and on again?',
  'scroll down. the problems are the fun part.',
  '80 × 88 pixels of pure confidence.',
  'no cookies here. i checked twice.',
  'stop poking. ok, one more.',
  'i run at 60fps when nobody is watching.',
]

// A shuffled deck: every line once before any repeats, never the same one twice in a row.
let deck = []
function nextLine() {
  if (!deck.length) {
    const last = LINES.indexOf(nextLine.last)
    deck = LINES.map((_, i) => i).filter((i) => i !== last)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    if (last >= 0) deck.splice(1 + Math.floor(Math.random() * deck.length), 0, last)
  }
  return (nextLine.last = LINES[deck.shift()])
}
const MAX_PUPIL_OFFSET = 3.5

let say = () => {}
export const mascotSay = (text) => say(text)

export function initMascot() {
  const root = document.getElementById('mascot')
  const btn = document.getElementById('mascot-btn')
  const bubble = document.getElementById('bubble')
  const pupils = [document.getElementById('pupil-l'), document.getElementById('pupil-r')]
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

  btn.addEventListener('click', () => say(nextLine()))
}
