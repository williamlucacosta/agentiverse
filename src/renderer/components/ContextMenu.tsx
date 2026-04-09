import { useEffect, useRef, memo } from 'react'
import { COLORS } from '../lib/theme'

export interface MenuItem {
  label: string
  onClick: () => void
}

interface Props {
  x: number
  y: number
  items: MenuItem[]
  onClose: () => void
}

export default memo(function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    // Delay to avoid the same click that opened the menu from closing it
    const id = setTimeout(() => document.addEventListener('mousedown', handler), 10)
    return () => {
      clearTimeout(id)
      document.removeEventListener('mousedown', handler)
    }
  }, [onClose])

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        left: x,
        top: y,
        zIndex: 9999999,
        minWidth: 180,
        background: COLORS.surface,
        border: `1px solid ${COLORS.borderDim}`,
        borderRadius: 6,
        padding: '4px 0',
        boxShadow: `0 4px 24px rgba(0,0,0,.7), 0 0 0 1px ${COLORS.glowPrimaryFaint}, inset 0 0 40px rgba(0,20,5,.5)`,
        fontFamily: "'Courier New', monospace",
      }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          onClick={() => { item.onClick(); onClose() }}
          style={{
            padding: '8px 16px',
            fontSize: 11,
            letterSpacing: '0.08em',
            color: COLORS.textBright,
            cursor: 'pointer',
            transition: 'background 0.1s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(0,255,65,.06)'
            e.currentTarget.style.color = COLORS.primary
            e.currentTarget.style.textShadow = '0 0 8px rgba(0,255,65,.4)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent'
            e.currentTarget.style.color = COLORS.textBright
            e.currentTarget.style.textShadow = 'none'
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  )
})
