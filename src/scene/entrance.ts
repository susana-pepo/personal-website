import { CAT_MEDIA, OVERLAYS, ROOM_POSTER_SRC, WOMAN_MEDIA } from './layout'
import { WINDOW_VIEWS, WINDOW_VIEW_MASK, type TimeOfDay } from './windowViews'

/**
 * The page's entrance. Instead of each picture popping in as it happens to arrive, the room
 * is held back (the page shows its own calm background) until its pictures are decoded and
 * the fonts are ready, then revealed once, whole: the room with every object already in it
 * settles into view as one picture, then the header and the player rise in. A slow connection
 * never waits longer than ENTRANCE_MAX_WAIT_MS; anything still on its way fades in when it
 * arrives. Signalled by `data-entered` on the root element (CSS in HeroScene.css).
 */
export const ENTRANCE_MAX_WAIT_MS = 3500

/**
 * The entrance as one timeline, counted from the reveal (`data-entered`):
 *   0 ms      the room settles into view (room-in, 900 ms), the header and the player rise in
 *             just behind it (rise-in: Masthead.css, SiteFooter.css)
 *   550 ms    her greeting floats up, then her second line (HotspotSpeech.css, her timing)
 *   1300 ms   settled: the room's arrival is over, its animations start (`data-settled`)
 *   7550 ms   rested: her opening lines are over (`data-rested`); only now does the page do its
 *             heavy background work (painting the panel's glass for the genie, loading the
 *             sections), so nothing on the main thread can stall the entrance or her words
 * The greeting's and the discovery chip's CSS are paused until the reveal and run from it, so
 * no script has to fire on time for them to start on time.
 */
export const ENTRANCE = {
  /** Her greeting rises in this long after the reveal. */
  greetingAt: 550,
  /** Her greeting and her second line, together (3 s float, then the 4.6 s one 2.3 s in). */
  greetingFor: 7000,
  /** The room's arrival animations are over: the heavy animations may start. */
  settle: 1300,
} as const

/**
 * How long after the entrance the room counts as settled (its arrival animations have
 * finished): only then do the heavy animations start, so the graphics card never has to draw
 * the arrival and start every video and clip in the same moment. `data-settled` on the root.
 */
export const ENTRANCE_SETTLE_MS = ENTRANCE.settle

/** When her opening lines are over and the page may do its heavy background work. */
export const ENTRANCE_REST_MS = ENTRANCE.greetingAt + ENTRANCE.greetingFor

/** Every picture the first view of the room needs, once each. */
export function entranceImages(time: TimeOfDay): string[] {
  return [
    ...new Set([
      ROOM_POSTER_SRC,
      ...OVERLAYS.map((o) => o.src),
      WOMAN_MEDIA.chair,
      CAT_MEDIA.still,
      WINDOW_VIEWS[time].still,
      WINDOW_VIEW_MASK,
    ]),
  ]
}

/** Resolves once every picture is decoded and the fonts are ready, or after `maxMs`. */
export function sceneReady(srcs: readonly string[], maxMs: number): Promise<void> {
  const decode = (src: string) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    return img.decode().catch(() => {}) // a missing picture never holds the room back
  }
  const fonts = typeof document !== 'undefined' && document.fonts ? document.fonts.ready.then(() => {}) : Promise.resolve()
  return Promise.race([
    Promise.all([...srcs.map(decode), fonts]).then(() => {}),
    new Promise<void>((resolve) => window.setTimeout(resolve, maxMs)),
  ])
}

/**
 * Resolves once the browser is drawing frames steadily again (`calm` frames in a row, each
 * within `gapMs` of the last), or after `maxMs`. After the pictures are decoded the browser still
 * has to paint the whole room, unseen; a fade started before that is done would lose its first
 * frames to it and jump. Frames are slow to come while it paints, so steady frames mean it's done.
 */
export function framesSteady(calm = 3, gapMs = 34, maxMs = 900): Promise<void> {
  return new Promise((resolve) => {
    const until = performance.now() + maxMs
    let last = -1
    let run = 0
    const tick = (now: number) => {
      run = last >= 0 && now - last <= gapMs ? run + 1 : 0
      last = now
      if (run >= calm || now >= until) resolve()
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

const whenAttribute = (name: 'entered' | 'settled' | 'rested'): Promise<void> => {
  const root = document.documentElement
  if (root.dataset[name] !== undefined) return Promise.resolve()
  return new Promise((resolve) => {
    const watch = new MutationObserver(() => {
      if (root.dataset[name] === undefined) return
      watch.disconnect()
      resolve()
    })
    watch.observe(root, { attributes: true, attributeFilter: [`data-${name}`] })
  })
}

/** Resolves once the page has made its entrance (the room is being revealed). */
export const whenEntered = () => whenAttribute('entered')

/**
 * Resolves once the entrance has finished and the room is at rest. The heavy animations (the
 * woman's and the cat's clips, the coffee's steam, the window's loop, the room's video) wait
 * for it; until then each shows its still, which is its first frame, so the change can't be seen.
 */
export const whenSettled = () => whenAttribute('settled')

/**
 * Resolves once her opening lines are over (ENTRANCE_REST_MS after the entrance). Work that
 * blocks the main thread for a while (painting the panel's glass, loading the sections) waits
 * for it, so it never lands on the entrance or on her greeting.
 */
export const whenRested = () => whenAttribute('rested')
