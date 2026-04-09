import { useState, useCallback, memo, useRef } from 'react'
import { Rnd } from 'react-rnd'
import { COLORS } from '../lib/theme'
import { useWorkspaceStore } from '../store/workspace-store'
import { snapPosition, snapSize, type SnapGuide } from '../hooks/useSnap'
import TitleBar from './TitleBar'
import StatusBar from './StatusBar'
import TerminalContent from './TerminalContent'
import { terminalAPI } from '../lib/terminal-api'
import type { TerminalState } from '../types'

interface Props {
  terminal: TerminalState
  scale: number
  onGuides: (guides: SnapGuide[]) => void
}

export default memo(function TerminalWindow({ terminal, scale, onGuides }: Props) {
  const updateTerminal = useWorkspaceStore(s => s.updateTerminal)
  const removeTerminal = useWorkspaceStore(s => s.removeTerminal)
  const bringToFront = useWorkspaceStore(s => s.bringToFront)
  const [dims, setDims] = useState({ cols: 80, rows: 24 })
  const rndRef = useRef<Rnd>(null)

  const showLabel = scale < 0.45

  const handleDimensions = useCallback((cols: number, rows: number) => {
    setDims(prev => (prev.cols === cols && prev.rows === rows) ? prev : { cols, rows })
  }, [])

  const handleCwdChange = useCallback((cwd: string) => {
    updateTerminal(terminal.id, { cwd })
  }, [terminal.id, updateTerminal])

  const handleClose = useCallback(() => {
    terminalAPI.destroyPty(terminal.id)
    removeTerminal(terminal.id)
  }, [terminal.id, removeTerminal])

  const handleMinimize = useCallback(() => {
    updateTerminal(terminal.id, { isMinimized: !terminal.isMinimized })
  }, [terminal.id, terminal.isMinimized, updateTerminal])

  const handleMaximize = useCallback(() => {
    if (terminal.width > 900) {
      updateTerminal(terminal.id, { width: 600, height: 400 })
    } else {
      updateTerminal(terminal.id, { width: 1000, height: 700 })
    }
  }, [terminal.id, terminal.width, updateTerminal])

  const handleMouseDown = useCallback(() => {
    bringToFront(terminal.id)
  }, [terminal.id, bringToFront])

  const handleRename = useCallback((name: string) => {
    updateTerminal(terminal.id, { title: name })
  }, [terminal.id, updateTerminal])

  return (
    <Rnd
        ref={rndRef}
        position={{ x: terminal.x, y: terminal.y }}
        size={{ width: terminal.width, height: terminal.isMinimized ? 42 : terminal.height }}
        minWidth={350}
        minHeight={terminal.isMinimized ? 42 : 200}
        scale={scale}
        dragHandleClassName="terminal-titlebar"
        onDrag={(_e, d) => {
          const { snapped, guides } = snapPosition(
            terminal.id, d.x, d.y, terminal.width, terminal.height
          )
          onGuides(guides)
          if (rndRef.current) {
            const el = rndRef.current.getSelfElement()
            if (el) el.style.transform = `translate(${snapped.x}px, ${snapped.y}px)`
          }
        }}
        onDragStop={(_e, d) => {
          const { snapped } = snapPosition(
            terminal.id, d.x, d.y, terminal.width, terminal.height
          )
          updateTerminal(terminal.id, { x: snapped.x, y: snapped.y })
          onGuides([])
        }}
        onResize={(_e, _dir, ref, _delta, pos) => {
          const w = parseInt(ref.style.width)
          const h = parseInt(ref.style.height)
          const { result, guides } = snapSize(terminal.id, pos.x, pos.y, w, h)
          onGuides(guides)
          ref.style.width = `${result.width}px`
          ref.style.height = `${result.height}px`
        }}
        onResizeStop={(_e, _dir, ref, _delta, pos) => {
          const w = parseInt(ref.style.width)
          const h = parseInt(ref.style.height)
          const { result } = snapSize(terminal.id, pos.x, pos.y, w, h)
          updateTerminal(terminal.id, {
            width: result.width,
            height: result.height,
            x: result.x,
            y: result.y,
          })
          onGuides([])
        }}
        style={{ zIndex: terminal.zIndex, willChange: 'transform' }}
        enableResizing={!terminal.isMinimized}
      >
        <div
          onMouseDown={handleMouseDown}
          style={{
            width: '100%',
            height: '100%',
            background: COLORS.background,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: `inset 0 0 120px ${COLORS.shadowInset}, 0 0 0 1px ${COLORS.glowPrimaryFaint}, 0 8px 32px rgba(0,0,0,.6)`,
            willChange: 'transform',
            position: 'relative',
          }}
        >
          {showLabel && (
            <div style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              padding: 20,
            }}>
              <span style={{
                fontFamily: "'Courier New', monospace",
                fontWeight: 900,
                fontSize: Math.min(terminal.width * 0.12, terminal.height * 0.25, 80),
                color: 'rgba(0,255,65,.35)',
                textShadow: '0 0 20px rgba(0,255,65,.2)',
                textAlign: 'center',
                lineHeight: 1.1,
                wordBreak: 'break-word',
                overflow: 'hidden',
                maxWidth: '90%',
                maxHeight: '80%',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}>
                {terminal.title}
              </span>
            </div>
          )}

          <TitleBar
            title={terminal.title}
            isActive={true}
            onClose={handleClose}
            onMinimize={handleMinimize}
            onMaximize={handleMaximize}
            onRename={handleRename}
          />
          {!terminal.isMinimized && (
            <>
              <TerminalContent
                ptyId={terminal.id}
                onDimensions={handleDimensions}
                onCwdChange={handleCwdChange}
              />
              <StatusBar
                shell={terminal.shell}
                pid={terminal.pid}
                cols={dims.cols}
                rows={dims.rows}
              />
            </>
          )}
        </div>
      </Rnd>
  )
})
