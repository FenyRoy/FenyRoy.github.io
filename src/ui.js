// Highlight the nav link of the section currently in view.
export function initNav() {
  const links = new Map(
    [...document.querySelectorAll('.nav-links a')].map((a) => [a.getAttribute('href').slice(1), a]),
  )
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // Sections without a nav link (hero, education) keep the previous highlight.
        if (!e.isIntersecting || !links.has(e.target.id)) continue
        links.forEach((a) => a.classList.remove('active'))
        links.get(e.target.id).classList.add('active')
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  document.querySelectorAll('main section[id]').forEach((s) => io.observe(s))
}

// Soft glow that follows the pointer inside each card.
export function initCardGlow() {
  for (const card of document.querySelectorAll('.card')) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
  }
}
