const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

// Calls onUnlock when the Konami code is typed.
export function onKonami(onUnlock) {
  let i = 0
  addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (key !== CODE[i]) {
      i = key === CODE[0] ? 1 : 0
      return
    }
    if (++i === CODE.length) {
      i = 0
      onUnlock()
    }
  })
}
