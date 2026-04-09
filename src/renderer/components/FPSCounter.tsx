import { useEffect, useRef } from 'react'

export default function FPSCounter() {
  const elRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let animId: number
    let frames = 0
    let last = performance.now()

    function tick() {
      frames++
      const now = performance.now()
      if (now - last >= 500) {
        if (elRef.current) {
          elRef.current.textContent = `${Math.round((frames * 1000) / (now - last))} FPS`
        }
        frames = 0
        last = now
      }
      animId = requestAnimationFrame(tick)
    }

    animId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <div
      ref={elRef}
      style={{
        position: 'fixed',
        top: 12,
        left: 16,
        zIndex: 99999,
        fontFamily: "'Courier New', monospace",
        fontSize: 11,
        letterSpacing: '0.08em',
        color: '#44ff77',
        textShadow: '0 0 6px rgba(68,255,119,.5)',
        pointerEvents: 'none',
        opacity: 0.8,
      }}
    >
      0 FPS
    </div>
  )
}
