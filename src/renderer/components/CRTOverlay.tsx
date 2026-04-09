import { memo } from 'react'
import '../styles/crt-effects.css'

interface Props {
  showSweep?: boolean
}

export default memo(function CRTOverlay({ showSweep = true }: Props) {
  return (
    <>
      <div className="crt-scanlines" />
      <div className="crt-vignette" />
      {showSweep && <div className="crt-sweep" />}
    </>
  )
})
