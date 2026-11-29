import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { content } from '../../content/content'
import { useCoverFit } from '../../hooks/useCoverFit'
import { useRoomPan } from '../../hooks/useRoomPan'
import { useEntered } from '../../hooks/useEntered'
import { useCoarsePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import type { ScenePlayback } from '../../hooks/useScenePlayback'
import type { CatPhase, PetStyle } from '../../scene/catReaction'
import type { HotspotAction } from '../../scene/hotspots'
import { HOTSPOTS, boundsOf } from '../../scene/hotspots'
import { OVERLAYS, ROOM_FRAME, ROOM_PLAYBACK_RATE, ROOM_POSTER_SRC, ROOM_VIDEO_SRC, pctX, pctY } from '../../scene/layout'
import { useFrameBlend } from '../../hooks/useFrameBlend'
import { useLoopSeam } from '../../hooks/useLoopSeam'
import { CatOverlay, type CatHandle } from './overlays/CatOverlay'
import { CoffeeOverlay } from './overlays/CoffeeOverlay'
import { PlantOverlay } from './overlays/PlantOverlay'
import { WomanOverlay } from './overlays/WomanOverlay'
import { PianoArt, PianoCloseUp, PianoScreenGlow } from './overlays/PianoOverlay'
import { HotspotLayer } from './HotspotLayer'
import { PressedObject, SceneObject } from './overlays/SceneObject'
import { PowerLight, VinylPlayer } from './overlays/VinylPlayer'
import { LampLiquid } from './lamp/LampLiquid'
import { LampColour } from './lamp/LampColour'
import { LAMP_OFF, nextTone, splashColour, toneAt } from '../../scene/lampTones'
import { LampSplash, type LampSplashHandle } from './lamp/LampSplash'
import { findGlimmer, isGlimmer, unfoundGlimmers } from '../../scene/glimmers'
import { BREATH_MS, linesLeft, nextLine } from '../../scene/roomCues'
import { useRoomCues } from './useRoomCues'
import { TowerLight } from './window/TowerLight'
import { LaptopTerminal } from './overlays/LaptopTerminal'
import { useSection } from '../../hooks/useSection'
import { WindowLife } from './window/WindowLife'
import { WindowView } from './window/WindowView'
import { SceneControl } from './controls/SceneControl'
import { timeAt, type TimeOfDay } from '../../scene/windowViews'
import { ENTRANCE, ENTRANCE_MAX_WAIT_MS, ENTRANCE_REST_MS, ENTRANCE_SETTLE_MS, entranceImages, framesSteady, sceneReady, whenEntered, whenSettled } from '../../scene/entrance'
import { WeatherLayer, WeatherSky } from './window/WeatherLayer'
import { DEFAULT_WEATHER, WEATHER_CHOICES, WEATHER_WORDS, isWeather, type Weather } from '../../scene/weather'
import './HeroScene.css'

/** The room as a picture's description; the weather outside follows the control. */
const sceneDescription = (weather: Weather, words = WEATHER_WORDS[weather]) =>
  `An illustrated room on ${words.evening}. A woman with long brown hair sits at a wooden desk by a tall window, writing in a notebook under a brass lamp, beside an open laptop, a small stack of books, a vase of blossoms, a steaming cup of coffee, a phone lying face up, headphones and a sleeping ginger-and-cream cat. ${words.outside} Behind her, a bookshelf holds books, an orchid and a trailing pothos in a terracotta pot, and a record player rests on a low wooden cabinet.`

// Development only: ?weather=clear|rain|snow starts the room in that weather.
const weatherRequested = (() => {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null
  const asked = new URLSearchParams(window.location.search).get('weather')
  return isWeather(asked) ? asked : null
})()

// Development-only alignment overlay: ?debug=1 (or ?debugHotspots=1), or press D.
const HotspotDebug = import.meta.env.DEV ? lazy(() => import('./dev/HotspotDebug')) : null
const debugRequested =
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  ['debug', 'debugHotspots'].some((key) => new URLSearchParams(window.location.search).get(key) === '1')

// Development-only placement sandbox: ?sandbox=1.
const SceneSandbox = import.meta.env.DEV ? lazy(() => import('./dev/SceneSandbox')) : null
const sandboxRequested =
  import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sandbox') === '1'

const OBJECTS = OVERLAYS.filter((o) => o.id !== 'cat' && o.id !== 'vinyl' && o.id !== 'coffee' && o.id !== 'woman' && o.id !== 'piano' && o.id !== 'plant')
/** The section objects (every object with a section and a halo): each breathes (its amber halo
 * swells and settles) as Susana mentions it on hover, until its section has been opened. */
const GLOWING = new Set(OVERLAYS.filter((o) => o.glow).map((o) => o.id))
const BREATHER_OF_SECTION = new Map(
  HOTSPOTS.flatMap((h) => (h.section && h.overlay && GLOWING.has(h.overlay) ? [[h.section, h.overlay] as const] : [])),
)
const BREATHERS = [...BREATHER_OF_SECTION.values()]
/** Her outline (the woman at the desk): hovering it, she says something about the room. */
const WOMAN_HOTSPOT = HOTSPOTS.find((h) => h.overlay === 'woman')?.id ?? null
// The clip and its poster are drawn slightly zoomed so the painted room lines up with the objects.
const ROOM_BOX = {
  left: pctX(ROOM_FRAME.x),
  top: pctY(ROOM_FRAME.y),
  width: pctX(ROOM_FRAME.width),
  height: pctY(ROOM_FRAME.height),
}
// Left to right: the order the objects light up in on a first look (not the cat: it is a playful extra).
const DISCOVERY_ORDER = ['vinyl', 'books', 'woman', 'deskbooks', 'laptop', 'coffee', 'phone']
const discoveryIndex = (id: string) => DISCOVERY_ORDER.indexOf(id)
/**
 * Pause after the room has settled, then each object glows for 820 ms, 180 ms apart
 * (halo-discover in HeroScene.css). Settled is 1300 ms after the entrance, so the sweep starts
 * about 3.4 s in, as her greeting fades, and the chip lands as the last halo peaks
 * (--hint-delay in DiscoveryHint.css is worked out from these numbers).
 */
const DISCOVERY_DELAY_MS = 2100
const DISCOVERY_STEP_MS = 180
const DISCOVERY_TOTAL_MS = DISCOVERY_DELAY_MS + (DISCOVERY_ORDER.length - 1) * DISCOVERY_STEP_MS + 820 + 100

/** How long the piano's hint plays its hover (its screen's name blinks a few times meanwhile). */
const PIANO_HINT_MS = 3600
/** Once the piano has been found, its screen still blinks its name on its own: the first time 2 s
 * after her opening lines, then every 10 s. */
const PIANO_BLINK_FIRST_MS = 2000
const PIANO_BLINK_EVERY_MS = 10_000

/** The lamp's current light, as announced (or that it's off). */
const lampName = (step: number) => {
  const tone = toneAt(step)
  return tone ? content.lamp.tones[tone.id] : content.lamp.off
}
/** How often the window checks the visitor's clock (a new hour may bring a new view). */
const CLOCK_CHECK_MS = 60_000
/** Her greeting on a first visit: how long into the entrance it rises in, and how long it stays
 * (her brief greeting, a 3 s float, then her second line 2.3 s in, as the greeting is almost gone,
 * the 4.6 s greet-float: HotspotSpeech.css). Part of the entrance's timeline (scene/entrance.ts). */
const { greetingAt: GREETING_IN_MS, greetingFor: GREETING_FOR_MS } = ENTRANCE
const OVERLAY_OF = new Map(HOTSPOTS.flatMap((h) => (h.overlay ? [[h.id, h.overlay] as const] : [])))
/** Each object's left and right edge on the canvas, to bring it into view on a phone's or tablet's panning room. */
const SPAN_OF = new Map(
  HOTSPOTS.map((h) => {
    const box = boundsOf(h.polygons)
    return [h.id, [box.x, box.x + box.width] as const]
  }),
)

interface HeroSceneProps {
  stageRef: RefObject<HTMLDivElement | null>
  videoRef: RefObject<HTMLVideoElement | null>
  playback: ScenePlayback
  /** Where to draw the scene control (time of day and weather): the masthead above the room. */
  controlSlot?: HTMLElement | null
}

export function HeroScene({ stageRef, videoRef, playback, controlSlot }: HeroSceneProps) {
  const [posterFailed, setPosterFailed] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [debug, setDebug] = useState(debugRequested)
  const catRef = useRef<CatHandle>(null)
  const announcementTimer = useRef<number | undefined>(undefined)
  const { style: sceneStyle, pan } = useCoverFit(stageRef)
  const entered = useEntered() // the room's video waits for the page's entrance (the poster shows till then)
  const seamRef = useRef<HTMLCanvasElement>(null)
  const blendARef = useRef<HTMLCanvasElement>(null)
  const blendBRef = useRef<HTMLCanvasElement>(null)
  const [blendRefs] = useState(() => [blendARef, blendBRef] as const)
  const reducedMotion = usePrefersReducedMotion()
  // A portrait phone or tablet pans across the room (App.css): keyboard focus brings each object into view.
  const roomPan = useRoomPan(stageRef, pan, reducedMotion)
  const { reveal } = roomPan
  // An arrow goes once the room ends that way: focus on it moves to the other one, not off the page.
  const panArrows = useRef<HTMLDivElement>(null)
  const lookAlong = (direction: -1 | 1, arrow: HTMLButtonElement) => {
    const atEnd = roomPan.step(direction)
    if (atEnd && document.activeElement === arrow) {
      panArrows.current?.querySelector<HTMLButtonElement>(direction < 0 ? '.room-pan__arrow--end' : '.room-pan__arrow--start')?.focus()
    }
  }
  const revealObject = useCallback(
    (id: string) => {
      const span = SPAN_OF.get(id)
      if (span) reveal(span[0], span[1])
    },
    [reveal],
  )
  // Dissolve the clip's last frame into its first at every loop instead of cutting.
  useLoopSeam(videoRef, seamRef, { fadeMs: 500, enabled: playback.shouldLoad && !playback.unavailable })
  // The clip plays slowed (0.6×): blend each frame into the next so the motion stays smooth.
  useFrameBlend(videoRef, blendRefs, {
    enabled: playback.shouldLoad && !playback.unavailable && ROOM_PLAYBACK_RATE < 1,
    frameRate: 24,
  })
  // A one-time, staggered glow across the objects, once the page's entrance has settled.
  const [discovery, setDiscovery] = useState<'pending' | 'running' | 'done'>('pending')
  useEffect(() => {
    if (discovery !== 'pending' || reducedMotion) return
    let start: number | undefined
    let live = true
    void whenSettled().then(() => {
      if (live) start = window.setTimeout(() => setDiscovery('running'), DISCOVERY_DELAY_MS)
    })
    return () => {
      live = false
      window.clearTimeout(start)
    }
  }, [discovery, reducedMotion])
  useEffect(() => {
    if (discovery !== 'running') return
    const end = window.setTimeout(() => setDiscovery('done'), DISCOVERY_TOTAL_MS - DISCOVERY_DELAY_MS)
    return () => window.clearTimeout(end)
  }, [discovery])
  const discovering = discovery === 'running'

  const litOverlay = active ? OVERLAY_OF.get(active) : undefined
  // The object under a pointer press sinks a touch (HeroScene.css), as a sign the press was heard.
  const [pressed, setPressed] = useState<string | null>(null)
  const pressedOverlay = (pressed && OVERLAY_OF.get(pressed)) || null
  const section = useSection()
  // The section objects whose section has been opened in this visit: she stops mentioning them.
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set())
  useEffect(() => {
    const object = section ? BREATHER_OF_SECTION.get(section) : undefined
    if (object) setOpened((current) => (current.has(object) ? current : new Set(current).add(object)))
  }, [section])
  const unopened = useMemo(() => BREATHERS.filter((b) => !opened.has(b)), [opened])
  // Her greeting ("Hey there, I'm Susana"), then her second line, are part of the entrance: they
  // float up as the room arrives and play through to the end, whatever the visitor points at
  // meanwhile (nothing interrupts them). After that she speaks when she's hovered.
  // Both are in the page from the first render, held on their first (unseen) frame until the
  // reveal, and their CSS counts GREETING_IN_MS from it (HotspotSpeech.css): nothing has to be
  // rendered at the moment she starts speaking, so her first words never stutter.
  const [greetingOn, setGreetingOn] = useState(true)
  // Her greeting's time has passed (whether or not it showed): the glimmers' hints may begin.
  const [greetingOver, setGreetingOver] = useState(false)
  useEffect(() => {
    let live = true
    let off: number | undefined
    void whenEntered().then(() => {
      if (!live) return
      off = window.setTimeout(() => {
        setGreetingOn(false)
        setGreetingOver(true)
      }, GREETING_IN_MS + GREETING_FOR_MS)
    })
    return () => {
      live = false
      window.clearTimeout(off)
    }
  }, [])
  const greeting = greetingOn

  // The time of day outside the window follows the visitor's own clock, from the
  // first paint, until they pick a time themselves; then it stays as they left it.
  // (A time they pick is said by screen readers, as the control is a radio group;
  // one the clock brings is not, like the rest of the room's ambient changes.)
  const [time, setTime] = useState<TimeOfDay>(() => timeAt(new Date()))
  // The weather outside: clear until the visitor picks another.
  const [weather, setWeather] = useState<Weather>(weatherRequested ?? DEFAULT_WEATHER)
  // The room's light (the washes, the tower light, the lit windows) waits for the
  // window to really show its view; until then it's the painting's own dawn.
  const [viewReady, setViewReady] = useState(false)
  const onViewReady = useCallback(() => setViewReady(true), [])
  const lightTime: TimeOfDay = viewReady ? time : 'dawn'
  const pickedTime = useRef(false)
  const pickTime = useCallback((next: TimeOfDay) => {
    pickedTime.current = true
    setViewReady(true)
    setTime(next)
  }, [])
  useEffect(() => {
    // Checked each minute, and on coming back to the tab (timers sleep in the
    // background). A change waits until the page is visible, so it's seen to fade,
    // and while the time control has focus, so its options don't move under the keys.
    const follow = () => {
      if (pickedTime.current || document.hidden) return
      if (document.activeElement?.closest('.time-control')) return
      setTime(timeAt(new Date()))
    }
    const timer = window.setInterval(follow, CLOCK_CHECK_MS)
    document.addEventListener('visibilitychange', follow)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', follow)
    }
  }, [])

  // The entrance: the room waits, unseen, until its pictures and fonts are ready (never more
  // than a few seconds), then the whole page is revealed at once (see scene/entrance.ts).
  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.entered !== undefined) return
    let cancelled = false
    void sceneReady(entranceImages(timeAt(new Date())), ENTRANCE_MAX_WAIT_MS)
      // the room is painted, unseen (at 0.001), before the fade starts: it waits for steady frames
      .then(() => framesSteady())
      .then(() => {
        if (cancelled) return
        root.dataset.entered = ''
        window.setTimeout(() => (root.dataset.settled = ''), ENTRANCE_SETTLE_MS)
        window.setTimeout(() => (root.dataset.rested = ''), ENTRANCE_REST_MS)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // The desk lamp's light colour: off until a click turns it on (each click steps to the next one).
  const [lampTone, setLampTone] = useState(LAMP_OFF)
  const lampToneRef = useRef(LAMP_OFF)
  const lampSplash = useRef<LampSplashHandle>(null)
  // Arriving on the lamp with a mouse or the keyboard: it twitches (three tiny comic
  // jiggle marks) and its bulb warms. On a touch screen a tap is the click itself.
  const coarsePointer = useCoarsePointer()
  const lampLit = active === 'lamp' && !coarsePointer
  useEffect(() => {
    if (lampLit) lampSplash.current?.tease()
  }, [lampLit])

  // The room's small surprises (the cat, the lamp, the piano) have no glow or label: until a visitor has
  // found them, each gives its moonlight hint once a cycle, in turn (src/scene/glimmers.ts),
  // from the end of the room's first look and her greeting. Pointing at one, focusing it or
  // tapping it finds it. With reduced motion there is no first look, and the hints are fades.
  // The piano computer on the shelf, brought close to be played (PianoCloseUp).
  const [pianoClose, setPianoClose] = useState(false)
  // Bumped each time a pointer comes onto the hanging plant: its leaves sway once more (PlantOverlay).
  const [plantStir, setPlantStir] = useState(0)
  // The glimmers' hints, on one clock (src/scene/roomCues.ts), from the end of the first look and
  // her greeting (and her second line, which floats up just behind the greeting).
  const { tells, tell } = useRoomCues({
    moving: playback.motionAllowed,
    ready: greetingOver && (discovery === 'done' || reducedMotion),
    busy: active !== null || pianoClose,
  })
  // What she says on her own: her greeting, and just behind it her invitation, both with its float.
  const saying = greeting ? content.objectTooltips.woman : null
  // Hovering her: each time a new line about something not found or opened yet ("I keep the books
  // I love on the shelf"), and what she mentions answers her: a section object breathes, a glimmer
  // gives its hint. When nothing is left, her usual line.
  const [herLine, setHerLine] = useState<string | null>(null)
  const [breath, setBreath] = useState<string | null>(null)
  const lastLine = useRef<string | null>(null)
  const hoveringHer = active === WOMAN_HOTSPOT
  useEffect(() => {
    // (not while she's still greeting: those two lines play through untouched; hovering on
    // through their end, she says her line then)
    if (!hoveringHer || greeting) return
    const line = nextLine(linesLeft(content.susana.lines, unfoundGlimmers(), unopened), lastLine.current, Math.random())
    setHerLine(line?.text ?? null)
    if (!line?.about) return
    lastLine.current = line.text
    if (isGlimmer(line.about)) return tell(line.about)
    if (reducedMotion) return
    setBreath(line.about)
    const settle = window.setTimeout(() => setBreath(null), BREATH_MS)
    return () => window.clearTimeout(settle)
    // (only on a new hover: what's still unfound or unopened is read at that moment)
  }, [hoveringHer, greeting])
  useEffect(() => {
    if (isGlimmer(active)) findGlimmer(active)
  }, [active])
  // The lamp's hint: its bulb catches (LampLiquid's flick, from the same counter) and moonlight
  // glints run up its brass.
  useEffect(() => {
    if (tells.lamp > 0) lampSplash.current?.glint()
  }, [tells.lamp])
  // The piano's hint is its own hover, played on its own for a moment: it grows a little, its
  // screen flickers on and blinks its name, and a few cream notes float up.
  const [pianoHinting, setPianoHinting] = useState(false)
  useEffect(() => {
    if (tells.piano === 0) return
    setPianoHinting(true)
    const done = window.setTimeout(() => setPianoHinting(false), PIANO_HINT_MS)
    return () => window.clearTimeout(done)
  }, [tells.piano])
  const pianoLit = litOverlay === 'piano' || pianoHinting
  // Once it's been found, the piano no longer gives its hint, but its little screen still flickers
  // on and blinks its name on its own (2 s after her opening lines, then every 10 s): no grow, no
  // notes. Not while the room keeps still (a page open, the room paused, the tab hidden, something
  // pointed at, the piano up close), not before her greeting is over, never with reduced motion.
  const [pianoBlink, setPianoBlink] = useState(false)
  const keepStill = useRef(false)
  keepStill.current = active !== null || pianoClose
  useEffect(() => {
    if (!playback.motionAllowed || reducedMotion || !greetingOver) return
    let timer: number | undefined
    let off: number | undefined
    let first = true
    const next = () => {
      const wait = first ? PIANO_BLINK_FIRST_MS : PIANO_BLINK_EVERY_MS
      first = false
      timer = window.setTimeout(
        () => {
          if (!document.hidden && !keepStill.current && !unfoundGlimmers().includes('piano')) {
            setPianoBlink(true)
            off = window.setTimeout(() => setPianoBlink(false), PIANO_HINT_MS)
          }
          next()
        },
        wait,
      )
    }
    next()
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(off)
      setPianoBlink(false)
    }
  }, [playback.motionAllowed, reducedMotion, greetingOver])
  const onAction = useCallback((action: HotspotAction) => {
    if (action === 'pet') {
      findGlimmer('cat')
      catRef.current?.pet()
    }
    if (action === 'light') findGlimmer('lamp')
    if (action === 'play') {
      findGlimmer('piano')
      setPianoClose(true)
    }
    if (action === 'light') {
      const next = nextTone(lampToneRef.current)
      lampToneRef.current = next
      setLampTone(next)
      lampSplash.current?.burst(splashColour(toneAt(next)))
      window.clearTimeout(announcementTimer.current)
      setAnnouncement(lampName(next))
      announcementTimer.current = window.setTimeout(() => setAnnouncement(''), 1500)
    }
  }, [])

  // The cat answers in the room itself (a purr, floating z's); screen readers hear what it did.
  const onCatReaction = useCallback((phase: CatPhase, _style: PetStyle | null, reaction: string | null) => {
    window.clearTimeout(announcementTimer.current)
    if (phase === 'petting') {
      setAnnouncement(
        reaction === 'head-turn'
          ? content.cat.headTurnAnnouncement
          : reaction === 'stretch'
            ? content.cat.stretchAnnouncement
            : content.cat.announcement,
      )
    } else {
      announcementTimer.current = window.setTimeout(() => setAnnouncement(''), 1000)
    }
  }, [])

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'd' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], dialog[open]')) return
      setDebug((on) => !on)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <div
        ref={stageRef}
        className="stage"
        data-has-frame={playback.hasFrame && !playback.unavailable ? '' : undefined}
        data-poster-failed={posterFailed ? '' : undefined}
      >
        <div
          className="scene"
          style={sceneStyle}
          data-time={lightTime}
          data-weather={weather}
          data-discovering={discovering ? '' : undefined}
          data-breath={breath ?? undefined}
        >
          {posterFailed ? (
            <div className="stage__fallback" role="img" aria-label={sceneDescription(weather)} />
          ) : (
            <img
              className="stage__poster"
              style={ROOM_BOX}
              src={ROOM_POSTER_SRC}
              width={1920}
              height={1080}
              alt={sceneDescription(weather)}
              decoding="async"
              fetchPriority="high"
              onError={() => setPosterFailed(true)}
            />
          )}

          {ROOM_VIDEO_SRC && !playback.unavailable && (
            <video
              ref={videoRef}
              className="stage__video"
              style={ROOM_BOX}
              src={playback.shouldLoad && entered ? ROOM_VIDEO_SRC : undefined}
              width={1920}
              height={1080}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              // Slowed to a calmer pace. Set on load because a new source resets the rate.
              onLoadedMetadata={(event) => {
                event.currentTarget.defaultPlaybackRate = ROOM_PLAYBACK_RATE
                event.currentTarget.playbackRate = ROOM_PLAYBACK_RATE
              }}
            />
          )}

          {ROOM_VIDEO_SRC && (
            <>
              <canvas ref={blendARef} className="stage__blend" style={ROOM_BOX} aria-hidden="true" />
              <canvas ref={blendBRef} className="stage__blend" style={ROOM_BOX} aria-hidden="true" />
              <canvas ref={seamRef} className="stage__seam" style={ROOM_BOX} aria-hidden="true" />
            </>
          )}

          <WindowView time={time} motionAllowed={playback.motionAllowed} onReady={onViewReady} />
          <TowerLight time={lightTime} motionAllowed={playback.motionAllowed} />
          <WeatherSky weather={weather} time={lightTime} />
          <WindowLife time={lightTime} motionAllowed={playback.motionAllowed} />
          <WeatherLayer weather={weather} time={lightTime} motionAllowed={playback.motionAllowed} />

          <PressedObject value={pressedOverlay}>
            {OBJECTS.map((object) => (
              <SceneObject
                key={object.id}
                overlay={object}
                highlighted={litOverlay === object.id}
                discoveryIndex={discoveryIndex(object.id)}
                extra={
                  object.id === 'laptop' ? (
                    <LaptopTerminal open={litOverlay === 'laptop' || section === 'work'} motionAllowed={playback.motionAllowed} />
                  ) : undefined
                }
              />
            ))}
            <VinylPlayer
              highlighted={litOverlay === 'vinyl'}
              motionAllowed={playback.motionAllowed}
              discoveryIndex={discoveryIndex('vinyl')}
            />
            <WomanOverlay
              motionAllowed={playback.motionAllowed}
              highlighted={litOverlay === 'woman'}
              discoveryIndex={discoveryIndex('woman')}
            />
            <PlantOverlay motionAllowed={playback.motionAllowed} stir={plantStir} />
            <CoffeeOverlay
              motionAllowed={playback.motionAllowed}
              highlighted={litOverlay === 'coffee'}
              discoveryIndex={discoveryIndex('coffee')}
            />
            <CatOverlay
              ref={catRef}
              motionAllowed={playback.motionAllowed}
              highlighted={litOverlay === 'cat'}
              discoveryIndex={-1}
              onReaction={onCatReaction}
              tell={tells.cat}
            />
            <PianoArt away={pianoClose} highlighted={pianoLit} />
          </PressedObject>
          {/* Evening mood over the room and every object; the lamp's light sits above it. */}
          <span className="room-mood" aria-hidden="true" />
          {/* The time of day in the room's light (none at dawn: the painting as it is). */}
          <span className="time-light time-light--day" aria-hidden="true" />
          <span className="time-light time-light--night" aria-hidden="true" />
          <PowerLight highlighted={litOverlay === 'vinyl'} motionAllowed={playback.motionAllowed} />
          <PianoScreenGlow on={(pianoLit || pianoBlink) && !pianoClose} />

          <LampLiquid motionAllowed={playback.motionAllowed} tone={lampTone} hovered={lampLit} flick={tells.lamp} />
          <LampColour tone={lampTone} />
          <LampSplash ref={lampSplash} />

          <HotspotLayer
            onActiveChange={setActive}
            onHoverZone={(id) => id === 'plant' && setPlantStir((n) => n + 1)}
            onPressChange={setPressed}
            onAction={onAction}
            onFocusObject={revealObject}
            lampTone={lampName(lampTone)}
            speech={saying}
            herLine={herLine}
            follow={greeting ? content.susana.invite : null}
          />
          <PianoCloseUp open={pianoClose} onClosed={() => setPianoClose(false)} />

          {/* Drawn in the masthead above the room (after the menu in the tab order). */}
          {controlSlot &&
            createPortal(
              <SceneControl value={time} onChange={pickTime} weather={weather} weathers={WEATHER_CHOICES} onWeatherChange={setWeather} />,
              controlSlot,
            )}

          {SceneSandbox && sandboxRequested && (
            <Suspense fallback={null}>
              <SceneSandbox />
            </Suspense>
          )}

          {HotspotDebug && debug && (
            <Suspense fallback={null}>
              <HotspotDebug />
            </Suspense>
          )}
        </div>

        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>
      {/* A portrait phone's or tablet's room pans: soft fades at the edges with more of the room beyond them,
          and an arrow on each to look that way (a swipe does the same). */}
      {pan && (
        <div ref={panArrows} className="room-pan" data-start={roomPan.more.start ? '' : undefined} data-end={roomPan.more.end ? '' : undefined}>
          <button
            type="button"
            className="room-pan__arrow room-pan__arrow--start"
            aria-label={content.discovery.panStart}
            disabled={!roomPan.more.start}
            onClick={(event) => lookAlong(-1, event.currentTarget)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M9.75 3.5 5.25 8l4.5 4.5" />
            </svg>
          </button>
          <button
            type="button"
            className="room-pan__arrow room-pan__arrow--end"
            aria-label={content.discovery.panEnd}
            disabled={!roomPan.more.end}
            onClick={(event) => lookAlong(1, event.currentTarget)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M6.25 3.5 10.75 8l-4.5 4.5" />
            </svg>
          </button>
        </div>
      )}
    </>
  )
}
