import { memo } from 'react'
import { COLORS } from '../lib/theme'

interface Props {
  onNewTerminal: () => void
  onNewClaude: () => void
  terminalCount: number
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomReset: () => void
}

const ToolbarButton = memo(function ToolbarButton({ label, onClick, highlight }: { label: string; onClick: () => void; highlight?: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '7px 16px',
        background: 'transparent',
        border: `1px solid ${highlight ? COLORS.primary : COLORS.borderDim}`,
        color: highlight ? COLORS.primary : COLORS.textNormal,
        fontFamily: "'Courier New', monospace",
        fontSize: '9.5px',
        letterSpacing: '0.12em',
        cursor: 'pointer',
        borderRadius: 3,
        transition: 'all 0.18s',
        textShadow: highlight ? `0 0 8px ${COLORS.glowPrimary}` : 'none',
        whiteSpace: 'nowrap' as const,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = COLORS.primaryDim
        e.currentTarget.style.color = COLORS.primaryDim
        e.currentTarget.style.background = 'rgba(0,255,65,.03)'
        e.currentTarget.style.boxShadow = '0 0 12px rgba(0,255,65,.05)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = highlight ? COLORS.primary : COLORS.borderDim
        e.currentTarget.style.color = highlight ? COLORS.primary : COLORS.textNormal
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {label}
    </button>
  )
})

export default memo(function Toolbar({ onNewTerminal, onNewClaude, terminalCount, zoom, onZoomIn, onZoomOut, onZoomReset }: Props) {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '10px 20px',
      background: `${COLORS.surface}ee`,
      borderTop: `1px solid ${COLORS.borderDim}`,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: '9px',
        letterSpacing: '0.14em',
        color: COLORS.textMuted,
        marginRight: 8,
      }}>
        <div
          className="crt-pulse"
          style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS.primary }}
        />
        CLAUDE TERMINAL
      </div>

      <div style={{ width: 1, height: 20, background: COLORS.borderDimmer }} />

      <ToolbarButton label="+ TERMINAL" onClick={onNewTerminal} />
      <ToolbarButton label="+ CLAUDE" onClick={onNewClaude} highlight />

      <div style={{ width: 1, height: 20, background: COLORS.borderDimmer }} />

      <ToolbarButton label="-" onClick={onZoomOut} />
      <span
        onClick={onZoomReset}
        style={{
          fontSize: 9,
          color: COLORS.textMuted,
          letterSpacing: '0.08em',
          cursor: 'pointer',
          padding: '0 4px',
          minWidth: 40,
          textAlign: 'center',
        }}
      >
        {Math.round(zoom * 100)}%
      </span>
      <ToolbarButton label="+" onClick={onZoomIn} />

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 9, color: COLORS.textMuted, letterSpacing: '0.08em' }}>
          {terminalCount} terminal{terminalCount !== 1 ? 's' : ''}
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { bg: COLORS.dotMinimize, fn: () => window.terminalAPI.minimizeWindow() },
            { bg: COLORS.dotExpand, fn: () => window.terminalAPI.maximizeWindow() },
            { bg: COLORS.dotClose, fn: () => window.terminalAPI.closeWindow() },
          ].map((d, i) => (
            <div key={i} onClick={d.fn} style={{ width: 10, height: 10, borderRadius: '50%', background: d.bg, cursor: 'pointer' }} />
          ))}
        </div>
      </div>
    </div>
  )
})
