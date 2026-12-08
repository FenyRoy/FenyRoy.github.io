import './fonts.js'
import './style.css'
import { startRunner } from './games/runner.js'
import { initFlipText } from './flip.js'

initFlipText('.nf-main .display')

startRunner(
  document.getElementById('runner'),
  document.getElementById('runner-score'),
  document.getElementById('runner-best'),
)

// The 404 page is served from any URL depth, so link home via the configured base path.
document.getElementById('home').href = import.meta.env.BASE_URL
