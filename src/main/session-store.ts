import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'

const STORE_DIR = join(app.getPath('userData'), 'claude-terminal-collage')
const STORE_FILE = join(STORE_DIR, 'workspace.json')

export interface PersistedTerminal {
  id: string
  x: number
  y: number
  width: number
  height: number
  title: string
  shell: string
  cwd: string
  zIndex: number
}

export interface PersistedWorkspace {
  version: 1
  terminals: PersistedTerminal[]
  canvasOffset: { x: number; y: number }
  canvasZoom: number
}

export function saveWorkspace(state: PersistedWorkspace): void {
  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true })
  }
  writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf-8')
}

export function loadWorkspace(): PersistedWorkspace | null {
  try {
    if (!existsSync(STORE_FILE)) return null
    const data = readFileSync(STORE_FILE, 'utf-8')
    return JSON.parse(data) as PersistedWorkspace
  } catch {
    return null
  }
}
