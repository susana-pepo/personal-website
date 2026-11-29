import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { content } from '../../content/content'
import { cssToken, prefersReducedMotion } from '../../lib/motion'
import { AppIcon } from './apps/AppIcon'
import { AppPage, appRowId } from './apps/AppPage'
import { columnsOf, gridIndexForKey } from './apps/grid'
import { MOVE, placeOver, type Box } from './work/desktop'
import './apps/apps.css'

/** The nearest box around `el` that is set to scroll up and down (the panel's body). */
function scrollBox(el: Element | null): HTMLElement | null {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') return node
  }
  return null
}

const boxOf = (el: Element | null | undefined): Box | null => {
  if (!el) return null
  const { left, top, width, height } = el.getBoundingClientRect()
  return { left, top, width, height }
}

const opacityOf = (el: Element | null | undefined, fallback: number) => {
  if (!el) return fallback
  const n = parseFloat(getComputedStyle(el).opacity)
  return Number.isNaN(n) ? fallback : n
}

/** Between the page's parts as they arrive, one after another (ms). */
const STAGGER = 45

/**
 * Grid: the apps' icons. Opening: one icon travels from its tile to the top of its page. Page:
 * that app alone. Closing: the icon travels back into its tile.
 */
type Phase = 'grid' | 'opening' | 'page' | 'closing'

/** Where a move starts, read from the screen just before it. */
interface Start {
  /** Where the travelling icon is now (its tile, or wherever an interrupted move left it). */
  icon: Box | null
  home: number
  words: number
  /** The stage's top on screen before the change, to hold what leaves where it was. */
  stageTop: number
}

/**
 * My apps, a little like a store. At rest: a grid of the apps' icons, large, each with its name
 * and a few words under it. Choosing one opens its page in the grid's place, as Work's tablet
 * does: the icon itself travels from its tile up into the page's header while the rest of the
 * grid fades, and the page's parts (the way back, the name, the screens and the story) arrive
 * one after another as it lands. "‹ My apps" or Escape sends it back: the words leave first, the
 * icon travels home into its tile and the grid returns around it, where it was, with focus on
 * that app. Only one Escape layer: the next Escape closes the panel.
 *
 * Only transform and opacity move, through the Web Animations API, so a move can be cut short
 * from wherever it is. The grid stays in the page while an app is open, so its tiles (and focus)
 * come back as they were; the panel's scroll is put back too. With reduced motion nothing
 * travels: the two views crossfade.
 */
