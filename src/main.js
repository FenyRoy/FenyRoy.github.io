import './fonts.js'
import './style.css'
import { initMascot, mascotSay } from './mascot.js'
import { initReveal } from './reveal.js'
import { initNav, initCardGlow, initAccordions, initHeroGlow } from './ui.js'
import { initFlipText } from './flip.js'
import { onKonami } from './games/konami.js'
import { onLogoClicks } from './games/logoClicks.js'

initFlipText('.hero .display, .sec-head h2, .contact-title')
initReveal()
initNav()
initCardGlow()
initAccordions()
initHeroGlow()
initMascot()
onKonami(() => import('./games/snake.js').then((m) => m.openSnake()))
onLogoClicks(document.querySelector('.logo'), () => {
  mascotSay('bug alert! squash them all!')
  import('./games/bughunt.js').then((m) =>
    m.startBugHunt((score) => mascotSay(`squashed ${score} ${score === 1 ? 'bug' : 'bugs'}. not bad for a front-end dev.`)),
  )
})
