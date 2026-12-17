// Immersive (depth-aware) enhancement for the existing CSS :target lightbox.
//
// - Gallery listings are untouched: nothing here runs GPU work or fetches depth
//   maps until a lightbox whose image carries `data-immersive-depth` is open.
// - One site-wide switch ("Immersive view", under the sidebar menu) chooses the
//   mode for every image; it is remembered in localStorage. Space toggles it
//   while a lightbox is open.
// - The original <img class="lightbox-image"> always stays in place. Immersive
//   mode overlays an <img-auto-parallax> exactly on top of it; Original mode
//   removes the overlay, so what you see is the untouched picture.
// - Desktop (hovering fine pointer): the image follows the pointer.
//   Phones / tablets: the image follows the device tilt (gyro). iOS asks for
//   motion access once, from a deliberate tap (opening an immersive image or
//   turning the switch on); if refused, the lightbox stays static.
// - The library (vendored, ONNX Runtime stubbed out) is imported on demand and
//   only ever receives precomputed `src-depth` maps: no model is downloaded.
// - Also adds keyboard/dialog behaviour the CSS lightbox lacks: Escape closes,
//   focus moves into the open lightbox, Tab stays inside it, focus returns to
//   the thumbnail on close.

const config = readConfig()
const STORAGE_KEY = 'immersive-viewer-mode'
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

let mode = preferredMode() // 'immersive' | 'original', site-wide
let openOverlay = null // the .lightbox-overlay currently :target-ed
let opener = null // element to give focus back to on close
let active = null // { img, host, link, stage, ro } for the open immersive image
let token = 0 // invalidates async work after navigation / close / mode change
let libraryPromise = null
let unsupported = false // set once the renderer reports it cannot run here
let gyroPermission = needsGyroPrompt() ? 'prompt' : 'not-required' // iOS only: 'prompt' | 'granted' | 'denied'
let switchButton = null

function readConfig() {
  try {
    return JSON.parse(document.getElementById('immersive-config').textContent)
  }
  catch {
    return { profiles: {}, library: '' }
  }
}

// ---------------------------------------------------------------- preferences

function storedMode() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  }
  catch {
    return null
  }
}

/** Default Immersive; Original under reduced motion unless Immersive was chosen. */
function preferredMode() {
  const stored = storedMode()
  if (stored === 'immersive')
    return stored
  if (stored === 'original' || reducedMotion.matches)
    return 'original'
  return 'immersive'
}

function rememberMode(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  }
  catch {}
}

/** Cheap feature test that creates no GPU context (safe on listing pages). */
function mayRender() {
  return !unsupported && window.isSecureContext
    && ('gpu' in navigator || 'WebGL2RenderingContext' in window)
}

function isTouch() {
  return !finePointer.matches
}

// --------------------------------------------------------------- gyro access

function needsGyroPrompt() {
  return typeof window.DeviceOrientationEvent !== 'undefined'
    && typeof window.DeviceOrientationEvent.requestPermission === 'function'
}

/**
 * iOS delivers orientation events only after a permission prompt, which must
 * be started synchronously inside a tap. Called from such taps only.
 */
function askGyro() {
  if (gyroPermission !== 'prompt' || !isTouch())
    return
  gyroPermission = 'pending'
  window.DeviceOrientationEvent.requestPermission().then(
    (result) => { gyroPermission = result === 'granted' ? 'granted' : 'denied' },
    () => { gyroPermission = 'denied' },
  ).then(() => {
    if (active)
      applyMode()
  })
}

function gyroUsable() {
  return gyroPermission === 'granted' || gyroPermission === 'not-required'
}

// ------------------------------------------------------------- global switch

function buildSwitch() {
  if (!document.querySelector('img.lightbox-image[data-immersive-depth]') || !mayRender())
    return
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'iap-switch'
  b.setAttribute('role', 'switch')
  b.innerHTML = '<span class="iap-switch-label">Immersive view</span><span class="iap-switch-track" aria-hidden="true"><span class="iap-switch-knob"></span></span>'
  b.title = 'Depth-aware lightbox: images follow the pointer, or the tilt of your phone'
  b.addEventListener('click', () => {
    const next = mode === 'immersive' ? 'original' : 'immersive'
    if (next === 'immersive')
      askGyro() // inside the tap, as iOS requires
    setMode(next, true)
  })
  const header = document.querySelector('#header .site-header')
  if (header)
    header.appendChild(b)
  else
    document.querySelector('.content_container')?.prepend(b)
  switchButton = b
  renderSwitch()
}

function renderSwitch() {
  if (!switchButton)
    return
  switchButton.setAttribute('aria-checked', String(mode === 'immersive'))
}

function setMode(next, persist) {
  mode = next
  if (persist)
    rememberMode(next)
  renderSwitch()
  applyMode()
}

