import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { content } from '../../content/content'
import { AppIcon } from './apps/AppIcon'
import { AppPage, appRowId } from './apps/AppPage'
import { columnsOf, gridIndexForKey } from './apps/grid'
import './apps/apps.css'

/** The nearest box around `el` that is set to scroll up and down (the panel's body). */
function scrollBox(el: Element | null): HTMLElement | null {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') return node
  }
  return null
}

/**
 * My apps, a little like a store. At rest: a grid of the apps' icons, large, each with its name
 * and a few words under it, so the icons lead and the words stay light (three across on a wide
 * sheet, two on a phone). Choosing one puts that app's page in the grid's place (AppPage), where
 * the problem and what I did are told; "‹ My apps" or Escape brings the grid back, where it was,
 * with focus on the app it came from. Only one Escape layer: the next Escape closes the panel.
 *
 * The list stays in the page, hidden, while an app is open, so its rows (and focus) come back as
 * they were; the panel's scroll is put back too.
 */
export default function AppsSection() {
  const { apps } = content
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [open, setOpen] = useState<string | null>(null)
  /** Set on the first change of view, so the panel's arrival cascade never replays. */
  const [moved, setMoved] = useState(false)
  const back = useRef<{ id: string; scroll: number } | null>(null)

  const openApp = (id: string) => {
    back.current = { id, scroll: scrollBox(rootRef.current)?.scrollTop ?? 0 }
    setMoved(true)
    setOpen(id)
  }

  const closeApp = useCallback(() => setOpen(null), [])

  // On the way in: the page starts at the top of the panel, its name focused. On the way out:
  // the panel's scroll as it was, and focus on the row.
  useLayoutEffect(() => {
    const box = scrollBox(rootRef.current)
    if (open) {
      if (box) box.scrollTop = 0
      titleRef.current?.focus({ preventScroll: true })
    } else if (back.current) {
      if (box) box.scrollTop = back.current.scroll
      listRef.current?.querySelector<HTMLButtonElement>(`#${appRowId(back.current.id)} button`)?.focus({ preventScroll: true })
      back.current = null
    }
  }, [open])

  // Escape goes back to the list first; only the next Escape closes the panel (as Work's tablet does).
  useEffect(() => {
    if (!open) return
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
  }, [open, closeApp])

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

  return (
    <div ref={rootRef} className="section section--folio apps" data-view={app ? 'app' : 'list'} data-moved={moved ? '' : undefined}>
      {!app && <p className="lede">{apps.intro}</p>}
      <ul
        ref={listRef}
        className="apps__list"
        role="list"
        aria-label={apps.label}
        hidden={!!app}
        onKeyDown={onRowsKeyDown}
      >
        {apps.items.map((a) => (
          <li key={a.id} id={appRowId(a.id)} className="apps__tile">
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
      {app && <AppPage key={app.id} app={app} backLabel={apps.backLabel} onBack={closeApp} titleRef={titleRef} />}
    </div>
  )
}
