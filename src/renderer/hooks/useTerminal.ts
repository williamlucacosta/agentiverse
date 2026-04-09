import { useEffect, useRef, useCallback, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { XTERM_THEME } from '../lib/theme'
import { terminalAPI } from '../lib/terminal-api'

interface UseTerminalOptions {
  ptyId: string
}

export function useTerminal({ ptyId }: UseTerminalOptions) {
  const containerRef = useRef<HTMLDivElement>(null)
  const terminalRef = useRef<Terminal | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  const [dimensions, setDimensions] = useState({ cols: 80, rows: 24 })
  const [cwd, setCwd] = useState('')

  const fit = useCallback(() => {
    if (fitAddonRef.current && terminalRef.current) {
      try {
        fitAddonRef.current.fit()
        const { cols, rows } = terminalRef.current
        setDimensions({ cols, rows })
        terminalAPI.resizePty(ptyId, cols, rows)
      } catch { /* */ }
    }
  }, [ptyId])

  useEffect(() => {
    if (!containerRef.current) return

    const terminal = new Terminal({
      theme: XTERM_THEME,
      fontFamily: "'Courier New', monospace",
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: true,
      cursorStyle: 'block',
      allowTransparency: true,
      scrollback: 2000,
    })

    const fitAddon = new FitAddon()
    terminal.loadAddon(fitAddon)
    terminal.open(containerRef.current)

    terminalRef.current = terminal
    fitAddonRef.current = fitAddon

    const fitTimer = setTimeout(() => {
      try {
        fitAddon.fit()
        const { cols, rows } = terminal
        setDimensions({ cols, rows })
        terminalAPI.resizePty(ptyId, cols, rows)
      } catch { /* */ }
    }, 100)

    // User input -> PTY
    const dataDisposable = terminal.onData((data) => {
      terminalAPI.writePty(ptyId, data)
    })

    // PTY output -> terminal
    const cleanupData = terminalAPI.onPtyData(ptyId, (data) => {
      terminal.write(data)
    })

    const cleanupExit = terminalAPI.onPtyExit(ptyId, () => {
      terminal.write('\r\n\x1b[90m[Process exited]\x1b[0m\r\n')
    })

    // Track cwd via title changes (shell sets title = cwd)
    const titleDisposable = terminal.onTitleChange((title) => {
      if (title && title.length > 0) {
        setCwd(title)
      }
    })

    // Resize observer
    let resizeTimer: ReturnType<typeof setTimeout>
    const observer = new ResizeObserver(() => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        try {
          fitAddon.fit()
          const { cols, rows } = terminal
          setDimensions({ cols, rows })
          terminalAPI.resizePty(ptyId, cols, rows)
        } catch { /* */ }
      }, 50)
    })
    observer.observe(containerRef.current)

    return () => {
      clearTimeout(fitTimer)
      clearTimeout(resizeTimer)
      observer.disconnect()
      dataDisposable.dispose()
      titleDisposable.dispose()
      cleanupData()
      cleanupExit()
      terminal.dispose()
      terminalRef.current = null
      fitAddonRef.current = null
    }
  }, [ptyId])

  return { containerRef, dimensions, cwd, fit }
}
