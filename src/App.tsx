import { useEffect, useRef, useState } from 'react'
import { HeroScene } from './components/HeroScene/HeroScene'
import { SectionPanel } from './components/SectionPanel/SectionPanel'
import { SiteFooter } from './components/SiteFooter/SiteFooter'
import { Masthead } from './components/Masthead/Masthead'
import { preloadSections } from './components/sections/registry'
import { whenRested } from './scene/entrance'
import { useScenePlayback } from './hooks/useScenePlayback'
import { useSection } from './hooks/useSection'
import { useDocumentTitle } from './hooks/useDocumentTitle'
import './App.css'

export function App() {
  const section = useSection()
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const playback = useScenePlayback(videoRef, stageRef)
  // The masthead spot where the room draws its scene control.
  const [sceneSlot, setSceneSlot] = useState<HTMLDivElement | null>(null)

  useDocumentTitle(section)

  useEffect(() => {
    // The sections load once the page has rested after its entrance (scene/entrance.ts), at an
    // idle moment: parsing them must never stall the room's arrival or her greeting.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    void whenRested().then(() => idle(() => preloadSections(), { timeout: 2000 }))
    if (import.meta.env.DEV) void import('./content/logChecklist').then((m) => m.logContentChecklist())
  }, [])

  return (
    <>
      <div className="page">
        <Masthead current={section} sceneSlotRef={setSceneSlot} />
        <main id="main" className="cover" tabIndex={-1}>
          <HeroScene stageRef={stageRef} videoRef={videoRef} playback={playback} controlSlot={sceneSlot} />
        </main>
        <SiteFooter />
      </div>
      <SectionPanel section={section} />
    </>
  )
}
