import { useCallback, useRef, useEffect } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'

const ZOOM_STEP = 1.1
const ZOOM_MIN = 0.15
const ZOOM_MAX = 3

export function useWorkspace() {
  const containerRef = useRef<HTMLDivElement>(null)
  const transformRef = useRef<HTMLDivElement>(null)

  // Live mutable values — direct DOM, no React re-renders during gesture
  const off = useRef({ x: 0, y: 0 })
  const z = useRef(1)
  const panning = useRef(false)
  const panOrigin = useRef({ x: 0, y: 0 })
  const offOrigin = useRef({ x: 0, y: 0 })
  // Guard: skip subscribe feedback when we just committed
  const justCommitted = useRef(false)

  const apply = useCallback(() => {
    if (!transformRef.current) return
    transformRef.current.style.transform =
      `translate(${off.current.x}px,${off.current.y}px) scale(${z.current})`
  }, [])

  const commit = useCallback(() => {
    justCommitted.current = true
    const s = useWorkspaceStore.getState()
    s.setCanvasOffset({ ...off.current })
    s.setCanvasZoom(z.current)
    // Reset guard after microtask (after subscribe fires)
    queueMicrotask(() => { justCommitted.current = false })
  }, [])

  // Sync from store on mount + listen for external changes (toolbar buttons)
  useEffect(() => {
    const s = useWorkspaceStore.getState()
    off.current = { ...s.canvasOffset }
    z.current = s.canvasZoom
    apply()

    const unsub = useWorkspaceStore.subscribe((state) => {
      // Skip if we just committed — avoids double-apply jitter
      if (justCommitted.current || panning.current) return
      off.current = { ...state.canvasOffset }
      z.current = state.canvasZoom
      apply()
    })
    return unsub
  }, [apply])

  // Wheel: always zoom toward cursor
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      // Shift + wheel = let xterm scroll the terminal buffer
      if (e.shiftKey) return

      e.preventDefault()

      const direction = e.deltaY < 0 ? 1 : -1
      const factor = direction > 0 ? ZOOM_STEP : 1 / ZOOM_STEP
      const newZ = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z.current * factor))
      if (newZ === z.current) return

      const rect = el.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top

      const r = newZ / z.current
      off.current.x = mx - r * (mx - off.current.x)
      off.current.y = my - r * (my - off.current.y)
      z.current = newZ

      apply()
      commit()
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [apply, commit])

  // Middle-mouse drag = pan
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault()
      panning.current = true
      panOrigin.current = { x: e.clientX, y: e.clientY }
      offOrigin.current = { ...off.current }
      ;(e.currentTarget as HTMLElement).style.cursor = 'grabbing'
    }
  }, [])

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!panning.current) return
    off.current.x = offOrigin.current.x + (e.clientX - panOrigin.current.x)
    off.current.y = offOrigin.current.y + (e.clientY - panOrigin.current.y)
    apply()
  }, [apply])

  const onMouseUp = useCallback((e: React.MouseEvent) => {
    if (!panning.current) return
    panning.current = false
    ;(e.currentTarget as HTMLElement).style.cursor = ''
    commit()
  }, [commit])

  return {
    containerRef,
    transformRef,
    handlers: {
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onMouseLeave: onMouseUp,
    },
  }
}
