import { useId, type CSSProperties, type ReactNode } from "react";
import { safeId } from "../../books/defs";
import { GROUND, P, SHADOW, type ThumbKind } from "./palette";
import "./work-thumbs.css";

/**
 * Drawn thumbnails for the Work grid: each piece of work as a small object seen
 * from above, lying on a room-coloured surface, lit from the lamp on the right
 * so shadows fall down and to the left. No text inside the drawings; the
 * caption beside them carries the words. Decorative, so hidden from screen readers.
 *
 * Each has one small motion, played once when its tile is hovered or focused
 * (see work-thumbs.css). Nothing loops.
 */
export function WorkThumb({ kind }: { kind: ThumbKind }) {
  const id = safeId(useId());
  const Drawing = DRAWINGS[kind];
  return (
    <svg
      className="wthumb"
      data-kind={kind}
      viewBox="0 0 320 240"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter
          id={`${id}-shadow`}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-soft`} x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}-tight`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.14  0 0 0 0 0.1  0 0 0 0.09 0" />
        </filter>
      </defs>
      <rect width="320" height="240" fill={GROUND[kind]} />
      <Drawing id={id} />
      <rect width="320" height="240" filter={`url(#${id}-grain)`} />
    </svg>
  );
}

const DRAWINGS: Record<ThumbKind, (props: { id: string }) => ReactNode> = {
  keys: Keys,
  guide: Guide,
  plan: Plan,
  covers: Covers,
  sphere: Sphere,
  musicbox: MusicBox,
  record: RecordSleeve,
  leaflet: Leaflet,
};

/** A soft shadow cast down and to the left, from a shape's outline. */
function Shadow({
  id,
  children,
  opacity = 0.34,
}: {
  id: string;
  children: ReactNode;
  opacity?: number;
}) {
  return (
    <g
      filter={`url(#${id}-shadow)`}
      opacity={opacity}
      transform="translate(-7 8)"
      fill={SHADOW}
    >
      {children}
    </g>
  );
}

/* ── Chord builder: one octave, C major pressed ── */
const KEY_X0 = 44;
const KEY_W = 29;
const BLACK_AFTER = [1, 2, 4, 5, 6];
const PRESSED = [0, 2, 4];

function Keys({ id }: { id: string }) {
  return (
    <>
      <Shadow id={id}>
        <rect x="38" y="50" width="244" height="138" rx="4" />
      </Shadow>
      {/* The cheek block and its felt strip. */}
      <rect x="38" y="50" width="244" height="24" rx="4" fill={P.ink} />
      <rect x="38" y="70" width="244" height="3" fill={P.terracotta} />
      {Array.from({ length: 8 }, (_, k) => {
        const x = KEY_X0 + k * KEY_W;
        const pressed = PRESSED.includes(k);
        return (
          <rect
            key={k}
            className={pressed ? "wt-key" : undefined}
            style={
              pressed
                ? ({ "--i": PRESSED.indexOf(k) } as CSSProperties)
                : undefined
            }
            x={x + 0.5}
            y="73"
            width={KEY_W - 1}
            height="114"
            rx="2"
            fill={pressed ? P.shade : P.card}
            stroke={P.ink3}
            strokeOpacity="0.35"
            strokeWidth="0.8"
          />
        );
      })}
      {BLACK_AFTER.map((k) => {
        const x = KEY_X0 + k * KEY_W - 8.5;
        return (
          <g key={k}>
            <rect x={x} y="73" width="17" height="70" rx="1.8" fill={P.ink} />
            <rect
              x={x + 3}
              y="76"
              width="11"
              height="58"
              rx="1.2"
              fill="oklch(0.3 0.01 45)"
            />
          </g>
        );
      })}
      {PRESSED.map((k, i) => (
        <circle
          key={k}
          className="wt-note"
          style={{ "--i": i } as CSSProperties}
          cx={KEY_X0 + k * KEY_W + KEY_W / 2}
          cy="170"
          r="4.5"
          fill={P.spot}
        />
      ))}
    </>
  );
}

/* ── PM frameworks guidebook: an open field guide with tabs ── */
const TABS = [
  { y: 58, fill: P.teal },
  { y: 80, fill: P.terracotta },
  { y: 102, fill: P.ink },
  { y: 124, fill: P.rose },
];
const BARS = [48, 36, 28, 20, 12];

