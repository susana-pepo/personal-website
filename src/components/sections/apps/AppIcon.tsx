import type { CSSProperties, ReactNode } from 'react'
import type { AppIconKind } from '../../../content/types'

/**
 * Each app's colours, from the app itself: Sleep's night (#221D3F) with its dusty pink, Wardrobe's
 * lamp-lit room and vermilion mark, Apartment studio's paper and navy. Cycle's, Habits' and
 * Sideryus' are stand-ins until their own launcher icons replace them (AppEntry.iconSrc).
 */
const ICONS: Record<AppIconKind, { ground: string; glyph: ReactNode }> = {
  sleep: {
    ground: '#221D3F',
    glyph: (
      <>
        <path d="M12 32V16l6 5h12l6-5v16a12 9 0 0 1-24 0Z" fill="oklch(0.82 0.05 60)" />
        <path d="M17 26q2.5 2 5 0M26 26q2.5 2 5 0" stroke="#3a2a22" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M36 8h5l-5 5h5" stroke="oklch(0.86 0.06 350)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  cycle: {
    ground: '#3a2b2f',
    glyph: (
      <>
        <circle cx="24" cy="24" r="11" fill="none" stroke="oklch(0.92 0.02 20 / 0.28)" strokeWidth="4" />
        <path d="M24 13a11 11 0 0 1 10.5 7.5" fill="none" stroke="oklch(0.76 0.1 15)" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  wardrobe: {
    ground: '#24211e',
    glyph: (
      <>
        <path d="M24 13a3.5 3.5 0 1 1 3.5 3.5v3" fill="none" stroke="#E4673F" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M24 20 12 30h24Z" fill="none" stroke="#E4673F" strokeWidth="2.4" strokeLinejoin="round" />
      </>
    ),
  },
  almanac: {
    ground: 'oklch(0.27 0.04 262)',
    glyph: (
      <>
        <path d="M28 31a10 10 0 1 1-8-12 8 8 0 0 0 8 12Z" fill="oklch(0.9 0.02 250)" />
        <path d="m34 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="oklch(0.95 0.01 250)" />
      </>
    ),
  },
  plan: {
    ground: '#f6f3ee',
    glyph: (
      <>
        <path d="M13 14h22v20H13Zm11 0v13m-11-1h6" fill="none" stroke="#2f4a6d" strokeWidth="2.4" />
        <rect x="27" y="17" width="5" height="5" rx="1" fill="#6b4a33" />
      </>
    ),
  },
  habits: {
    ground: 'oklch(0.95 0.008 85)',
    glyph: (
      <>
        {[12, 20, 28].map((x) => (
          <circle key={x} cx={x} cy="24" r="3" fill="none" stroke="oklch(0.5 0.06 160)" strokeWidth="1.6" />
        ))}
        <circle cx="36" cy="24" r="4" fill="oklch(0.22 0.01 45)" />
      </>
    ),
  },
}

/**
 * An app's icon in the store's rounded square: its own launcher icon when given, else a drawn glyph.
 * Decorative. `size` is its usual size (--icon-size); a layout may let it grow or shrink with its cell.
 */
export function AppIcon({ kind, src, size }: { kind: AppIconKind; src?: string; size: number }) {
  return (
    <span className="app-icon" style={{ '--icon-size': `${size}px` } as CSSProperties} aria-hidden="true">
      {src ? (
        <img src={src} alt="" width={size} height={size} draggable={false} />
      ) : (
        <svg viewBox="0 0 48 48" focusable="false">
          <rect width="48" height="48" fill={ICONS[kind].ground} />
          {ICONS[kind].glyph}
        </svg>
      )}
    </span>
  )
}
