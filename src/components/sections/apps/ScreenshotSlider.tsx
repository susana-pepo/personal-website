import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { AppScreen } from '../../../content/types'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { nextSlideLeft, slideEnds } from './slider'

const REDUCE = '(prefers-reduced-motion: reduce)'

/**
 * An app's screens, side by side as in a store: a native sideways scroller that snaps to each
 * screen, the next one peeking in at the column's edge. A mouse gets two round chevrons (44px,
 * pointer devices only); a finger swipes; the keyboard has one stop and moves with the arrows.
 *
 * The track carries data-own-swipe, so the panel never takes a sideways drag that starts on it
 * (usePanelGestures): at either end a swipe simply stops, rather than turning the section.
 *
 * A clip plays muted and looped only while it is in view, and never with reduced motion: then
 * its poster stands still in its place.
 */
export function ScreenshotSlider({ screens, label }: { screens: readonly AppScreen[]; label: string }) {
  const track = useRef<HTMLUListElement>(null)
  const [ends, setEnds] = useState({ start: true, end: true })
  const reduce = useMediaQuery(REDUCE)

  const sync = useCallback(() => {
    const el = track.current
    if (el) setEnds(slideEnds(el.scrollLeft, el.clientWidth, el.scrollWidth))
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    sync()
    const watch = new ResizeObserver(sync)
    watch.observe(el)
    el.addEventListener('scroll', sync, { passive: true })
    return () => {
      watch.disconnect()
      el.removeEventListener('scroll', sync)
    }
  }, [sync])

  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const lefts = Array.from(el.children, (li) => (li as HTMLElement).offsetLeft)
    const left = nextSlideLeft(lefts, el.scrollLeft, el.scrollWidth - el.clientWidth, dir)
    if (left !== null) el.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      go(event.key === 'ArrowRight' ? 1 : -1)
    }
  }

  if (screens.length === 0) return null
  const still = ends.start && ends.end

  return (
    <div className="app-slider" data-still={still ? '' : undefined}>
      <ul
        ref={track}
        className="app-slider__track"
        role="list"
        aria-label={label}
        tabIndex={still ? undefined : 0}
        onKeyDown={onKeyDown}
        data-own-swipe=""
      >
        {screens.map((screen) => (
          <li
            key={screen.src}
            className="app-slider__slide"
            data-shape={screen.width > screen.height ? 'wide' : 'tall'}
            style={{ '--ar': `${screen.width} / ${screen.height}` } as CSSProperties}
          >
            <Slide screen={screen} reduce={reduce} />
          </li>
        ))}
      </ul>
      <button type="button" className="app-slider__go" data-dir="back" aria-label="Previous screen" disabled={ends.start} onClick={() => go(-1)}>
        <Chevron dir="back" />
      </button>
      <button type="button" className="app-slider__go" data-dir="next" aria-label="Next screen" disabled={ends.end} onClick={() => go(1)}>
        <Chevron dir="next" />
      </button>
    </div>
  )
}

function Slide({ screen, reduce }: { screen: AppScreen; reduce: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const clip = screen.video && !reduce ? screen.video : null

  // A clip plays only while at least half of it is in view.
  useEffect(() => {
    const el = video.current
    if (!el) return
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void el.play().catch(() => undefined)
        else el.pause()
      },
      { threshold: 0.5 },
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [clip])

  if (clip) {
    return (
      <video
        ref={video}
        className="app-slider__media"
        poster={screen.src}
        width={screen.width}
        height={screen.height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={screen.alt}
      >
        {clip.webm && <source src={clip.webm} type="video/webm" />}
        {clip.mp4 && <source src={clip.mp4} type="video/mp4" />}
      </video>
    )
  }
  return (
    <img
      className="app-slider__media"
      src={screen.src}
      alt={screen.alt}
      width={screen.width}
      height={screen.height}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

function Chevron({ dir }: { dir: 'back' | 'next' }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d={dir === 'back' ? 'M9 2.5 4.5 7 9 11.5' : 'M5 2.5 9.5 7 5 11.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
