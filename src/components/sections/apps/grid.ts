/**
 * Arrow keys across the icon grid, in reading order: left and right step one app, up and down
 * one row (as many apps as there are columns), stopping at the ends rather than wrapping. Home
 * and End jump to the first and last app. Any other key returns null.
 */
export function gridIndexForKey(current: number, key: string, count: number, columns: number): number | null {
  if (count <= 0 || current < 0) return null
  const cols = Math.max(1, Math.floor(columns))
  const last = count - 1
  switch (key) {
    case 'ArrowRight':
      return Math.min(last, current + 1)
    case 'ArrowLeft':
      return Math.max(0, current - 1)
    case 'ArrowDown':
      return current + cols <= last ? current + cols : current
    case 'ArrowUp':
      return current - cols >= 0 ? current - cols : current
    case 'Home':
      return 0
    case 'End':
      return last
    default:
      return null
  }
}

/** How many tiles share the first row: the grid's column count as laid out right now. */
export function columnsOf(tops: readonly number[]): number {
  if (tops.length === 0) return 1
  const first = tops[0]!
  const n = tops.findIndex((t) => Math.abs(t - first) > 1)
  return n === -1 ? tops.length : n
}
