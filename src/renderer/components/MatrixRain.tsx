import { useRef, useEffect, memo } from 'react'

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナ01234567890ABCDEFアイウ∑∆∏∫≈≠'
const FONT_SIZE = 14
const TARGET_FPS = 24          // rain doesn't need 60fps
const FRAME_TIME = 1000 / TARGET_FPS

export default memo(function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: false })!
    let drops: number[] = []
    let animId: number
    let lastFrame = 0

    function resize() {
      canvas!.width = canvas!.parentElement!.offsetWidth
      canvas!.height = canvas!.parentElement!.offsetHeight
      const cols = Math.floor(canvas!.width / FONT_SIZE)
      drops = Array(cols).fill(0).map(() => Math.random() * -140)
      // Repaint background after resize
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, canvas!.width, canvas!.height)
    }

    resize()
    window.addEventListener('resize', resize)

    function draw(now: number) {
      animId = requestAnimationFrame(draw)
      if (now - lastFrame < FRAME_TIME) return
      lastFrame = now

      const w = canvas!.width
      const h = canvas!.height

      ctx.fillStyle = 'rgba(0,1,0,.05)'
      ctx.fillRect(0, 0, w, h)
      ctx.font = `${FONT_SIZE}px monospace`

      for (let i = 0; i < drops.length; i++) {
        const y = drops[i]
        const c = CHARS[(Math.random() * CHARS.length) | 0]
        const r = Math.random()
        if (r > 0.965) {
          ctx.fillStyle = '#aaffbb'
          ctx.globalAlpha = 0.85
        } else if (r > 0.85) {
          ctx.fillStyle = '#007a20'
          ctx.globalAlpha = 0.35
        } else {
          ctx.fillStyle = '#003a0e'
          ctx.globalAlpha = 0.18
        }
        ctx.fillText(c, i * FONT_SIZE, y * FONT_SIZE)

        if (y * FONT_SIZE > h && Math.random() > 0.973) drops[i] = 0
        drops[i] += 0.48
      }
      ctx.globalAlpha = 1
    }

    animId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
      }}
    />
  )
})
