import { useEffect, useState } from 'react'

export function Intro({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / 2500)
      const eased = 1 - Math.pow(1 - ratio, 2.4)
      setProgress(Math.round(eased * 100))
      if (ratio < 1) frame = requestAnimationFrame(tick)
      else {
        setExiting(true)
        window.setTimeout(() => {
          setHidden(true)
          onDone()
        }, 850)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  if (hidden) return null

  const finish = () => {
    setProgress(100)
    setExiting(true)
    window.setTimeout(() => {
      setHidden(true)
      onDone()
    }, 400)
  }

  return (
    <div className={`intro ${exiting ? 'is-exiting' : ''}`} role="presentation">
      <div className="intro-grid" />
      <div className="intro-stars" />
      <div className="intro-orb" />
      <div className="intro-top mono">
        <span>INFINITE SYSTEM INITIALIZATION</span>
        <span>SEQ / 001</span>
      </div>
      <div className="intro-mark">
        <div className="intro-sigil">
          <span className="intro-core" />
          <span className="intro-ring ring-a" />
          <span className="intro-ring ring-b" />
        </div>
        <h1>INFINITE</h1>
        <p className="intro-subtitle">THE UNIVERSE ENGINE</p>
        <div className="intro-loading">
          <div className="intro-progress-track">
            <i style={{ width: `${progress}%` }} />
          </div>
          <div className="intro-progress-meta mono">
            <span>
              {progress < 35
                ? 'CALIBRATING OPTICAL ARRAY'
                : progress < 70
                  ? 'LINKING NASA OPEN DATA'
                  : 'UNIVERSE READY'}
            </span>
            <span>{String(progress).padStart(3, '0')}%</span>
          </div>
        </div>
        <p className="intro-line">Explore beyond what you know.</p>
      </div>
      <button className="intro-skip" onClick={finish}>
        SKIP EXPERIENCE
      </button>
      <div className="intro-foot mono">
        <span>INDEPENDENT EDUCATIONAL INTERFACE</span>
        <span>NASA OPEN DATA · JPL · EXOPLANET ARCHIVE</span>
      </div>
    </div>
  )
}
