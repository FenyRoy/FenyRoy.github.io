// Fade sections in as they scroll into view. CSS leaves them visible unless JS marks the page.
export function initReveal() {
  const items = document.querySelectorAll('.reveal')
  if (!('IntersectionObserver' in window)) return

  document.documentElement.classList.add('js-reveal')
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    },
    { threshold: 0.15 },
  )
  items.forEach((el) => io.observe(el))
}
