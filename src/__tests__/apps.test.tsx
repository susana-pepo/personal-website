import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AppsSection from '../components/sections/AppsSection'
import { AppPage, appRowId } from '../components/sections/apps/AppPage'
import { ScreenshotSlider } from '../components/sections/apps/ScreenshotSlider'
import { nextSlideLeft, slideEnds } from '../components/sections/apps/slider'
import { columnsOf, gridIndexForKey } from '../components/sections/apps/grid'
import { content } from '../content/content'
import type { AppEntry } from '../content/types'

const { apps } = content
const noop = () => {}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')

describe('My apps at rest: a grid of icons', () => {
  const html = renderToStaticMarkup(createElement(AppsSection))

  it('lists every app as one row in a labelled list, in order', () => {
    expect(html).toContain(`<ul class="apps__list" role="list" aria-label="${apps.label}">`)
    const rows = html.match(/<li id="([^"]+)" class="apps__tile"/g) ?? []
    expect(rows).toHaveLength(apps.items.length)
    apps.items.forEach((app, k) => expect(rows[k]).toContain(`id="${appRowId(app.id)}"`))
  })

  it('makes each tile one button named by the app and described by its tagline, the icon first', () => {
    const buttons = html.match(/<button type="button" class="apps__open"[\s\S]*?<\/button>/g) ?? []
    expect(buttons).toHaveLength(apps.items.length)
    apps.items.forEach((app, k) => {
      const id = appRowId(app.id)
      expect(buttons[k]).toContain(`aria-labelledby="${id}-name"`)
      expect(buttons[k]).toContain(`aria-describedby="${id}-tagline"`)
      expect(buttons[k]).toContain(esc(app.title))
      expect(buttons[k]).toContain(esc(app.tagline))
      expect(buttons[k]).not.toContain(esc(app.problem))
      expect(buttons[k]!.indexOf('app-icon')).toBeLessThan(buttons[k]!.indexOf(esc(app.title)))
    })
  })

  it('shows no page until an app is chosen', () => {
    expect(html).not.toContain('class="app-page"')
  })
})

