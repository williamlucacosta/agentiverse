import { useEffect, useRef, useCallback } from 'react'
import { useWorkspaceStore } from '../store/workspace-store'
import { terminalAPI } from '../lib/terminal-api'

function buildSaveState() {
  const { terminals, canvasOffset, canvasZoom } = useWorkspaceStore.getState()
  return {
    version: 1 as const,
    terminals: Object.values(terminals).map(t => ({
      id: t.id,
      x: t.x,
      y: t.y,
      width: t.width,
      height: t.height,
      title: t.title,
      shell: t.shell,
      cwd: t.cwd || '.',
      zIndex: t.zIndex,
    })),
    canvasOffset,
    canvasZoom,
  }
}

export function usePersistence() {
  const terminals = useWorkspaceStore(s => s.terminals)
  const canvasOffset = useWorkspaceStore(s => s.canvasOffset)
  const canvasZoom = useWorkspaceStore(s => s.canvasZoom)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const saveNow = useCallback(() => {
    const state = buildSaveState()
    console.log('[Persistence] Saving', state.terminals.length, 'terminals')
    terminalAPI.saveSession(state)
  }, [])

  // Debounced save on state changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(saveNow, 1500)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [terminals, canvasOffset, canvasZoom, saveNow])

  // Immediate save on app close signal
  useEffect(() => {
    const cleanup = terminalAPI.onBeforeClose(() => {
      console.log('[Persistence] Before-close save')
      saveNow()
    })
    return cleanup
  }, [saveNow])

  // Save on page unload as fallback
  useEffect(() => {
    const handler = () => saveNow()
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [saveNow])
}
