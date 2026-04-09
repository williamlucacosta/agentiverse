import { memo } from 'react'
import type { SnapGuide } from '../hooks/useSnap'

interface Props {
  guides: SnapGuide[]
}

export default memo(function SnapGuides({ guides }: Props) {
  if (guides.length === 0) return null

  return (
    <>
      {guides.map((g, i) => {
        const isV = g.orientation === 'v'
        const length = isV ? g.end - g.start : g.end - g.start

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              zIndex: 999999,
              pointerEvents: 'none',
              ...(isV
                ? {
                    left: g.pos,
                    top: g.start,
                    width: 0,
                    height: length,
                    borderLeft: '1px dashed rgba(0,255,65,.5)',
                  }
                : {
                    top: g.pos,
                    left: g.start,
                    height: 0,
                    width: length,
                    borderTop: '1px dashed rgba(0,255,65,.5)',
                  }),
              filter: 'drop-shadow(0 0 3px rgba(0,255,65,.6))',
            }}
          >
            {/* Dot at start */}
            <div style={{
              position: 'absolute',
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#00ff41',
              boxShadow: '0 0 4px rgba(0,255,65,.8)',
              ...(isV
                ? { left: -2.5, top: -2.5 }
                : { top: -2.5, left: -2.5 }),
            }} />
            {/* Dot at end */}
            <div style={{
              position: 'absolute',
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#00ff41',
              boxShadow: '0 0 4px rgba(0,255,65,.8)',
              ...(isV
                ? { left: -2.5, bottom: -2.5 }
                : { top: -2.5, right: -2.5 }),
            }} />
          </div>
        )
      })}
    </>
  )
})
