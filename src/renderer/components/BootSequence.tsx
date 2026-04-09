import { useState, useCallback, useEffect, useRef } from 'react'
import '../styles/boot.css'

interface Props {
  onComplete: () => void
}

const BOOT_LINES = [
  { text: 'CLAUDE TERMINAL BIOS v2.4.1 — ANTHROPIC 2025', cls: 'boot-dark' },
  { text: 'Loading neural interface kernel modules...', cls: 'boot-normal' },
  { text: 'CPU: Neural Processing Unit × 8 initialized', cls: 'boot-ok' },
  { text: 'Mounting encrypted conversation volumes', cls: 'boot-ok' },
  { text: 'Loading session index: scanning workspace...', cls: 'boot-ok' },
  { text: 'Establishing link to claude-opus-4', cls: 'boot-ok' },
  { text: 'Authenticating cryptographic identity', cls: 'boot-ok' },
  { text: 'Redis latency: 142ms — fallback mode ready', cls: 'boot-warn' },
  { text: 'Context window: 200,000 tokens available', cls: 'boot-ok' },
  { text: 'All systems nominal. Launching interface...', cls: 'boot-bright' },
]

const SEQ_DELAYS = [0, 200, 440, 680, 900, 1140, 1380, 1590, 1840, 2080]

export default function BootSequence({ onComplete }: Props) {
  const [showLaunch, setShowLaunch] = useState(true)
  const [launchOut, setLaunchOut] = useState(false)
  const [bootOn, setBootOn] = useState(false)
  const [visibleLines, setVisibleLines] = useState<boolean[]>(BOOT_LINES.map(() => false))
  const [progressOn, setProgressOn] = useState(false)
  const [progressWidth, setProgressWidth] = useState(0)
  const [finalOn, setFinalOn] = useState(false)
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(t => clearTimeout(t))
    timersRef.current = []
  }, [])

  useEffect(() => () => clearTimers(), [clearTimers])

  const addTimer = (fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms))
  }

  const handleInit = () => {
    setLaunchOut(true)

    addTimer(() => {
      setShowLaunch(false)
      setBootOn(true)

      SEQ_DELAYS.forEach((delay, i) => {
        addTimer(() => {
          setVisibleLines(prev => {
            const next = [...prev]
            next[i] = true
            return next
          })
        }, delay)
      })

      addTimer(() => {
        setProgressOn(true)
        addTimer(() => setProgressWidth(100), 60)
      }, 2260)

      addTimer(() => setFinalOn(true), 2870)

      addTimer(() => {
        setBootOn(false)
        addTimer(onComplete, 460)
      }, 3400)
    }, 640)
  }

  return (
    <>
      {showLaunch && (
        <div className={`launch-screen ${launchOut ? 'out' : ''}`}>
          <div className="launch-logo">CLAUDE<em>/</em>TERMINAL</div>
          <div className="launch-subtitle">NEURAL INTERFACE // v2.4.1</div>
          <button className="launch-btn" onClick={handleInit}>
            <span>[ INITIALIZE SESSION ]</span>
          </button>
          <div className="launch-credits">
            claude-opus-4 · encrypted channel · context 200k<br />
            press initialize to begin
          </div>
        </div>
      )}

      <div className={`boot-screen ${bootOn ? 'on' : ''}`}>
        {BOOT_LINES.map((line, i) => (
          <div key={i} className={`boot-line ${line.cls} ${visibleLines[i] ? 'visible' : ''}`}>
            {line.text}
          </div>
        ))}
        <div className={`boot-progress-wrap ${progressOn ? 'on' : ''}`}>
          <div className="boot-progress" style={{ width: `${progressWidth}%` }} />
        </div>
        <div className={`boot-final ${finalOn ? 'on' : ''}`}>
          WELCOME // CLAUDE TERMINAL
        </div>
      </div>
    </>
  )
}
