const FLIP_MS = 1400

// Hovered letters in big headings flip over to an inverted back face, then flip back.
// Mouse users only: touch has no hover, and reduced motion skips it entirely.
export function initFlipText(selector) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  for (const el of document.querySelectorAll(selector)) {
    // Screen readers get the plain heading; the letter spans are hidden from them.
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim())
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const texts = []
    while (walker.nextNode()) texts.push(walker.currentNode)
    for (const t of texts) t.replaceWith(splitText(t.data))
  }

  document.addEventListener('pointerover', (e) => {
    const ch = e.target.closest?.('.ch')
    if (!ch) return
    ch.classList.add('on')
    clearTimeout(ch.flipTimer)
    ch.flipTimer = setTimeout(() => ch.classList.remove('on'), FLIP_MS)
  })
}

// Words stay unbreakable (inline-block letters would otherwise wrap mid-word);
// whitespace stays plain text so lines still break between words.
function splitText(text) {
  const frag = document.createDocumentFragment()
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue
    if (/^\s+$/.test(part)) {
      frag.append(part)
      continue
    }
    const word = document.createElement('span')
    word.className = 'w'
    word.setAttribute('aria-hidden', 'true')
    for (const c of part) {
      const ch = document.createElement('span')
      ch.className = 'ch'
      ch.dataset.c = c
      ch.textContent = c
      word.append(ch)
    }
    frag.append(word)
  }
  return frag
}
