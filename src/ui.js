// Highlight the nav link of the section currently in view.
export function initNav() {
  const links = new Map(
    [...document.querySelectorAll('.nav-links a')].map((a) => [a.getAttribute('href').slice(1), a]),
  )
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // The hero clears the highlight; other sections without a link keep the previous one.
        if (!e.isIntersecting || !(links.has(e.target.id) || e.target.id === 'top')) continue
        links.forEach((a) => a.classList.remove('active'))
        links.get(e.target.id)?.classList.add('active')
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  document.querySelectorAll('main section[id]').forEach((s) => io.observe(s))

  // In-page links scroll to their section without adding #section to the URL.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]')
    const target = a && document.getElementById(a.getAttribute('href').slice(1))
    if (!target) return
    e.preventDefault()
    target.scrollIntoView() // smooth via CSS scroll-behavior
    // Move focus too, as the native jump would (keeps the skip link useful).
    if (!target.matches('a, button, input, [tabindex]')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  })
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

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Accordion: only one case study open at a time, with smooth height animation
// (native <details> just snaps open and shut).
export function initAccordions() {
  const items = [...document.querySelectorAll('details.problem')].map((d) => {
    const summary = d.querySelector('summary')
    const body = d.querySelector('.p-body')
    let anim = null
    const isOpen = () => d.open && !d.classList.contains('closing')

    const close = () => {
      if (!isOpen()) return
      if (reducedMotion()) return void (d.open = false)
      const from = d.getBoundingClientRect().height // includes any in-flight animation
      anim?.cancel()
      d.classList.add('closing')
      anim = d.animate({ height: [`${from}px`, `${summary.offsetHeight}px`] }, { duration: 420, easing: EASE })
      anim.onfinish = () => {
        d.open = false
        d.classList.remove('closing')
        anim = null
      }
    }

    const open = () => {
      const from = d.getBoundingClientRect().height
      anim?.cancel()
      d.classList.remove('closing')
      d.open = true
      if (reducedMotion()) return
      anim = d.animate({ height: [`${from}px`, `${d.offsetHeight}px`] }, { duration: 520, easing: EASE })
      anim.onfinish = () => (anim = null)
      body.animate(
        { opacity: [0, 1], transform: ['translateY(10px)', 'none'] },
        { duration: 520, delay: 80, easing: EASE, fill: 'backwards' },
      )
    }

    return { summary, isOpen, open, close }
  })

  for (const item of items) {
    item.summary.addEventListener('click', (e) => {
      e.preventDefault()
      if (item.isOpen()) return item.close()
      for (const other of items) if (other !== item) other.close()
      item.open()
    })
  }
}

// Hero glow drifts toward the pointer, eased so it trails behind.
export function initHeroGlow() {
  const hero = document.querySelector('.hero')
  const glow = hero?.querySelector('.hero-glow')
  if (!glow || reducedMotion() || !matchMedia('(pointer: fine)').matches) return

  const FOLLOW = 0.08 // 0..1, higher = snappier
  let x = 0, y = 0, tx = 0, ty = 0, raf = null

  const tick = () => {
    x += (tx - x) * FOLLOW
    y += (ty - y) * FOLLOW
    glow.style.transform = `translate(${x}px, ${y}px)`
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : null
  }
  const go = () => (raf ??= requestAnimationFrame(tick))

  hero.addEventListener('pointermove', (e) => {
    const r = glow.getBoundingClientRect()
    // Offset from the glow's resting centre (rect minus the translate already applied).
    tx = e.clientX - (r.left + r.width / 2 - x)
    ty = e.clientY - (r.top + r.height / 2 - y)
    go()
  })
  hero.addEventListener('pointerleave', () => {
    tx = ty = 0
    go()
  })
}
