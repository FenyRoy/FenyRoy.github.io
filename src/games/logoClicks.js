const CLICKS = 5
const WINDOW_MS = 2000

// Calls onUnlock when the logo is clicked CLICKS times within WINDOW_MS.
export function onLogoClicks(logo, onUnlock) {
  let times = []
  logo.addEventListener('click', () => {
    const now = Date.now()
    times = [...times.filter((t) => now - t < WINDOW_MS), now]
    if (times.length >= CLICKS) {
      times = []
      onUnlock()
    }
  })
}
