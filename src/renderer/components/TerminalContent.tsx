import { useEffect } from 'react'
import { useTerminal } from '../hooks/useTerminal'
import { COLORS } from '../lib/theme'
import CRTOverlay from './CRTOverlay'

interface Props {
  ptyId: string
  onDimensions?: (cols: number, rows: number) => void
  onCwdChange?: (cwd: string) => void
}

export default function TerminalContent({ ptyId, onDimensions, onCwdChange }: Props) {
  const { containerRef, dimensions, cwd } = useTerminal({ ptyId })

  useEffect(() => {
    if (onDimensions) onDimensions(dimensions.cols, dimensions.rows)
  }, [dimensions.cols, dimensions.rows, onDimensions])

  useEffect(() => {
    if (onCwdChange && cwd) onCwdChange(cwd)
  }, [cwd, onCwdChange])

  return (
    <div style={{
      flex: 1,
      position: 'relative',
      overflow: 'hidden',
      background: COLORS.background,
    }}>
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          inset: 0,
          padding: '4px 8px',
        }}
      />
      <CRTOverlay showSweep={true} />
    </div>
  )
}