// -------------------------------------------------------------- library load

function loadLibrary() {
  libraryPromise ??= import(config.library).then((mod) => {
    mod.defineImgAutoParallax()
    return mod
  })
  libraryPromise.catch(() => {
    libraryPromise = null
  })
  return libraryPromise
}

// ----------------------------------------------------------- lightbox events

function overlayFromHash() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (!id)
    return null
  const el = document.getElementById(id)
  return el && el.classList.contains('lightbox-overlay') ? el : null
}

function onHashChange() {
  const overlay = overlayFromHash()
  if (overlay === openOverlay)
    return
  if (overlay)
    open(overlay)
  else
    close()
}

/** Opening an immersive image on iOS is the deliberate tap that may ask for motion access. */
function onThumbnailClick(event) {
  if (mode !== 'immersive' || gyroPermission !== 'prompt')
    return
  const link = event.target.closest && event.target.closest('.masonry a[href^="#"], a.lightbox-prev, a.lightbox-next, .lightbox-popup .columns > a[href^="#"]')
  if (!link)
    return
  const overlay = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)))
  const img = overlay && overlay.classList.contains('lightbox-overlay')
    && overlay.nextElementSibling && overlay.nextElementSibling.querySelector('img.lightbox-image[data-immersive-depth]')
  if (img && mayRender())
    askGyro()
}

function open(overlay) {
  const wasOpen = !!openOverlay
  teardown()
  if (openOverlay)
    clearDialog(openOverlay.nextElementSibling)
  if (!wasOpen) {
    const id = overlay.id
    opener = document.querySelector(`.masonry a[href="#${CSS.escape(id)}"]`)
      || (document.activeElement !== document.body ? document.activeElement : null)
  }
  openOverlay = overlay
  const popup = overlay.nextElementSibling
  if (!popup || !popup.classList.contains('lightbox-popup'))
    return
  const img = popup.querySelector('img.lightbox-image')
  popup.setAttribute('role', 'dialog')
  popup.setAttribute('aria-modal', 'true')
  popup.setAttribute('aria-label', (img && img.alt) || 'Image viewer')
  popup.tabIndex = -1
  popup.focus({ preventScroll: true })
  if (img && img.dataset.immersiveDepth)
    setup(img)
}

function close() {
  teardown()
  if (openOverlay)
    clearDialog(openOverlay.nextElementSibling)
  openOverlay = null
  const target = opener
  opener = null
  if (target && document.contains(target))
    target.focus({ preventScroll: false })
}

function clearDialog(popup) {
  if (!popup)
    return
  popup.removeAttribute('role')
  popup.removeAttribute('aria-modal')
  popup.removeAttribute('aria-label')
  popup.removeAttribute('tabindex')
}

