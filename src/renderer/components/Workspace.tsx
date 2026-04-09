import { useCallback, useEffect, useState, memo } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import { useWorkspace } from '../hooks/useWorkspace'
import { usePersistence } from '../hooks/usePersistence'
import { type SnapGuide } from '../hooks/useSnap'
import { terminalAPI } from '../lib/terminal-api'
import TerminalWindow from './TerminalWindow'
import SnapGuides from './SnapGuides'
import Toolbar from './Toolbar'
import MatrixRain from './MatrixRain'
import CRTOverlay from './CRTOverlay'
import type { TerminalState } from '../types'

const Grid = memo(function Grid() {
  return (
    <div
      data-workspace="true"
      style={{
        position: 'absolute',
        inset: -5000,
        width: 10000,
        height: 10000,
        backgroundImage: `
          linear-gradient(rgba(0,255,65,.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,255,65,.02) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }}
    />
  )
})

export default function Workspace() {
  const terminals = useWorkspaceStore(s => s.terminals)
  const addTerminal = useWorkspaceStore(s => s.addTerminal)
  const canvasZoom = useWorkspaceStore(s => s.canvasZoom)
  const setCanvasOffset = useWorkspaceStore(s => s.setCanvasOffset)
  const setCanvasZoom = useWorkspaceStore(s => s.setCanvasZoom)

  const { containerRef, transformRef, handlers } = useWorkspace()
  const [snapGuides, setSnapGuides] = useState<SnapGuide[]>([])

  usePersistence()

  // Restore saved session on mount
  useEffect(() => {
    (async () => {
      try {
        const saved = await terminalAPI.loadSession() as any
        if (!saved || !saved.terminals || saved.terminals.length === 0) return

        if (saved.canvasOffset) setCanvasOffset(saved.canvasOffset)
        if (saved.canvasZoom) setCanvasZoom(saved.canvasZoom)

        for (const t of saved.terminals) {
          const result = await terminalAPI.createPty(undefined, t.cwd || undefined)
          addTerminal({
            id: result.id,
            x: t.x,
            y: t.y,
            width: t.width,
            height: t.height,
            title: t.title || 'Terminal',
            shell: result.shell,
            pid: result.pid,
            zIndex: t.zIndex || 1,
            isMinimized: false,
            cwd: t.cwd || '',
          })
        }
      } catch (err) {
        console.warn('[Workspace] Failed to restore session:', err)
      }
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const createTerminal = useCallback(async (autoCommand?: string) => {
    try {
      const result = await terminalAPI.createPty()
      const { topZIndex: z } = useWorkspaceStore.getState()
      const newTerminal: TerminalState = {
        id: result.id,
        x: 100 + Math.random() * 200,
        y: 80 + Math.random() * 150,
        width: 650,
        height: 420,
        title: autoCommand === 'claude' ? 'Claude Session' : 'Terminal',
        shell: result.shell,
        pid: result.pid,
        zIndex: z + 1,
        isMinimized: false,
        cwd: '',
      }
      addTerminal(newTerminal)
      if (autoCommand) {
        setTimeout(() => terminalAPI.writePty(result.id, autoCommand + '\r'), 800)
      }
    } catch (err) {
      console.error('[Workspace] Failed to create terminal:', err)
    }
  }, [addTerminal])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'n') { e.preventDefault(); createTerminal() }
      if (e.ctrlKey && e.key === 'b') { e.preventDefault(); createTerminal('claude') }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [createTerminal])

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).dataset.workspace === 'true') {
      createTerminal()
    }
  }, [createTerminal])

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#000' }}>
      <MatrixRain />
      <CRTOverlay showSweep={false} />

      <div
        ref={containerRef}
        {...handlers}
        data-workspace="true"
        onDoubleClick={handleDoubleClick}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          cursor: 'default',
          touchAction: 'none',
        }}
      >
        <div
          ref={transformRef}
          style={{
            transformOrigin: '0 0',
            position: 'absolute',
            inset: 0,
            willChange: 'transform',
          }}
        >
          <Grid />

          {Object.values(terminals).map(terminal => (
            <TerminalWindow
              key={terminal.id}
              terminal={terminal}
              scale={canvasZoom}
              onGuides={setSnapGuides}
            />
          ))}

          <SnapGuides guides={snapGuides} />
        </div>
      </div>

      <Toolbar
        onNewTerminal={() => createTerminal()}
        onNewClaude={() => createTerminal('claude')}
        terminalCount={Object.keys(terminals).length}
        zoom={canvasZoom}
        onZoomIn={() => setCanvasZoom(canvasZoom + 0.15)}
        onZoomOut={() => setCanvasZoom(canvasZoom - 0.15)}
        onZoomReset={() => setCanvasZoom(1)}
      />
    </div>
  )
}