function Guide({ id }: { id: string }) {
  return (
    <>
      <Shadow id={id} opacity={0.26}>
        <rect x="40" y="42" width="246" height="160" rx="4" />
      </Shadow>
      {TABS.map((tab, i) => (
        <rect
          key={tab.y}
          className="wt-tab"
          style={{ "--i": i } as CSSProperties}
          x="274"
          y={tab.y}
          width="14"
          height="14"
          rx="1.5"
          fill={tab.fill}
        />
      ))}
      <rect x="40" y="42" width="240" height="160" rx="4" fill={P.slate} />
      <rect x="46" y="46" width="113" height="152" rx="1.5" fill={P.card} />
      <rect x="161" y="46" width="113" height="152" rx="1.5" fill={P.card} />
      <rect
        x="156"
        y="46"
        width="8"
        height="152"
        fill={SHADOW}
        opacity="0.16"
        filter={`url(#${id}-soft)`}
      />

      {/* Left page: a heading, then a 2×2 with a few items placed in it. */}
      <rect x="58" y="60" width="46" height="4.5" rx="1" fill={P.ink2} />
      <rect
        x="58"
        y="70"
        width="72"
        height="2.5"
        rx="1"
        fill={P.ink3}
        opacity="0.7"
      />
      <path d="M102 90 V172 M62 131 H142" stroke={P.ink3} strokeWidth="0.9" />
      <circle cx="84" cy="108" r="4" fill={P.teal} />
      <circle cx="122" cy="150" r="4" fill={P.terracotta} />
      <circle cx="80" cy="156" r="4" fill={P.ochre} />
      <circle cx="124" cy="106" r="4" fill={P.spot} />

      {/* Right page: a ranked list. */}
      <rect x="174" y="60" width="54" height="4.5" rx="1" fill={P.ink2} />
      {BARS.map((w, i) => {
        const y = 84 + i * 18;
        return (
          <g key={w}>
            <rect
              x="174"
              y={y}
              width="28"
              height="2.5"
              rx="1"
              fill={P.ink3}
              opacity="0.7"
            />
            <rect
              className={i === 0 ? "wt-bar" : undefined}
              x="210"
              y={y - 2}
              width={w}
              height="6.5"
              rx="1.2"
              fill={i === 0 ? P.spot : P.ink2}
              opacity={i === 0 ? 1 : 0.42}
            />
          </g>
        );
      })}
      <rect
        x="157"
        y="196"
        width="5"
        height="22"
        rx="1"
        fill={P.terracotta}
        transform="rotate(6 159 196)"
      />
    </>
  );
}

/* ── Apartment studio: a floor plan, furnished ── */
const PLAN_GRID = (() => {
  const d: string[] = [];
  for (let y = 46; y <= 196; y += 12) d.push(`M48 ${y} H272`);
  for (let x = 54; x <= 270; x += 12) d.push(`M${x} 40 V200`);
  return d.join(" ");
})();

function Plan({ id }: { id: string }) {
  return (
    <>
      <Shadow id={id}>
        <rect
          x="42"
          y="34"
          width="236"
          height="172"
          transform="rotate(1.5 160 120)"
        />
      </Shadow>
      <g transform="rotate(1.5 160 120)">
        <rect x="42" y="34" width="236" height="172" rx="1.5" fill={P.card} />
        <path
          d={PLAN_GRID}
          stroke={P.slate}
          strokeOpacity="0.1"
          strokeWidth="0.7"
        />
        {/* Walls, with a door in the outer wall and one between the rooms. */}
        <path
          d="M76 60 H244 V180 H150 M170 60 V108 M170 132 V180"
          fill="none"
          stroke={P.ink}
          strokeWidth="5"
          strokeLinecap="square"
        />
        <path
          d="M126 180 H76 V60"
          fill="none"
          stroke={P.ink}
          strokeWidth="5"
          strokeLinecap="square"
        />
        <rect
          x="100"
          y="57.5"
          width="44"
          height="5"
          fill={P.card}
          stroke={P.ink}
          strokeWidth="0.8"
        />
        <path d="M126 180 V156" stroke={P.ink} strokeWidth="1.6" />
        <path
          d="M126 156 A24 24 0 0 1 150 180"
          fill="none"
          stroke={P.ink3}
          strokeWidth="0.8"
        />
        <path d="M170 108 H192" stroke={P.ink} strokeWidth="1.6" />
        <path
          d="M192 108 A22 22 0 0 1 170 130"
          fill="none"
          stroke={P.ink3}
          strokeWidth="0.8"
        />

        <g className="wt-bed">
          <rect x="88" y="72" width="46" height="62" rx="2.5" fill={P.teal} />
          <rect x="92" y="76" width="18" height="10" rx="2" fill={P.card} />
          <rect x="112" y="76" width="18" height="10" rx="2" fill={P.card} />
          <path
            d="M88 108 H134"
            stroke={P.card}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        </g>
        <rect x="140" y="72" width="13" height="13" rx="1.5" fill={P.ochre} />
        <circle cx="212" cy="104" r="13" fill={P.ochre} />
        <g className="wt-sofa">
          <rect
            x="188"
            y="148"
            width="46"
            height="20"
            rx="3"
            fill={P.terracotta}
          />
          <rect
            x="188"
            y="162"
            width="46"
            height="6"
            rx="2"
            fill={SHADOW}
            opacity="0.22"
          />
        </g>
        <path
          d="M76 194 H244 M76 190 V198 M244 190 V198"
          stroke={P.spot}
          strokeWidth="1.2"
        />
      </g>
    </>
  );
}