function onKeyDown(event) {
  if (!openOverlay || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
    return
  const popup = openOverlay.nextElementSibling
  if (event.key === 'Escape') {
    event.preventDefault()
    location.hash = 'close' // same as the existing × link
    return
  }
  if (event.key === 'Tab') {
    trapTab(event, popup)
    return
  }
  if ((event.key === ' ' || event.code === 'Space') && active && switchButton && !isInteractive(event.target)) {
    event.preventDefault()
    setMode(mode === 'immersive' ? 'original' : 'immersive', true)
  }
}

function isInteractive(el) {
  return !!(el && el.closest && el.closest('a[href], button, input, select, textarea, [contenteditable=""], [contenteditable="true"]'))
}

function trapTab(event, popup) {
  const items = [...popup.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
  if (!items.length)
    return
  const first = items[0]
  const last = items[items.length - 1]
  const current = document.activeElement
  if (event.shiftKey && (current === first || current === popup || !popup.contains(current))) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && (current === last || !popup.contains(current))) {
    event.preventDefault()
    first.focus()
  }
}

// ------------------------------------------------------------ immersive stage

function setup(img) {
  if (!window.isSecureContext)
    return
  const host = img.closest('.columns') || img.parentElement.parentElement
  host.classList.add('iap-host')
  active = {
    img,
    host,
    link: img.parentElement,
    stage: null,
    touch: isTouch(),
    ro: new ResizeObserver(() => sync()),
  }
  active.ro.observe(img)
  active.ro.observe(host)
  if (!img.complete)
    img.addEventListener('load', sync, { once: true })
  applyMode()
}

function teardown() {
  token++
  if (!active)
    return
  unmountStage()
  active.ro.disconnect()
  active.host.classList.remove('iap-host')
  active = null
}

/** Mount or remove the renderer for the open image to match the global mode. */
function applyMode() {
  if (!active)
    return
  const want = mode === 'immersive' && mayRender() && (!active.touch || gyroUsable())
  if (want)
    mountStage()
  else
    unmountStage()
}

function profileFor(img) {
  const profile = { ...(config.profiles[img.dataset.immersiveProfile] || {}) }
  if (img.dataset.immersiveOptions) {
    try {
      Object.assign(profile, JSON.parse(img.dataset.immersiveOptions))
    }
    catch {}
  }
  return profile
}

async function mountStage() {
  if (!active || active.stage)
    return
  const my = ++token
  const current = active
  let lib
  try {
    lib = await loadLibrary()
  }
  catch (error) {
    console.warn('[immersive] could not load the renderer; showing the original.', error)
    if (my === token && active === current)
      fallBack()
    return
  }
  if (my !== token || active !== current || mode !== 'immersive' || current.stage)
    return
  if (!lib.hasWebGpu() && !document.createElement('canvas').getContext('webgl2')) {
    unsupported = true
    fallBack()
    return
  }

  const { img } = current
  const stage = document.createElement('span')
  stage.className = 'iap-stage'
  stage.setAttribute('aria-hidden', 'true') // the original <img> stays the accessible image

  const el = document.createElement('img-auto-parallax')
  // Fixed behaviour for every gallery: pointer on desktop, tilt on touch
  // devices, no idle motion, never estimate depth live.
  el.setAttribute('trigger', current.touch ? 'gyro' : 'hover')
  el.setAttribute('idle', 'none')
  for (const [name, value] of Object.entries(profileFor(img))) {
    if (!['trigger', 'idle', 'model', 'src', 'src-depth', 'view', 'layer'].includes(name))
      el.setAttribute(name, String(value))
  }
  el.setAttribute('alt', '')
  el.setAttribute('src-depth', img.dataset.immersiveDepth)
  el.setAttribute('src', img.currentSrc || img.src)
  stage.appendChild(el)
  if (current.touch)
    stage.classList.add('is-tilt') // taps and long-presses reach the original <img>

  const protect = []
  if (img.dataset.immersiveProtect) {
    try {
      for (const rect of JSON.parse(img.dataset.immersiveProtect)) {
        const patch = document.createElement('span')
        patch.className = 'iap-protect'
        patch.style.backgroundImage = `url("${(img.currentSrc || img.src).replace(/"/g, '\\"')}")`
        stage.appendChild(patch)
        protect.push({ rect, patch })
      }
    }
    catch {}
  }

  el.addEventListener('parallax-ready', () => {
    if (current.stage && current.stage.el === el)
      stage.classList.add('is-ready')
  })
  el.addEventListener('parallax-error', (event) => {
    console.warn('[immersive] showing the original:', event.detail && event.detail.error)
    if (current.stage && current.stage.el === el) {
      if (event.detail && event.detail.state === 'unsupported')
        unsupported = true
      fallBack()
    }
  })

  current.stage = { root: stage, el, protect }
  current.link.appendChild(stage) // inside the image link: a click still goes to the next image
  sync()
}

function unmountStage() {
  if (!active || !active.stage)
    return
  active.stage.root.remove() // disconnectedCallback releases the GPU renderer and listeners
  active.stage = null
}

/** Show the original for this image without changing the visitor's preference. */
function fallBack() {
  unmountStage()
}

/** Keep the overlay exactly on the displayed original image. */
function sync() {
  if (!active || !active.stage)
    return
  const { img, host, stage } = active
  const hostRect = host.getBoundingClientRect()
  const r = img.getBoundingClientRect()
  if (!r.width || !r.height)
    return
  Object.assign(stage.root.style, {
    left: `${r.left - hostRect.left - host.clientLeft}px`,
    top: `${r.top - hostRect.top - host.clientTop}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  })
  for (const { rect: [x0, y0, x1, y1], patch } of stage.protect) {
    Object.assign(patch.style, {
      left: `${x0 * r.width}px`,
      top: `${y0 * r.height}px`,
      width: `${(x1 - x0) * r.width}px`,
      height: `${(y1 - y0) * r.height}px`,
      backgroundSize: `${r.width}px ${r.height}px`,
      backgroundPosition: `${-x0 * r.width}px ${-y0 * r.height}px`,
    })
  }
}

// ------------------------------------------------------------------- wiring

reducedMotion.addEventListener?.('change', () => {
  if (reducedMotion.matches && storedMode() !== 'immersive')
    setMode('original', false)
})
finePointer.addEventListener?.('change', () => {
  if (openOverlay)
    open(openOverlay)
})
buildSwitch()
document.addEventListener('click', onThumbnailClick, true)
window.addEventListener('hashchange', onHashChange)
window.addEventListener('resize', () => sync())
document.addEventListener('keydown', onKeyDown)
onHashChange() // deep link: page loaded with #<order>
