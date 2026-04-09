import type { TerminalAPI } from '../../preload/index'

declare global {
  interface Window {
    terminalAPI: TerminalAPI
  }
}

export const terminalAPI = window.terminalAPI
