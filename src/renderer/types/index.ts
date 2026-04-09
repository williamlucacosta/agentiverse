export interface TerminalState {
  id: string
  x: number
  y: number
  width: number
  height: number
  title: string
  shell: string
  pid: number
  zIndex: number
  isMinimized: boolean
  cwd: string
}

export type AppPhase = 'launch' | 'boot' | 'workspace'
