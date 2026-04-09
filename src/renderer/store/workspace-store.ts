import { create } from 'zustand'
import type { TerminalState, AppPhase } from '../types'

interface WorkspaceState {
  phase: AppPhase
  setPhase: (phase: AppPhase) => void

  canvasOffset: { x: number; y: number }
  canvasZoom: number
  setCanvasOffset: (offset: { x: number; y: number }) => void
  setCanvasZoom: (zoom: number) => void

  terminals: Record<string, TerminalState>
  topZIndex: number
  addTerminal: (terminal: TerminalState) => void
  removeTerminal: (id: string) => void
  updateTerminal: (id: string, updates: Partial<TerminalState>) => void
  bringToFront: (id: string) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  phase: 'launch',
  setPhase: (phase) => set({ phase }),

  canvasOffset: { x: 0, y: 0 },
  canvasZoom: 1,
  setCanvasOffset: (canvasOffset) => set({ canvasOffset }),
  setCanvasZoom: (canvasZoom) => set({ canvasZoom: Math.max(0.15, Math.min(3, canvasZoom)) }),

  terminals: {},
  topZIndex: 1,

  addTerminal: (terminal) =>
    set((state) => ({
      terminals: { ...state.terminals, [terminal.id]: terminal },
      topZIndex: Math.max(state.topZIndex, terminal.zIndex) + 1,
    })),

  removeTerminal: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.terminals
      return { terminals: rest }
    }),

  updateTerminal: (id, updates) =>
    set((state) => {
      const existing = state.terminals[id]
      if (!existing) return state
      return {
        terminals: { ...state.terminals, [id]: { ...existing, ...updates } },
      }
    }),

  bringToFront: (id) => {
    const z = get().topZIndex
    set((state) => ({
      topZIndex: z + 1,
      terminals: {
        ...state.terminals,
        [id]: { ...state.terminals[id], zIndex: z + 1 },
      },
    }))
  },
}))