export default function AppsSection() {
  const { apps } = content
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const homeRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  /** The app whose page is up (or on its way in or out). */
  const [open, setOpen] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('grid')
  /** Set on the first change of view, so the panel's arrival cascade never replays. */
  const [moved, setMoved] = useState(false)
  const back = useRef<{ id: string; scroll: number } | null>(null)
  const start = useRef<Start | null>(null)
  const moving = useRef<Animation[]>([])
  /** Counts moves, so a move that was cut short never finishes the one after it. */
  const move = useRef(0)

  const tileIcon = (id: string) => listRef.current?.querySelector(`#${appRowId(id)} .app-icon`)
  const pageIcon = () => pageRef.current?.querySelector('.app-page__head .app-icon')
  const pageFades = () => Array.from(pageRef.current?.querySelectorAll<HTMLElement>('[data-fade]') ?? [])
  const stageTop = () => stageRef.current?.getBoundingClientRect().top ?? 0

  const stop = () => {
    for (const a of moving.current) a.cancel()
    moving.current = []
  }

  const openApp = (id: string) => {
    if (phase === 'opening' || phase === 'page') return
    // Cut short a way back: from where its icon is now if it is this app, else from the tile.
    const same = phase === 'closing' && open === id
    start.current = {
      icon: boxOf(same ? pageIcon() : tileIcon(id)),
      home: phase === 'closing' ? opacityOf(homeRef.current, 1) : 1,
      words: same ? opacityOf(pageFades()[0], 0) : 0,
      stageTop: stageTop(),
    }
    if (phase !== 'closing') back.current = { id, scroll: scrollBox(rootRef.current)?.scrollTop ?? 0 }
    else if (back.current) back.current.id = id
    stop()
    move.current += 1
    setMoved(true)
    setOpen(id)
    setPhase('opening')
  }

  const closeApp = useCallback(() => {
    if (phase !== 'opening' && phase !== 'page') return
    start.current = {
      icon: boxOf(pageIcon()),
      // A hidden grid reads as opaque, so on a page that has landed it starts from nothing.
      home: phase === 'page' ? 0 : opacityOf(homeRef.current, 1),
      words: opacityOf(pageFades()[0], 1),
      stageTop: stageTop(),
    }
    stop()
    move.current += 1
    setPhase('closing')
  }, [phase])

  // Each change of phase starts its move from what start.current recorded.
  useLayoutEffect(() => {
    const from = start.current
    start.current = null
    const home = homeRef.current
    const page = pageRef.current
    const box = scrollBox(rootRef.current)
    const token = move.current
    const reduce = prefersReducedMotion()
    const drawer = cssToken('--ease-drawer', 'cubic-bezier(0.32, 0.72, 0, 1)')
    const easeOut = cssToken('--ease-out', 'cubic-bezier(0.23, 1, 0.32, 1)')
    const settle = (next: () => void) => {
      Promise.all(moving.current.map((a) => a.finished)).then(
        () => {
          if (move.current === token) next()
        },
        () => {},
      )
    }

    if (phase === 'opening' && from && home && page) {
      // The page starts at the top of the sheet, its name focused.
      if (box && box.scrollTop > 0 && (stageRef.current?.getBoundingClientRect().top ?? 0) < box.getBoundingClientRect().top) {
        // Instantly, never the sheet's smooth scroll: the icon's landing place must hold still.
        box.scrollTo({ top: 0, behavior: 'instant' })
      }
      titleRef.current?.focus({ preventScroll: true })
      // The title steps aside for the page's own way back; the grid is held where it was while it fades.
      const shift = from.stageTop - stageTop()
      const anims: Animation[] = []
      if (reduce) {
        anims.push(home.animate([{ opacity: from.home }, { opacity: 0 }], { duration: MOVE.fade, easing: 'ease', fill: 'forwards' }))
        anims.push(page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MOVE.fade, easing: 'ease', fill: 'backwards' }))
      } else {
        const icon = pageIcon()
        const land = boxOf(icon)
        if (icon && land && from.icon) {
          anims.push(icon.animate([{ transform: placeOver(land, from.icon) }, { transform: 'none' }], { duration: MOVE.travel, easing: drawer }))
        }
        anims.push(
          home.animate(
            [
              { opacity: from.home, transform: `translateY(${shift}px)` },
              { opacity: 0, transform: `translateY(${shift}px) scale(0.985)` },
            ],
            { duration: MOVE.rowsOut + 60, easing: easeOut, fill: 'forwards' },
          ),
        )
        pageFades().forEach((el, k) => {
          anims.push(
            el.animate(
              [
                { opacity: from.words, transform: `translateY(${from.words > 0 ? 0 : 10}px)` },
                { opacity: 1, transform: 'none' },
              ],
              { delay: MOVE.wordsIn.delay + k * STAGGER, duration: MOVE.wordsIn.duration + 60, easing: easeOut, fill: 'backwards' },
            ),
          )
        })
      }
      moving.current = anims
      settle(() => setPhase('page'))
      return
    }

    if (phase === 'closing' && from && home && page && open) {
      // The sheet's scroll as it was, the title back, and focus on the tile at once, so a
      // keyboard is never left on a page that is leaving.
      if (box && back.current) box.scrollTo({ top: back.current.scroll, behavior: 'instant' })
      listRef.current?.querySelector<HTMLButtonElement>(`#${appRowId(open)} button`)?.focus({ preventScroll: true })
      const shift = from.stageTop - stageTop()
      const header = rootRef.current?.closest('.panel__page')?.querySelector<HTMLElement>(':scope > .panel__header')
      const anims: Animation[] = []
      if (reduce) {
        anims.push(page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MOVE.fade, easing: 'ease', fill: 'forwards' }))
        anims.push(home.animate([{ opacity: from.home }, { opacity: 1 }], { duration: MOVE.fade, easing: 'ease' }))
        if (header) anims.push(header.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MOVE.fade, easing: 'ease' }))
      } else {
        const icon = pageIcon()
        const at = boxOf(icon)
        const target = boxOf(tileIcon(open))
        if (icon && at && target) {
          // Held at the tile until the page is taken away, so it never springs back for a frame.
          anims.push(
            icon.animate(
              [
                { transform: from.icon ? placeOver(at, from.icon) : 'none' },
                { transform: placeOver(at, target) },
              ],
              { duration: MOVE.back, easing: drawer, fill: 'forwards' },
            ),
          )
        }
        // The words leave first, held where they were while the sheet settles under them.
        pageFades().forEach((el) => {
          anims.push(
            el.animate(
              [
                { opacity: from.words, transform: `translateY(${shift}px)` },
                { opacity: 0, transform: `translateY(${shift - 6}px)` },
              ],
              { duration: MOVE.wordsOut + 40, easing: easeOut, fill: 'forwards' },
            ),
          )
        })
        anims.push(
          home.animate(
            [
              { opacity: from.home, transform: 'scale(0.985)' },
              { opacity: 1, transform: 'none' },
            ],
            { ...MOVE.rowsIn, duration: MOVE.rowsIn.duration + 60, easing: easeOut, fill: 'backwards' },
          ),
        )
        if (header) {
          anims.push(header.animate([{ opacity: 0 }, { opacity: 1 }], { ...MOVE.rowsIn, easing: easeOut, fill: 'backwards' }))
        }
      }
      moving.current = anims
      settle(() => {
        back.current = null
        setOpen(null)
        setPhase('grid')
      })
      return
    }

    // The way back has landed: the page is gone, so its held frames go too.
    if (phase === 'grid' || phase === 'page') stop()
    // Only a change of phase starts a move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // A move still running when the section leaves is let go.
  useEffect(() => stop, [])

  // Escape goes back to the grid first; only the next Escape closes the panel (as Work's tablet does).
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'page') return
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      event.stopPropagation()
      closeApp()
    }
    const dialog = rootRef.current?.closest('dialog')
    const onCancel = (event: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      closeApp()
    }
    document.addEventListener('keydown', onKeyDown, true)
    dialog?.addEventListener('cancel', onCancel, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      dialog?.removeEventListener('cancel', onCancel, true)
    }
  }, [phase, closeApp])

  // Arrow keys move across the grid (up and down by a row); Home and End jump.
  const onRowsKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('.apps__open') ?? [])
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    if (current < 0) return
    const columns = columnsOf(buttons.map((b) => b.offsetTop))
    const next = gridIndexForKey(current, event.key, buttons.length, columns)
    if (next === null) return
    event.preventDefault()
    buttons[next]?.focus()
  }

  const app = apps.items.find((a) => a.id === open)
  const away = phase === 'opening' || phase === 'page'
  const shown = !!app && phase !== 'grid'

  return (
    <div
      ref={rootRef}
      className="section section--folio apps"
      data-view={away ? 'app' : 'list'}
      data-phase={phase}
      data-moved={moved ? '' : undefined}
    >
      <div ref={stageRef} className="apps__stage">
        <div
          ref={homeRef}
          className="apps__home"
          hidden={phase === 'page'}
          aria-hidden={away || undefined}
          inert={away || undefined}
        >
          <p className="lede">{apps.intro}</p>
          <ul ref={listRef} className="apps__list" role="list" aria-label={apps.label} onKeyDown={onRowsKeyDown}>
            {apps.items.map((a) => (
              <li
                key={a.id}
                id={appRowId(a.id)}
                className="apps__tile"
                // While its icon is on the move, the tile's own copy steps aside.
                data-source={open === a.id && phase !== 'grid' ? '' : undefined}
              >
                <button
                  type="button"
                  className="apps__open"
                  aria-labelledby={`${appRowId(a.id)}-name`}
                  aria-describedby={`${appRowId(a.id)}-tagline`}
                  onClick={() => openApp(a.id)}
                >
                  <AppIcon kind={a.icon} src={a.iconSrc} size={112} />
                  <span id={`${appRowId(a.id)}-name`} className="apps__name">
                    {a.title}
                  </span>
                  <span id={`${appRowId(a.id)}-tagline`} className="apps__tagline">
                    {a.tagline}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {shown && app && (
          <div ref={pageRef} className="apps__page">
            <AppPage
              key={app.id}
              app={app}
              backLabel={apps.backLabel}
              onBack={closeApp}
              titleRef={titleRef}
              inert={phase === 'closing'}
            />
          </div>
        )}
      </div>
    </div>
  )
}
