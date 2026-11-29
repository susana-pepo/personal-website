/**
 * Pure pieces of the screenshot slider, kept apart from the component so they can be tested
 * without a DOM.
 */

/** A pixel of slack, as browsers can stop a scroll a fraction short of its end. */
const SLACK = 2

/** Whether the track is at its start and at its end (both: everything fits, nothing to slide). */
export function slideEnds(scrollLeft: number, clientWidth: number, scrollWidth: number) {
  return {
    start: scrollLeft <= SLACK,
    end: scrollLeft + clientWidth >= scrollWidth - SLACK,
  }
}

/**
 * Where to scroll for the next (dir 1) or previous (dir -1) screen, given each screen's left edge
 * in the track. Forward: the first screen starting past where the track is now; back: the last one
 * starting before it. Never past the track's end. Null when there is nowhere to go.
 */
export function nextSlideLeft(lefts: readonly number[], scrollLeft: number, maxScroll: number, dir: 1 | -1): number | null {
  if (lefts.length === 0) return null
  const base = lefts[0]!
  const at = lefts.map((l) => l - base)
  if (dir === 1) {
    if (scrollLeft >= maxScroll - SLACK) return null
    const next = at.find((l) => l > scrollLeft + SLACK)
    return next === undefined ? maxScroll : Math.min(next, maxScroll)
  }
  if (scrollLeft <= SLACK) return null
  const before = [...at].reverse().find((l) => l < scrollLeft - SLACK)
  return before ?? 0
}