describe('the copy', () => {
  it('keeps each tagline to a few words, each problem to one short sentence and every story to a few', () => {
    for (const app of apps.items) {
      expect(app.tagline.split(/\s+/).length, app.id).toBeLessThanOrEqual(8)
      expect(app.problem.split(/\s+/).length, app.id).toBeLessThanOrEqual(25)
      expect(app.did.split(/\s+/).length, app.id).toBeLessThanOrEqual(45)
      expect(app.facts.split(' · '), app.id).toHaveLength(3)
    }
  })

  it('links only to Contact or to public pages over https', () => {
    for (const app of apps.items) if (app.link) expect(app.link.href).toMatch(/^(#contact|https:\/\/)/)
  })

  it('names each screen and gives its real size', () => {
    for (const app of apps.items)
      for (const s of app.screens) {
        expect(s.alt.length, s.src).toBeGreaterThan(8)
        expect(s.width > 0 && s.height > 0, s.src).toBe(true)
      }
  })
})

describe('one app’s page', () => {
  const app: AppEntry = {
    ...apps.items[0]!,
    screens: [
      { src: '/media/apps/test/01.webp', alt: 'The widget on the home screen', width: 1080, height: 2340 },
      { src: '/media/apps/test/02.webp', alt: 'Tonight’s score', width: 1080, height: 2340, video: { mp4: '/media/apps/test/02.mp4' } },
    ],
    link: { label: 'Ask me for access', href: '#contact' },
  }
  const html = renderToStaticMarkup(createElement(AppPage, { app, backLabel: apps.backLabel, onBack: noop }))
  const id = appRowId(app.id)

  it('is a region named by the app, whose name can take focus', () => {
    expect(html).toMatch(new RegExp(`<section id="${id}-page" class="app-page"[^>]* aria-labelledby="${id}-title">`))
    expect(html).toContain(`<h3 id="${id}-title" tabindex="-1">${esc(app.title)}</h3>`)
  })

  it('sets phone screens beside the words on desktop, and wide screens above them', () => {
    // these sample screens are taller than wide
    expect(html).toContain('data-screens="beside"')
    const wide = { ...app, screens: app.screens.map((s) => ({ ...s, width: s.height, height: s.width })) }
    const wideHtml = renderToStaticMarkup(createElement(AppPage, { app: wide, backLabel: apps.backLabel, onBack: noop }))
    expect(wideHtml).toContain('data-screens="above"')
  })

  it('starts with the way back, then the name and facts, the screens, then the problem and what I did', () => {
    const at = (s: string) => html.indexOf(s)
    expect(at('app-page__back')).toBeGreaterThan(-1)
    expect(at('app-page__back')).toBeLessThan(at(`<h3 id="${id}-title"`))
    expect(at(esc(app.facts))).toBeLessThan(at('app-slider'))
    expect(at('app-slider')).toBeLessThan(at(esc(app.problem)))
    expect(at(esc(app.problem))).toBeLessThan(at(esc(app.did)))
    expect(html).toContain(`>${apps.backLabel}</button>`)
  })

  it('has no headings over the story and no counts', () => {
    expect(html.match(/<h[1-6]/g)).toHaveLength(1)
    expect(html.replace(/<[^>]*>/g, ' ')).not.toMatch(/\d+\s*\/\s*\d+/)
  })

  it('links Contact in the same tab', () => {
    expect(html).toContain('<a class="text-link" href="#contact">Ask me for access</a>')
  })
})

describe('the screens', () => {
  const screens = [
    { src: '/a.webp', alt: 'First screen of the app', width: 1080, height: 2340 },
    { src: '/b.webp', alt: 'Second screen of the app', width: 1080, height: 2340, video: { mp4: '/b.mp4', webm: '/b.webm' } },
    { src: '/c.webp', alt: 'A wide screen of the app', width: 1600, height: 1000 },
  ]
  const html = renderToStaticMarkup(createElement(ScreenshotSlider, { screens, label: 'Screens of Test' }))

  it('keeps its own sideways gestures, so a swipe there never turns the panel', () => {
    expect(html).toContain('data-own-swipe=""')
  })

  it('is a labelled list of named screens, each sized before it loads', () => {
    expect(html).toContain('aria-label="Screens of Test"')
    expect(html.match(/class="app-slider__slide"/g)).toHaveLength(3)
    expect(html).toContain('alt="First screen of the app"')
    expect(html).toContain('width="1080" height="2340"')
    expect(html).toContain('data-shape="wide"')
  })

  it('plays a clip muted, looped and inline, with its still as the poster, loading nothing up front', () => {
    expect(html).toMatch(/<video[^>]*poster="\/b\.webp"[^>]*>/)
    expect(html).toMatch(/<video[^>]*preload="none"/)
    expect(html).toMatch(/<video[^>]*loop=""/)
    expect(html).toMatch(/<video[^>]*playsInline=""|<video[^>]*playsinline=""/)
    expect(html).toContain('aria-label="Second screen of the app"')
  })

  it('has two named chevrons', () => {
    expect(html).toContain('aria-label="Previous screen"')
    expect(html).toContain('aria-label="Next screen"')
  })

  it('renders nothing without screens', () => {
    expect(renderToStaticMarkup(createElement(ScreenshotSlider, { screens: [], label: 'x' }))).toBe('')
  })
})

describe('slideEnds and nextSlideLeft', () => {
  it('knows the ends, with a pixel of slack', () => {
    expect(slideEnds(0, 300, 900)).toEqual({ start: true, end: false })
    expect(slideEnds(599, 300, 900)).toEqual({ start: false, end: true })
    expect(slideEnds(0, 300, 300)).toEqual({ start: true, end: true })
  })

  it('goes to the next screen, never past the end', () => {
    const lefts = [0, 180, 360, 540]
    expect(nextSlideLeft(lefts, 0, 400, 1)).toBe(180)
    expect(nextSlideLeft(lefts, 180, 400, 1)).toBe(360)
    expect(nextSlideLeft(lefts, 360, 400, 1)).toBe(400)
    expect(nextSlideLeft(lefts, 400, 400, 1)).toBeNull()
  })

  it('goes back to the screen before, and stops at the start', () => {
    const lefts = [0, 180, 360, 540]
    expect(nextSlideLeft(lefts, 400, 400, -1)).toBe(360)
    expect(nextSlideLeft(lefts, 180, 400, -1)).toBe(0)
    expect(nextSlideLeft(lefts, 0, 400, -1)).toBeNull()
  })

  it('measures from the first screen, wherever the track starts', () => {
    expect(nextSlideLeft([20, 200, 380], 0, 300, 1)).toBe(180)
  })
})

describe('gridIndexForKey and columnsOf', () => {
  it('steps left and right one app, up and down one row, stopping at the ends', () => {
    expect(gridIndexForKey(0, 'ArrowRight', 6, 3)).toBe(1)
    expect(gridIndexForKey(0, 'ArrowLeft', 6, 3)).toBe(0)
    expect(gridIndexForKey(1, 'ArrowDown', 6, 3)).toBe(4)
    expect(gridIndexForKey(4, 'ArrowDown', 6, 3)).toBe(4)
    expect(gridIndexForKey(4, 'ArrowUp', 6, 3)).toBe(1)
    expect(gridIndexForKey(1, 'ArrowUp', 6, 3)).toBe(1)
    expect(gridIndexForKey(3, 'ArrowDown', 6, 2)).toBe(5)
    expect(gridIndexForKey(2, 'Home', 6, 3)).toBe(0)
    expect(gridIndexForKey(2, 'End', 6, 3)).toBe(5)
    expect(gridIndexForKey(2, 'Enter', 6, 3)).toBeNull()
  })

  it('counts the columns from the tiles in the first row', () => {
    expect(columnsOf([0, 0, 0, 200, 200, 200])).toBe(3)
    expect(columnsOf([0, 0, 180, 180, 360, 360])).toBe(2)
    expect(columnsOf([0, 0.5, 0])).toBe(3)
    expect(columnsOf([])).toBe(1)
  })
})