/* ── Song catalogue: a grid of album covers, six that doubled to twelve ── */
/*
 * Twelve square sleeves laid by hand on the desk, each with its own simple
 * cover art. The six in the middle were the catalogue before; on hover the six
 * new ones slide out from under them, left and right, and the grid doubles.
 */
const COVER_SIZE = 58;
const COVER_STEP = 66;
const COVER_X0 = 32;
const COVER_Y0 = 25;
const PLUM = "oklch(0.42 0.05 20)";
const SAGE = "oklch(0.6 0.05 140)";

type CoverArt =
  "sun" | "rings" | "half" | "stripes" | "wave" | "arch" | "diag" | "dots";
/* Each cover as [column, row, background, art colour, art, rotation, nudge x, nudge y]. */
const ALBUMS: [
  number,
  number,
  string,
  string,
  CoverArt,
  number,
  number,
  number,
][] = [
  [1, 0, P.teal, P.ochre, "sun", -1.5, 0, 1],
  [2, 0, P.card, P.ink, "rings", 1, 1, -1],
  [1, 1, P.terracotta, P.card, "half", 1.5, -1, 0],
  [2, 1, P.slate, P.rose, "stripes", -1, 0, 1],
  [1, 2, P.ochre, P.ink, "wave", -0.5, 1, 0],
  [2, 2, P.ink, P.card, "arch", 2, -1, -1],
];
/* The six new ones, in the order they arrive. */
const NEW_ALBUMS: typeof ALBUMS = [
  [0, 1, PLUM, P.rose, "rings", -2, 1, 0],
  [3, 1, P.card, P.spot, "sun", 1.5, -1, 1],
  [0, 0, P.rose, P.terracotta, "diag", 1, 2, 2],
  [3, 0, SAGE, P.card, "dots", -1.5, -2, 2],
  [0, 2, P.card, P.teal, "stripes", 1.5, 2, -1],
  [3, 2, P.teal, P.rose, "half", -1, -2, -1],
];

function Art({ art, fg }: { art: CoverArt; fg: string }) {
  const s = COVER_SIZE;
  switch (art) {
    case "sun":
      return (
        <>
          <circle cx={s / 2} cy="25" r="14" fill={fg} />
          <rect
            x="18"
            y="46"
            width="22"
            height="3"
            rx="1"
            fill={fg}
            opacity="0.7"
          />
        </>
      );
    case "rings":
      return (
        <g fill="none" stroke={fg} strokeWidth="2.4">
          <circle cx={s / 2} cy={s / 2} r="20" />
          <circle cx={s / 2} cy={s / 2} r="13" />
          <circle cx={s / 2} cy={s / 2} r="3" fill={fg} stroke="none" />
        </g>
      );
    case "half":
      return <path d={`M8 ${s} A21 21 0 0 1 50 ${s} Z`} fill={fg} />;
    case "stripes":
      return (
        <g fill={fg}>
          {[14, 25, 36].map((y) => (
            <rect key={y} x="0" y={y} width={s} height="6" />
          ))}
        </g>
      );
    case "wave":
      return (
        <path
          d={`M0 36 C 15 24, 29 48, ${s} 30 L${s} ${s} L0 ${s} Z`}
          fill={fg}
        />
      );
    case "arch":
      return <path d="M14 58 V31 a15 15 0 0 1 30 0 V58 Z" fill={fg} />;
    case "diag":
      return <path d={`M0 ${s} L${s} 0 L${s} ${s} Z`} fill={fg} />;
    case "dots":
      return (
        <g fill={fg}>
          {[17, 29, 41].flatMap((y) =>
            [17, 29, 41].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" />
            )),
          )}
        </g>
      );
  }
}

