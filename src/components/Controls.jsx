import { useCallback, useEffect, useRef, useState } from 'react'
import soundtrack from '../assets/gentle-apology.wav'
import { DURATION } from '../animations/growthTimeline'

function Icon({ name }) {
  const paths = {
    play: 'm9 5 10 7-10 7V5Z', pause: 'M8 5v14M16 5v14',
    replay: 'M3 10a9 9 0 1 1 1 8M3 4v6h6',
    music: 'M9 18V5l12-2v13M9 8l12-2M9 18c0 1.7-1.8 3-4 3s-3-1-3-2.5S4 16 6 16s3 1 3 2ZM21 16c0 1.7-1.8 3-4 3s-3-1-3-2.5 2-2.5 4-2.5 3 1 3 2Z',
    expand: 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
    close: 'm6 6 12 12M6 18 18 6', settings: 'M4 7h16M4 17h16M8 4v6M16 14v6',
  }
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export default function Controls({ ready, paused, onTogglePause, onReplay, speed, onSpeedChange,
  autoRotate, onAutoRotateChange, glow, onGlowChange, elapsed }) {
  const audio = useRef(null)
  const toggle = useRef(null)
  const [open, setOpen] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [starting, setStarting] = useState(false)
  const [volume, setVolume] = useState(0.25)
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [screenError, setScreenError] = useState('')

  useEffect(() => { audio.current.volume = volume; audio.current.muted = muted }, [volume, muted])

  const toggleMusic = useCallback(async () => {
    const player = audio.current
    if (!player || starting) return
    if (!player.paused) { player.pause(); return }
    setStarting(true)
    setAudioError('')
    try { await player.play() }
    catch { setAudioError('Music could not start. Press Play music to try again.') }
    finally { setStarting(false) }
  }, [starting])

  const toggleFullscreen = useCallback(async () => {
    setScreenError('')
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setScreenError('Fullscreen is unavailable in this browser.') }
  }, [])

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const hideControls = () => { setOpen(false); toggle.current?.focus() }

  useEffect(() => {
    const onKey = (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('input, select, textarea, button, a, [contenteditable="true"]')) return
      const key = event.key.toLowerCase()
      if (key === 'r' && ready) { event.preventDefault(); onReplay() }
      if (key === ' ' && ready) { event.preventDefault(); onTogglePause() }
      if (key === 'm') { event.preventDefault(); void toggleMusic() }
      if (key === 'h') { event.preventDefault(); setOpen((value) => !value) }
      if (key === 'f' && document.fullscreenEnabled) { event.preventDefault(); void toggleFullscreen() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ready, onReplay, onTogglePause, toggleMusic, toggleFullscreen])

  const time = Math.min(DURATION, Math.floor(elapsed))

  return (
    <aside className="controls-dock" aria-label="Flower controls">
      <audio ref={audio} src={soundtrack} loop preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setAudioError('The soundtrack could not load. Check your connection and try again.') }} />
      <section id="flower-controls" className="control-panel" hidden={!open} aria-label="Scene and music settings">
        <header className="panel-header">
          <div><p className="eyebrow">A MOMENT OF FORGIVENESS</p><h1>I am sorry.</h1></div>
          <button className="icon-button" onClick={hideControls} aria-label="Hide controls" title="Hide controls (H)"><Icon name="close" /></button>
        </header>
        <div className="bloom-status"><span>{ready ? (time >= DURATION ? 'In full bloom' : paused ? 'A moment to pause' : 'Let it bloom') : 'Preparing your flower'}</span><span>{time}s / {DURATION}s</span></div>
        <progress className="bloom-progress" value={elapsed} max={DURATION} aria-label="Bloom progress" />
        <div className="button-row scene-actions">
          <button className="primary-button" disabled={!ready} onClick={onTogglePause} aria-pressed={paused} title="Pause or resume animation (Space)"><Icon name={paused ? 'play' : 'pause'} />{paused ? 'Resume' : 'Pause'}</button>
          <button disabled={!ready} onClick={onReplay} title="Replay bloom (R)"><Icon name="replay" />Replay bloom</button>
        </div>
        <div className="setting-row"><label htmlFor="bloom-speed">Bloom speed</label><select id="bloom-speed" value={speed} onChange={(e) => onSpeedChange(Number(e.target.value))}><option value="0.5">0.5× · Slow</option><option value="1">1× · Gentle</option><option value="1.5">1.5× · Brisk</option><option value="2">2× · Fast</option></select></div>
        <div className="setting-row"><label htmlFor="flower-glow">Soft glow</label><input id="flower-glow" type="range" min="0" max="1" step="0.05" value={glow} onChange={(e) => onGlowChange(Number(e.target.value))} aria-valuetext={`${Math.round(glow * 100)} percent`} /></div>
        <label className="setting-row switch-row" htmlFor="auto-rotate"><span>Auto-rotate after bloom</span><input id="auto-rotate" type="checkbox" checked={autoRotate} onChange={(e) => onAutoRotateChange(e.target.checked)} /><span className="switch-track" aria-hidden="true" /></label>
        <div className="music-section">
          <div className="music-heading"><span className={`music-indicator${playing && !muted && volume > 0 ? ' is-playing' : ''}`} /><div><strong>A softer beginning</strong><span>Gentle piano & ambient warmth</span></div></div>
          <button className="music-button" onClick={toggleMusic} disabled={starting} aria-pressed={playing} title="Play or pause music (M)"><Icon name={playing ? 'pause' : 'music'} />{starting ? 'Starting music…' : playing ? 'Pause music' : 'Play music'}</button>
          <div className="volume-row"><button className="text-button" onClick={() => setMuted((value) => !value)} aria-pressed={muted}>{muted ? 'Unmute' : 'Mute'}</button><label className="sr-only" htmlFor="music-volume">Music volume</label><input id="music-volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false) }} aria-valuetext={`${Math.round(volume * 100)} percent`} /><output htmlFor="music-volume">{muted ? 'Off' : `${Math.round(volume * 100)}%`}</output></div>
          {audioError && <p className="control-error" role="status">{audioError}</p>}
        </div>
        <footer className="panel-footer"><span>Drag to orbit · Scroll to zoom<br />Available after the flower blooms</span>{document.fullscreenEnabled && <button className="icon-button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title="Fullscreen (F)"><Icon name="expand" /></button>}</footer>
        {screenError && <p className="control-error" role="status">{screenError}</p>}
      </section>
      <button ref={toggle} className="dock-toggle" aria-expanded={open} aria-controls="flower-controls" onClick={() => setOpen((value) => !value)} title="Show or hide controls (H)"><Icon name="settings" />{open ? 'Hide controls' : 'Show controls'}</button>
    </aside>
  )
}
