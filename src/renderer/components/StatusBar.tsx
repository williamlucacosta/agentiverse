import { COLORS } from '../lib/theme'

interface Props {
  shell: string
  pid: number
  cols?: number
  rows?: number
}

export default function StatusBar({ shell, pid, cols, rows }: Props) {
  const shellName = shell.split(/[/\\]/).pop()?.replace('.exe', '') || shell

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '5px 16px',
      background: COLORS.surface,
      borderTop: `1px solid ${COLORS.borderDimmer}`,
      fontSize: 9,
      color: COLORS.textMuted,
      letterSpacing: '0.08em',
      flexShrink: 0,
      position: 'relative',
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 1,
        background: `linear-gradient(90deg, transparent, rgba(0,255,65,.06), transparent)`,
      }} />

      <span style={{ padding: '0 13px 0 0', borderRight: `1px solid ${COLORS.borderDimmer}`, color: '#00aa2a', textShadow: '0 0 6px rgba(0,255,65,.25)' }}>
        {shellName}
      </span>
      <span style={{ padding: '0 13px', borderRight: `1px solid ${COLORS.borderDimmer}`, color: COLORS.textNormal }}>
        PID: {pid}
      </span>
      {cols && rows && (
        <span style={{ padding: '0 13px', color: COLORS.textMuted }}>
          {cols}x{rows}
        </span>
      )}
    </div>
  )
}
