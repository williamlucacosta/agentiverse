import { useState, useRef, useEffect, useCallback } from 'react'
import { COLORS } from '../lib/theme'

interface Props {
  title: string
  isActive: boolean
  onClose: () => void
  onMinimize: () => void
  onMaximize: () => void
  onRename: (name: string) => void
}

export default function TitleBar({ title, isActive, onClose, onMinimize, onMaximize, onRename }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const commit = useCallback(() => {
    setEditing(false)
    const trimmed = draft.trim()
    if (trimmed && trimmed !== title) {
      onRename(trimmed)
    } else {
      setDraft(title)
    }
  }, [draft, title, onRename])

  const startEdit = useCallback(() => {
    setDraft(title)
    setEditing(true)
  }, [title])

  return (
    <div
      className="terminal-titlebar"
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px 16px',
        background: COLORS.surface,
        borderBottom: `1px solid ${COLORS.borderDim}`,
        flexShrink: 0,
        position: 'relative',
        cursor: 'move',
      }}
    >
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 1,
        background: `linear-gradient(90deg, transparent, ${isActive ? 'rgba(0,255,65,.12)' : 'rgba(0,255,65,.05)'}, transparent)`,
      }} />

      {/* Traffic lights */}
      <div className="app-no-drag" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
        {[
          { color: COLORS.dotClose, onClick: onClose },
          { color: COLORS.dotMinimize, onClick: onMinimize },
          { color: COLORS.dotExpand, onClick: onMaximize },
        ].map((dot, i) => (
          <div
            key={i}
            onClick={(e) => { e.stopPropagation(); dot.onClick() }}
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: dot.color,
              cursor: 'pointer',
              transition: 'filter 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.3)')}
            onMouseLeave={e => (e.currentTarget.style.filter = '')}
          />
        ))}
      </div>

      {/* Title — click to edit inline */}
      <div
        className="app-no-drag"
        style={{
          flex: 1,
          textAlign: 'center',
          fontSize: 10,
          letterSpacing: '0.26em',
          color: COLORS.textNormal,
        }}
      >
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={e => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') { setDraft(title); setEditing(false) }
            }}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: `1px solid ${COLORS.primary}`,
              outline: 'none',
              color: COLORS.primary,
              fontFamily: "'Courier New', monospace",
              fontSize: 10,
              letterSpacing: '0.26em',
              textAlign: 'center',
              textTransform: 'uppercase',
              width: '80%',
              padding: '2px 4px',
              caretColor: COLORS.primary,
            }}
          />
        ) : (
          <span
            onClick={startEdit}
            className="crt-glitch"
            style={{ cursor: 'text' }}
          >
            // {title.toUpperCase()}
          </span>
        )}
      </div>

      {/* Online indicator */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: '9.5px',
        letterSpacing: '0.14em',
        color: COLORS.textNormal,
      }}>
        <div
          className="crt-pulse"
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: COLORS.primary,
            boxShadow: `0 0 5px rgba(0,255,65,.7)`,
          }}
        />
        ACTIVE
      </div>
    </div>
  )
}