function Album({
  id,
  album: [col, row, bg, fg, art, angle, nx, ny],
}: {
  id: string;
  album: (typeof ALBUMS)[number];
}) {
  const x = COVER_X0 + col * COVER_STEP + nx;
  const y = COVER_Y0 + row * COVER_STEP + ny;
  const c = COVER_SIZE / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle} ${c} ${c})`}>
      <g
        filter={`url(#${id}-soft)`}
        opacity="0.32"
        transform="translate(-4 5)"
        fill={SHADOW}
      >
        <rect width={COVER_SIZE} height={COVER_SIZE} />
      </g>
      <clipPath id={`${id}-cover-${col}-${row}`}>
        <rect width={COVER_SIZE} height={COVER_SIZE} rx="1.5" />
      </clipPath>
      <g clipPath={`url(#${id}-cover-${col}-${row})`}>
        <rect width={COVER_SIZE} height={COVER_SIZE} fill={bg} />
        <Art art={art} fg={fg} />
        {/* The lamp catches the sleeve's right edge. */}
        <rect
          x={COVER_SIZE - 2}
          width="2"
          height={COVER_SIZE}
          fill={P.card}
          opacity="0.2"
        />
      </g>
      <rect
        width={COVER_SIZE}
        height={COVER_SIZE}
        rx="1.5"
        fill="none"
        stroke={SHADOW}
        strokeOpacity="0.2"
        strokeWidth="0.6"
      />
    </g>
  );
}

function Covers({ id }: { id: string }) {
  return (
    <>
      {/* The new ones lie underneath, so they slide out from under the first six. */}
      {NEW_ALBUMS.map((album, i) => (
        <g
          key={`${album[0]}-${album[1]}`}
          className="wt-album"
          style={
            {
              "--i": i,
              "--dx": `${album[0] === 0 ? COVER_STEP : -COVER_STEP}px`,
            } as CSSProperties
          }
        >
          <Album id={id} album={album} />
        </g>
      ))}
      {ALBUMS.map((album) => (
        <Album key={`${album[0]}-${album[1]}`} id={id} album={album} />
      ))}
    </>
  );
}

/* ── Piano Sphere: a tablet on the piano's top, its screen a grid of song covers ── */
const SPHERE_KEY_W = 23;
const SPHERE_KEY_X0 = -4;
/* The boundaries between white keys that carry a black key (two, then three, as on a piano). */
const SPHERE_BLACK_AT = [1, 2, 4, 5, 6, 8, 9, 11, 12, 13];
const COVER_COLS = [96, 130, 164, 198];
const COVER_ROWS: string[][] = [
  [P.teal, P.terracotta, P.ochre, P.slate],
  [P.rose, P.ink2, P.teal, P.terracotta],
  [P.slate, P.ochre, P.rose, P.teal],
];
/* The free songs: [row, column], each marked with a vermilion corner. */
const FREE_SONGS = [
  [0, 0],
  [1, 1],
  [2, 3],
];

