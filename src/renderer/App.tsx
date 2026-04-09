import { useWorkspaceStore } from './store/workspace-store'
import BootSequence from './components/BootSequence'
import Workspace from './components/Workspace'
import MatrixRain from './components/MatrixRain'
import CRTOverlay from './components/CRTOverlay'
import FPSCounter from './components/FPSCounter'
import '@xterm/xterm/css/xterm.css'
import './styles/globals.css'
import './styles/crt-effects.css'

export default function App() {
  const phase = useWorkspaceStore(s => s.phase)
  const setPhase = useWorkspaceStore(s => s.setPhase)

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#000' }}>
      {/* FPS counter - always visible */}
      <FPSCounter />

      {/* Boot phases */}
      {(phase === 'launch' || phase === 'boot') && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 50 }}>
          <MatrixRain />
          <CRTOverlay />
          <BootSequence onComplete={() => setPhase('workspace')} />
        </div>
      )}

      {/* Workspace */}
      {phase === 'workspace' && <Workspace />}
    </div>
  )
}
