import * as pty from 'node-pty'
import { BrowserWindow } from 'electron'
import { IPC } from '../shared/ipc-channels'

interface PtyInstance {
  process: pty.IPty
  shell: string
}

const ptys = new Map<string, PtyInstance>()

function getDefaultShell(): string {
  if (process.platform === 'win32') {
    return process.env.COMSPEC || 'powershell.exe'
  }
  return process.env.SHELL || '/bin/bash'
}

/**
 * Inject a shell-init command that sets the terminal title to $PWD
 * on every prompt. This lets xterm.js onTitleChange track the cwd.
 */
function injectCwdTracking(ptyProcess: pty.IPty, shellPath: string): void {
  const shell = shellPath.toLowerCase()

  setTimeout(() => {
    if (shell.includes('powershell') || shell.includes('pwsh')) {
      // PowerShell: override prompt to set title = cwd, then clear
      ptyProcess.write(
        'function prompt{$host.ui.RawUI.WindowTitle=$PWD.Path;"PS $($PWD.Path)> "};cls\r'
      )
    } else if (shell.includes('bash') || shell.includes('zsh') || shell.includes('sh')) {
      // Bash/Zsh: PROMPT_COMMAND sets title via OSC 2
      ptyProcess.write(
        'export PROMPT_COMMAND=\'echo -ne "\\033]0;${PWD}\\007"\';clear\r'
      )
    } else if (shell.includes('cmd')) {
      // cmd.exe: limited support, set title once
      ptyProcess.write('title %CD%\r')
    }
  }, 400)
}

export function createPty(
  id: string,
  window: BrowserWindow,
  shell?: string,
  cwd?: string
): { id: string; shell: string; pid: number } {
  const shellPath = shell || getDefaultShell()
  const cols = 80
  const rows = 24

  const ptyProcess = pty.spawn(shellPath, [], {
    name: 'xterm-256color',
    cols,
    rows,
    cwd: cwd || process.env.HOME || process.env.USERPROFILE || '.',
    env: process.env as Record<string, string>,
  })

  ptyProcess.onData((data) => {
    if (!window.isDestroyed()) {
      window.webContents.send(`${IPC.PTY_DATA}:${id}`, data)
    }
  })

  ptyProcess.onExit(({ exitCode }) => {
    if (!window.isDestroyed()) {
      window.webContents.send(`${IPC.PTY_EXIT}:${id}`, exitCode)
    }
    ptys.delete(id)
  })

  ptys.set(id, { process: ptyProcess, shell: shellPath })

  // Inject cwd tracking into the shell
  injectCwdTracking(ptyProcess, shellPath)

  return { id, shell: shellPath, pid: ptyProcess.pid }
}

export function writeToPty(id: string, data: string): void {
  ptys.get(id)?.process.write(data)
}

export function resizePty(id: string, cols: number, rows: number): void {
  try {
    ptys.get(id)?.process.resize(cols, rows)
  } catch {
    // ignore resize errors on dead processes
  }
}

export function destroyPty(id: string): void {
  const instance = ptys.get(id)
  if (instance) {
    instance.process.kill()
    ptys.delete(id)
  }
}

export function destroyAll(): void {
  for (const [id] of ptys) {
    destroyPty(id)
  }
}
