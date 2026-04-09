import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'
import { IPC } from '../shared/ipc-channels'

export interface TerminalAPI {
  createPty(shell?: string, cwd?: string): Promise<{ id: string; shell: string; pid: number }>
  writePty(id: string, data: string): void
  resizePty(id: string, cols: number, rows: number): void
  destroyPty(id: string): void
  onPtyData(id: string, callback: (data: string) => void): () => void
  onPtyExit(id: string, callback: (code: number) => void): () => void
  onBeforeClose(callback: () => void): () => void
  saveSession(state: unknown): Promise<void>
  loadSession(): Promise<unknown>
  minimizeWindow(): void
  maximizeWindow(): void
  closeWindow(): void
}

const api: TerminalAPI = {
  createPty: (shell?: string, cwd?: string) =>
    ipcRenderer.invoke(IPC.PTY_CREATE, shell, cwd),

  writePty: (id: string, data: string) =>
    ipcRenderer.send(IPC.PTY_WRITE, id, data),

  resizePty: (id: string, cols: number, rows: number) =>
    ipcRenderer.send(IPC.PTY_RESIZE, id, cols, rows),

  destroyPty: (id: string) =>
    ipcRenderer.send(IPC.PTY_DESTROY, id),

  onPtyData: (id: string, callback: (data: string) => void) => {
    const channel = `${IPC.PTY_DATA}:${id}`
    const listener = (_event: IpcRendererEvent, data: string) => callback(data)
    ipcRenderer.on(channel, listener)
    return () => { ipcRenderer.removeListener(channel, listener) }
  },

  onPtyExit: (id: string, callback: (code: number) => void) => {
    const channel = `${IPC.PTY_EXIT}:${id}`
    const listener = (_event: IpcRendererEvent, code: number) => callback(code)
    ipcRenderer.on(channel, listener)
    return () => { ipcRenderer.removeListener(channel, listener) }
  },

  onBeforeClose: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('app:before-close', listener)
    return () => { ipcRenderer.removeListener('app:before-close', listener) }
  },

  saveSession: (state: unknown) =>
    ipcRenderer.invoke(IPC.SESSION_SAVE, state),

  loadSession: () =>
    ipcRenderer.invoke(IPC.SESSION_LOAD),

  minimizeWindow: () => ipcRenderer.send(IPC.APP_MINIMIZE),
  maximizeWindow: () => ipcRenderer.send(IPC.APP_MAXIMIZE),
  closeWindow: () => ipcRenderer.send(IPC.APP_CLOSE),
}

contextBridge.exposeInMainWorld('terminalAPI', api)
