import { useLayoutEffect, useRef, type CSSProperties, type Ref, type RefObject } from 'react'
import type { AppEntry } from '../../../content/types'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { DESKTOP_QUERY } from '../bookshelf/layout'
import { AppIcon } from './AppIcon'
import { ScreenshotSlider } from './ScreenshotSlider'

/** The id of an app's row in the list; its page and heading take theirs from it. */
export const appRowId = (id: string) => `app-${id}`

interface AppPageProps {
  app: AppEntry
  backLabel: string
  onBack: () => void
  titleRef?: Ref<HTMLHeadingElement>
  /** While the page leaves, it can no longer be used. */
  inert?: boolean
}

/**
 * On desktop an app's page is read on one sheet, as the other pages are: the screens take the
 * height the rest of the page leaves (--fit-h on the page, in px), and apps.css caps it so they
 * stay in proportion. Phone screens stand beside the words, so the row they share is what is
 * measured; wide screens run above the words, so only the screens are. Not on phones and tablets,
 * where the page scrolls as before.
 */
function useFitScreens(rootRef: RefObject<HTMLElement | null>, beside: boolean) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  useLayoutEffect(() => {
    const root = rootRef.current
    const page = root?.closest<HTMLElement>('.panel__page')
    const body = root?.closest<HTMLElement>('.panel__body')
    const part = root?.querySelector<HTMLElement>(beside ? '.app-page__body' : '.app-slider')
    if (!root) return
    if (!desktop || !page || !body || !part) {
      root.style.removeProperty('--fit-h')
      return
    }
    const measure = () => {
      const rest = page.getBoundingClientRect().height - part.getBoundingClientRect().height
      root.style.setProperty('--fit-h', `${Math.max(0, Math.floor(body.clientHeight - rest))}px`)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(body)
    watch.observe(page)
    return () => watch.disconnect()
  }, [desktop, rootRef, beside])
}

/**
 * One app's page, in place of the list, as a store pushes a product page: the way back at the top
 * left, then the icon with the name and one quiet line of facts, the screens, and two short
 * paragraphs: the problem in full ink, then what I did. No headings over them; their order says it.
 * The name takes focus when the page opens (AppsSection moves it there). The icon is what travels
 * between the grid and the page; the parts marked data-fade arrive after it and leave before it.
 */
export function AppPage({ app, backLabel, onBack, titleRef, inert }: AppPageProps) {
  const id = appRowId(app.id)
  const rootRef = useRef<HTMLElement>(null)
  const first = app.screens[0]
  // Phone screens (taller than wide) stand beside the words on desktop; wide ones run above them.
  const beside = !!first && app.screens.every((screen) => screen.height > screen.width)
  useFitScreens(rootRef, beside)
  const shape = { '--screen-ar': first ? first.width / first.height : 0.5 } as CSSProperties
  return (
    <section
      ref={rootRef}
      id={`${id}-page`}
      className="app-page"
      data-screens={beside ? 'beside' : 'above'}
      style={shape}
      aria-labelledby={`${id}-title`}
      inert={inert || undefined}
    >
      <button type="button" className="app-page__back" data-fade="" onClick={onBack}>
        <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M9 2.5 4.5 7 9 11.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {backLabel}
      </button>
      <header className="app-page__head">
        <AppIcon kind={app.icon} src={app.iconSrc} size={72} />
        <div className="app-page__name" data-fade="">
          <h3 ref={titleRef} id={`${id}-title`} tabIndex={-1}>
            {app.title}
          </h3>
          <p className="app-page__facts">{app.facts}</p>
        </div>
      </header>
      <div className="app-page__body" data-fade="">
        {app.screens.length > 0 ? (
          <ScreenshotSlider screens={app.screens} label={`Screens of ${app.title}`} />
        ) : (
          import.meta.env.DEV && <p className="app-page__dev">Development only: screens for {app.title} still to come.</p>
        )}
        <div className="app-page__story">
          <p className="app-page__problem">{app.problem}</p>
          <p>{app.did}</p>
          {app.link && (
            <p>
              <a className="text-link" href={app.link.href} {...(app.link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {app.link.label}
                {app.link.href.startsWith('http') && (
                  <>
                    <span aria-hidden="true"> ↗</span>
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </>
                )}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
