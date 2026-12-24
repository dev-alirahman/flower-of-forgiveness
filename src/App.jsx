import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'
import Controls from './components/Controls'

export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(() => new URLSearchParams(window.location.search).has('pause'))
  const [speed, setSpeed] = useState(1)
  const [autoRotate, setAutoRotate] = useState(true)
  const [glow, setGlow] = useState(0.35)
  const [elapsed, setElapsed] = useState(0)

  const replay = () => {
    setElapsed(0)
    setPaused(false)
    setPlayId((n) => n + 1)
  }

  useEffect(() => {
    let cancelled = false
    loadFonts().then((stacks) => {
      if (cancelled) return
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      setData({ atlas, flower })
    })
    return () => { cancelled = true }
  }, [])

  return (
    <main className="flower-app">
      <div id="flower-scene" className="flower-scene" aria-label="A flower formed from apologies in 117 languages">
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
        >
          {data && <Experience atlas={data.atlas} flower={data.flower} playId={playId}
            paused={paused} speed={speed} autoRotate={autoRotate} glow={glow} onProgress={setElapsed} />}
        </Canvas>
      </div>
      {!data && <p className="loading-message" role="status">Gathering words of forgiveness…</p>}
      <Controls ready={Boolean(data)} paused={paused} onTogglePause={() => setPaused((value) => !value)}
        onReplay={replay} speed={speed} onSpeedChange={setSpeed} autoRotate={autoRotate}
        onAutoRotateChange={setAutoRotate} glow={glow} onGlowChange={setGlow} elapsed={elapsed} />
    </main>
  )
}
