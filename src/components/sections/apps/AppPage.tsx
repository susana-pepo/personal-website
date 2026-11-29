import type { Ref } from 'react'
import type { AppEntry } from '../../../content/types'
import { AppIcon } from './AppIcon'
import { ScreenshotSlider } from './ScreenshotSlider'

/** The id of an app's row in the list; its page and heading take theirs from it. */
export const appRowId = (id: string) => `app-${id}`

interface AppPageProps {
  app: AppEntry
  backLabel: string
  onBack: () => void
  titleRef?: Ref<HTMLHeadingElement>
}

/**
 * One app's page, in place of the list, as a store pushes a product page: the way back at the top
 * left, then the icon with the name and one quiet line of facts, the screens, and two short
 * paragraphs: the problem in full ink, then what I did. No headings over them; their order says it.
 * The name takes focus when the page opens (AppsSection moves it there).
 */
export function AppPage({ app, backLabel, onBack, titleRef }: AppPageProps) {
  const id = appRowId(app.id)
  return (
    <section id={`${id}-page`} className="app-page" aria-labelledby={`${id}-title`}>
      <button type="button" className="app-page__back" onClick={onBack}>
        <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M9 2.5 4.5 7 9 11.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {backLabel}
      </button>
      <header className="app-page__head">
        <AppIcon kind={app.icon} src={app.iconSrc} size={72} />
        <div className="app-page__name">
          <h3 ref={titleRef} id={`${id}-title`} tabIndex={-1}>
            {app.title}
          </h3>
          <p className="app-page__facts">{app.facts}</p>
        </div>
      </header>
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
    </section>
  )
}