function Sphere({ id }: { id: string }) {
  return (
    <>
      {/* The ground is the piano's rosewood top; a strip of keys runs along its front edge. */}
      <rect x="0" y="186" width="320" height="1.2" fill={P.ink} opacity="0.3" />
      <rect x="0" y="198" width="320" height="8" fill={P.ink} />
      {Array.from({ length: 14 }, (_, k) => (
        <rect
          key={k}
          x={SPHERE_KEY_X0 + k * SPHERE_KEY_W}
          y="206"
          width={SPHERE_KEY_W - 1}
          height="40"
          rx="1.5"
          fill={P.card}
          stroke={P.ink3}
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />
      ))}
      {SPHERE_BLACK_AT.map((k) => (
        <rect
          key={k}
          x={SPHERE_KEY_X0 + k * SPHERE_KEY_W - 6.5}
          y="206"
          width="13"
          height="22"
          rx="1"
          fill={P.ink}
        />
      ))}

      <Shadow id={id}>
        <rect x="76" y="30" width="168" height="128" rx="12" />
      </Shadow>
      <rect x="76" y="30" width="168" height="128" rx="12" fill={P.ink} />
      <rect x="86" y="40" width="148" height="108" rx="4" fill={P.card} />
      <circle cx="239" cy="94" r="1.6" fill={P.ink2} />
      {COVER_ROWS.map((row, r) => (
        <g key={r} className="wt-covers" style={{ "--i": r } as CSSProperties}>
          {row.map((fill, c) => {
            const x = COVER_COLS[c] ?? 0;
            const y = 50 + r * 32;
            const free = FREE_SONGS.some(([fr, fc]) => fr === r && fc === c);
            return (
              <g key={c}>
                <rect x={x} y={y} width="26" height="24" rx="1.5" fill={fill} />
                {free && (
                  <path
                    d={`M${x + 16} ${y} H${x + 26} V${y + 10} Z`}
                    fill={P.spot}
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

/* ── Beginner journey: a music box playing Korobeiniki from a punched paper strip ── */
/*
 * The strip bows across the desk along an arc. Two pieces are joined by a
 * vermilion splice, the bridge. On hover the crank turns once and the strip
 * feeds in, bringing the splice to where it rests.
 */
const ARC = { cx: 160, cy: 560, r: 440, half: 24 };
const NOTE_STEP = 5.6; // one eighth note along the strip
const LANES = 8; // A4 B4 C5 D5 E5 F5 G5 A5, across the strip
const LANE_GAP = 4.9;
const SPLICE_X = 64;
/* Korobeiniki, A section, as [lane, eighths]; null is a rest. */
const KOROBEINIKI: [number | null, number][] = [
  [4, 2],
  [1, 1],
  [2, 1],
  [3, 2],
  [2, 1],
  [1, 1],
  [0, 2],
  [0, 1],
  [2, 1],
  [4, 2],
  [3, 1],
  [2, 1],
  [1, 3],
  [2, 1],
  [3, 2],
  [4, 2],
  [2, 2],
  [0, 2],
  [0, 2],
  [null, 2],
  [null, 1],
  [3, 2],
  [5, 1],
  [7, 2],
  [6, 1],
  [5, 1],
  [4, 3],
  [2, 1],
  [4, 2],
  [3, 1],
  [2, 1],
  [1, 2],
  [1, 1],
  [2, 1],
  [3, 2],
  [4, 2],
  [2, 2],
  [0, 2],
  [0, 2],
  [null, 2],
];
/* One bass note on the first beat of each bar: E Am E Am Dm Am E Am. */
const BASS = [1, 0, 1, 0, 3, 0, 1, 0];

const fmt = (v: number) => Number(v.toFixed(2));
/** A point on the arc: theta 0 is straight up from the centre, positive is clockwise. */
const onArc = (r: number, t: number): [number, number] => [
  fmt(ARC.cx + r * Math.sin(t)),
  fmt(ARC.cy - r * Math.cos(t)),
];
/** A band of the arc between two radii and two angles. */
function arcBand(r0: number, r1: number, t0: number, t1: number) {
  const [ax, ay] = onArc(r1, t0);
  const [bx, by] = onArc(r1, t1);
  const [cx, cy] = onArc(r0, t1);
  const [dx, dy] = onArc(r0, t0);
  return `M${ax} ${ay} A${r1} ${r1} 0 0 1 ${bx} ${by} L${cx} ${cy} A${r0} ${r0} 0 0 0 ${dx} ${dy} Z`;
}

const STRIP = arcBand(ARC.r - ARC.half, ARC.r + ARC.half, -0.5, 0.5);
const T_SPLICE = Math.asin((SPLICE_X - ARC.cx) / ARC.r);

/* The punched holes: the tune laid out backwards from the splice (the first piece)
   and forwards after it (the second piece, built on the same tune). */
const HOLES = (() => {
  const piece: [number, number][] = [];
  let s = 0;
  let eighths = 0;
  for (const [lane, dur] of KOROBEINIKI) {
    if (lane !== null) piece.push([s, lane]);
    if (eighths % 8 === 0) {
      const bass = BASS[eighths / 8];
      if (bass !== undefined && bass !== lane) piece.push([s, bass]);
    }
    s += dur * NOTE_STEP;
    eighths += dur;
  }
  const length = s;
  const at = T_SPLICE * ARC.r;
  const gap = 9;
  const starts = [1, 2, 3]
    .map((n) => at - gap - length * n)
    .concat([0, 1].map((n) => at + gap + length * n));
  const holes: [number, number][] = [];
  for (const start of starts)
    for (const [s0, lane] of piece) {
      const t = (start + s0) / ARC.r;
      // Keep every hole that is on the strip at rest or at the start of the feed.
      if (t < -0.55 || t > 0.75) continue;
      holes.push(onArc(ARC.r + (lane - (LANES - 1) / 2) * LANE_GAP, t));
    }
  return holes;
})();

const SPLICE_W = 7 / ARC.r;
const SPLICE = arcBand(
  ARC.r - ARC.half - 2.2,
  ARC.r + ARC.half + 2.2,
  T_SPLICE - SPLICE_W,
  T_SPLICE + SPLICE_W,
);
const SPLICE_LIGHT = arcBand(
  ARC.r - ARC.half - 1.2,
  ARC.r + ARC.half + 1.2,
  T_SPLICE + SPLICE_W * 0.25,
  T_SPLICE + SPLICE_W * 0.7,
);
const [JOIN_IN, JOIN_OUT] = [
  onArc(ARC.r - ARC.half - 2.2, T_SPLICE),
  onArc(ARC.r + ARC.half + 2.2, T_SPLICE),
];

/* Walnut and steel, the box's own materials, toned to the room. */
const WALNUT = "oklch(0.5 0.075 48)";
const WALNUT_LIT = "oklch(0.6 0.075 55)";
const WALNUT_SHADE = "oklch(0.4 0.065 44)";
const WALNUT_GRAIN = "oklch(0.42 0.07 44)";
const STEEL = "oklch(0.64 0.008 70)";
const STEEL_LIT = "oklch(0.76 0.006 75)";
const STEEL_SHADE = "oklch(0.52 0.01 60)";
const COMB = "oklch(0.8 0.005 80)";
const HOLE = "oklch(0.33 0.02 60)";

function MusicBox({ id }: { id: string }) {
  return (
    <>
      <defs>
        <clipPath id={`${id}-strip`}>
          <path d={STRIP} />
        </clipPath>
      </defs>
      <Shadow id={id} opacity={0.36}>
        <rect x="90" y="64" width="116" height="110" rx="7" />
      </Shadow>

      {/* A used pencil, lying below. */}
      <g
        filter={`url(#${id}-tight)`}
        opacity="0.38"
        fill={SHADOW}
        transform="translate(-3 4)"
      >
        <rect
          x="28"
          y="205"
          width="112"
          height="10"
          rx="2"
          transform="rotate(-8 28 210)"
        />
      </g>
      <g transform="rotate(-8 28 210)">
        <rect x="28" y="205" width="9" height="10" rx="2.4" fill={P.rose} />
        <rect
          x="35"
          y="204.7"
          width="7"
          height="10.6"
          fill="oklch(0.66 0.008 70)"
        />
        <path
          d="M37.3 205 v10 M39.7 205 v10"
          stroke={STEEL_SHADE}
          strokeWidth="0.6"
        />
        <rect x="42" y="205" width="80" height="10" fill={P.teal} />
        <rect
          x="42"
          y="205"
          width="80"
          height="2.6"
          fill="oklch(0.46 0.045 185)"
        />
        <rect x="42" y="213" width="80" height="2" fill="oklch(0.3 0.04 185)" />
        <path
          d="M122 205 L136 208.9 L136 211.1 L122 215 Z"
          fill="oklch(0.8 0.05 72)"
        />
        <path d="M133.5 208.2 L140 210 L133.5 211.8 Z" fill={P.ink2} />
      </g>

      {/* The walnut box: lit on the lamp's side, shaded at the foot, with its grain. */}
      <rect x="90" y="64" width="116" height="110" rx="7" fill={WALNUT} />
      <path
        d="M199 64 a7 7 0 0 1 7 7 v96 a7 7 0 0 1 -7 7 h-3 v-110 z"
        fill={WALNUT_LIT}
      />
      <path
        d="M90 167 a7 7 0 0 0 7 7 h102 a7 7 0 0 0 7 -7 v-1 h-116 z"
        fill={WALNUT_SHADE}
      />
      <path
        d="M99 74 C 130 71, 160 77, 194 73 M102 81 C 130 79, 164 84, 190 80 M99 157 C 130 154, 156 160, 194 156 M106 163 C 136 161, 160 165, 186 162"
        fill="none"
        stroke={WALNUT_GRAIN}
        strokeWidth="0.9"
        opacity="0.5"
        strokeLinecap="round"
      />
      <circle cx="110" cy="154" r="6" fill="oklch(0.3 0.04 42)" />

      {/* The paper strip, with its printed edge lines. */}
      <g
        filter={`url(#${id}-tight)`}
        opacity="0.24"
        transform="translate(-2 3)"
        fill={SHADOW}
      >
        <path d={STRIP} />
      </g>
      <path d={STRIP} fill={P.card} />
      <path
        d={arcBand(ARC.r + ARC.half - 4.2, ARC.r + ARC.half - 3.6, -0.5, 0.5)}
        fill={P.ink3}
        opacity="0.26"
      />
      <path
        d={arcBand(ARC.r - ARC.half + 3.6, ARC.r - ARC.half + 4.2, -0.5, 0.5)}
        fill={P.ink3}
        opacity="0.26"
      />
      <g clipPath={`url(#${id}-strip)`}>
        <g className="wt-feed" fill={HOLE} opacity="0.85">
          {HOLES.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" />
          ))}
        </g>
      </g>
      <g className="wt-feed">
        <path d={SPLICE} fill={P.spot} />
        <path d={SPLICE_LIGHT} fill="oklch(0.68 0.15 40)" opacity="0.7" />
        <path
          d={`M${JOIN_IN[0]} ${JOIN_IN[1]} L${JOIN_OUT[0]} ${JOIN_OUT[1]}`}
          stroke="oklch(0.48 0.14 35)"
          strokeWidth="0.7"
          opacity="0.6"
        />
      </g>

      {/* The mechanism: a steel housing over the strip, its comb inside. */}
      <g
        filter={`url(#${id}-soft)`}
        opacity="0.42"
        transform="translate(-3 4)"
        fill={SHADOW}
      >
        <rect x="124" y="84" width="56" height="72" rx="3.5" />
      </g>
      <rect x="124" y="84" width="56" height="72" rx="3.5" fill={STEEL} />
      <rect x="176" y="84" width="4" height="72" rx="2" fill={STEEL_LIT} />
      <rect
        x="124"
        y="152.5"
        width="56"
        height="3.5"
        rx="1.8"
        fill={STEEL_SHADE}
      />
      <rect
        x="130"
        y="94"
        width="44"
        height="52"
        rx="1.5"
        fill="oklch(0.3 0.012 55)"
      />
      <rect
        x="133"
        y="95.5"
        width="9"
        height="49"
        rx="2"
        fill="oklch(0.5 0.01 60)"
      />
      <rect
        x="138.5"
        y="95.5"
        width="2"
        height="49"
        rx="1"
        fill="oklch(0.68 0.006 70)"
      />
      <rect x="167" y="95" width="6" height="50" rx="1" fill={STEEL_LIT} />
      {Array.from({ length: 8 }, (_, k) => (
        <rect
          key={k}
          x={144 + k * 1.6}
          y={135.8 - k * 4.9}
          width={24 - k * 1.6}
          height="2.7"
          rx="1.2"
          fill={COMB}
        />
      ))}
      {[
        [127.2, 88.5],
        [176.4, 88.5],
        [127.2, 150],
        [176.4, 150],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="1.8"
          fill="oklch(0.48 0.01 60)"
        />
      ))}

      {/* The crank, which turns once on hover. */}
      <g className="wt-crank">
        <g transform="rotate(58 137.5 88.5)">
          <g
            filter={`url(#${id}-soft)`}
            opacity="0.42"
            fill={SHADOW}
            transform="translate(-6 7)"
          >
            <rect x="134" y="48.5" width="7" height="40" rx="3.5" />
            <circle cx="137.5" cy="49.5" r="9" />
          </g>
          <rect
            x="134"
            y="48.5"
            width="7"
            height="40"
            rx="3.5"
            fill="oklch(0.58 0.01 60)"
          />
          <rect
            x="137.8"
            y="51.5"
            width="2"
            height="33"
            rx="1"
            fill={STEEL_LIT}
          />
          <circle cx="137.5" cy="49.5" r="9" fill="oklch(0.34 0.045 42)" />
          <circle cx="139.7" cy="47.1" r="4" fill="oklch(0.45 0.055 46)" />
        </g>
      </g>
      <circle cx="137.5" cy="88.5" r="6.5" fill="oklch(0.5 0.01 60)" />
      <circle cx="137.5" cy="88.5" r="3.8" fill={STEEL_LIT} />
      <circle cx="138.4" cy="87.6" r="1.4" fill="oklch(0.86 0.005 80)" />
    </>
  );
}

/* ── Song clearance: a record half out of its sleeve, a paper tick sticker pressed on ── */
const GROOVES = [66, 58, 50, 42];

function RecordSleeve({ id }: { id: string }) {
  return (
    <g transform="rotate(-4 160 120)">
      <Shadow id={id} opacity={0.4}>
        <circle cx="196" cy="118" r="74" />
        <rect x="62" y="44" width="150" height="150" rx="1.5" />
      </Shadow>
      <circle cx="196" cy="118" r="74" fill={P.ink} />
      {GROOVES.map((r) => (
        <circle
          key={r}
          cx="196"
          cy="118"
          r={r}
          fill="none"
          stroke={P.ink2}
          strokeWidth="0.8"
          opacity="0.8"
        />
      ))}
      <circle cx="196" cy="118" r="22" fill={P.terracotta} />
      <circle cx="196" cy="118" r="3" fill={P.ink} />

      {/* The sleeve: card, a band of colour and its two printed lines. */}
      <rect x="62" y="44" width="150" height="150" rx="1.5" fill={P.card} />
      <rect x="62" y="140" width="150" height="54" fill={P.teal} />
      <rect x="62" y="132" width="150" height="8" fill={P.ochre} />
      <rect
        x="80"
        y="158"
        width="62"
        height="5"
        rx="1"
        fill={P.card}
        opacity="0.85"
      />
      <rect
        x="80"
        y="169"
        width="40"
        height="3"
        rx="1"
        fill={P.card}
        opacity="0.6"
      />

      {/* The sticker: paper, with a soft shadow of its own, pressed on with a tick. */}
      <g className="wt-sticker">
        <g
          filter={`url(#${id}-soft)`}
          opacity="0.35"
          transform="translate(-3 4)"
          fill={SHADOW}
        >
          <circle cx="104" cy="88" r="22" />
        </g>
        <circle cx="104" cy="88" r="22" fill={P.spot} />
        <circle
          cx="104"
          cy="88"
          r="19.5"
          fill="none"
          stroke={P.card}
          strokeOpacity="0.22"
          strokeWidth="0.8"
        />
        <path
          className="wt-tick"
          d="M93 88 l7 7 l14 -15"
          fill="none"
          stroke={P.card}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
        />
      </g>
    </g>
  );
}

/* ── Music Licensing Intelligence: a folded leaflet opening out from the answer ── */
/*
 * The first panel is the answer. The folds behind it hold a forking route, a
 * share split and an empty dashed slot for the evidence that is missing.
 */
const FOLDS: {
  points: string;
  fill: string;
  shade: boolean;
  body: ReactNode;
}[] = [
  {
    points: "138,52 192,62 192,178 138,188",
    fill: P.shade,
    shade: true,
    body: (
      <>
        <path
          d="M165 84 V118 M165 118 L152 150 M165 118 L178 150"
          fill="none"
          stroke={P.ink2}
          strokeWidth="1.6"
        />
        {[
          [165, 84],
          [165, 118],
          [152, 150],
          [178, 150],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.2" fill={P.ink2} />
        ))}
      </>
    ),
  },
  {
    points: "192,62 238,54 238,186 192,178",
    fill: P.card,
    shade: false,
    body: (
      <>
        <rect x="206" y="80" width="18" height="40" fill={P.terracotta} />
        <rect x="206" y="121" width="18" height="26" fill={P.teal} />
        <rect x="206" y="148" width="18" height="16" fill={P.ochre} />
      </>
    ),
  },
  {
    points: "238,54 276,64 276,176 238,186",
    fill: P.shade,
    shade: true,
    body: (
      <rect
        x="246"
        y="96"
        width="22"
        height="40"
        rx="1.5"
        fill="none"
        stroke={P.ink3}
        strokeWidth="1.4"
        strokeDasharray="3.5 3"
      />
    ),
  },
];

function Leaflet({ id }: { id: string }) {
  return (
    <g transform="rotate(-3 160 120)">
      <Shadow id={id}>
        <polygon points="36,52 138,52 192,62 238,54 276,64 276,176 238,186 192,178 138,188 36,188" />
      </Shadow>
      {/* The answer. */}
      <polygon points="36,52 138,52 138,188 36,188" fill={P.card} />
      <rect x="52" y="72" width="58" height="7" rx="1.5" fill={P.ink} />
      <rect
        x="52"
        y="90"
        width="70"
        height="3"
        rx="1"
        fill={P.ink3}
        opacity="0.7"
      />
      <rect
        x="52"
        y="99"
        width="54"
        height="3"
        rx="1"
        fill={P.ink3}
        opacity="0.7"
      />
      <circle cx="64" cy="150" r="10" fill={P.spot} />
      {FOLDS.map((fold, i) => (
        <g
          key={fold.points}
          className="wt-fold"
          style={{ "--i": i + 1 } as CSSProperties}
        >
          <polygon points={fold.points} fill={fold.fill} />
          {fold.shade && (
            <polygon points={fold.points} fill={SHADOW} opacity="0.07" />
          )}
          {fold.body}
        </g>
      ))}
    </g>
  );
}
