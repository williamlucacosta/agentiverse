import { ipcMain, BrowserWindow } from 'electron'
import { IPC } from '../shared/ipc-channels'
import { createPty, writeToPty, resizePty, destroyPty } from './pty-manager'
import { saveWorkspace, loadWorkspace } from './session-store'

export function registerIpcHandlers(window: BrowserWindow): void {
  ipcMain.handle(IPC.PTY_CREATE, (_event, shell?: string, cwd?: string) => {
    try {
      const id = crypto.randomUUID()
      const result = createPty(id, window, shell, cwd)
      console.log('[IPC] PTY created:', result)
      return result
    } catch (err) {
      console.error('[IPC] PTY create failed:', err)
      throw err
    }
  })

  ipcMain.on(IPC.PTY_WRITE, (_event, id: string, data: string) => {
    writeToPty(id, data)
  })

  ipcMain.on(IPC.PTY_RESIZE, (_event, id: string, cols: number, rows: number) => {
    resizePty(id, cols, rows)
  })

  ipcMain.on(IPC.PTY_DESTROY, (_event, id: string) => {
    destroyPty(id)
  })

  ipcMain.handle(IPC.SESSION_SAVE, (_event, state) => {
    saveWorkspace(state)
  })

  ipcMain.handle(IPC.SESSION_LOAD, () => {
    return loadWorkspace()
  })

  ipcMain.on(IPC.APP_MINIMIZE, () => {
    window.minimize()
  })

  ipcMain.on(IPC.APP_MAXIMIZE, () => {
    if (window.isMaximized()) {
      window.unmaximize()
    } else {
      window.maximize()
    }
  })

  ipcMain.on(IPC.APP_CLOSE, () => {
    window.close()
  })
}
