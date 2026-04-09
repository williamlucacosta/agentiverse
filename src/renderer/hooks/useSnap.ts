import { useWorkspaceStore } from '../store/workspace-store'
import type { TerminalState } from '../types'

const SNAP_DISTANCE = 12
const SNAP_GAP = 6
const GUIDE_EXTEND = 40   // how far guides extend beyond terminals

export interface SnapGuide {
  orientation: 'h' | 'v'
  pos: number
  start: number
  end: number
}

export function snapPosition(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number
): { snapped: { x: number; y: number }; guides: SnapGuide[] } {
  const others = getOthers(id)
  const guides: SnapGuide[] = []

  let sx = x, sy = y
  let bestDx = SNAP_DISTANCE + 1
  let bestDy = SNAP_DISTANCE + 1
  let snapXLine = 0, snapYLine = 0
  // Track which other terminal triggered the snap for guide extent
  let snapXOther: TerminalState | null = null
  let snapYOther: TerminalState | null = null

  const l = x, r = x + width, t = y, b = y + height
  const cx = x + width / 2, cy = y + height / 2

  for (const o of others) {
    const ol = o.x, or2 = o.x + o.width, ot = o.y, ob = o.y + o.height
    const ocx = o.x + o.width / 2, ocy = o.y + o.height / 2

    // X snaps
    check(l, ol, 0, ol); check(l, or2 + SNAP_GAP, 0, or2)
    check(r, or2, width, or2); check(r, ol - SNAP_GAP, width, ol)
    check(cx, ocx, width / 2, ocx)

    function check(edge: number, target: number, offset: number, line: number) {
      const d = Math.abs(edge - target)
      if (d < bestDx) { bestDx = d; sx = target - offset; snapXLine = line; snapXOther = o }
    }

    // Y snaps
    checkY(t, ot, 0, ot); checkY(t, ob + SNAP_GAP, 0, ob)
    checkY(b, ob, height, ob); checkY(b, ot - SNAP_GAP, height, ot)
    checkY(cy, ocy, height / 2, ocy)

    function checkY(edge: number, target: number, offset: number, line: number) {
      const d = Math.abs(edge - target)
      if (d < bestDy) { bestDy = d; sy = target - offset; snapYLine = line; snapYOther = o }
    }
  }

  if (bestDx <= SNAP_DISTANCE && snapXOther) {
    const o = snapXOther
    const minY = Math.min(sy, o.y) - GUIDE_EXTEND
    const maxY = Math.max(sy + height, o.y + o.height) + GUIDE_EXTEND
    guides.push({ orientation: 'v', pos: snapXLine, start: minY, end: maxY })
  }
  if (bestDy <= SNAP_DISTANCE && snapYOther) {
    const o = snapYOther
    const minX = Math.min(sx, o.x) - GUIDE_EXTEND
    const maxX = Math.max(sx + width, o.x + o.width) + GUIDE_EXTEND
    guides.push({ orientation: 'h', pos: snapYLine, start: minX, end: maxX })
  }

  return {
    snapped: { x: bestDx <= SNAP_DISTANCE ? sx : x, y: bestDy <= SNAP_DISTANCE ? sy : y },
    guides,
  }
}

export function snapSize(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number
): { result: { width: number; height: number; x: number; y: number }; guides: SnapGuide[] } {
  const others = getOthers(id)
  const guides: SnapGuide[] = []

  let sw = width, sh = height, sx = x, sy = y
  let bestDr = SNAP_DISTANCE + 1, bestDb = SNAP_DISTANCE + 1
  let bestDl = SNAP_DISTANCE + 1, bestDt = SNAP_DISTANCE + 1
  let snapR: { line: number; other: TerminalState } | null = null
  let snapB: { line: number; other: TerminalState } | null = null
  let snapL: { line: number; other: TerminalState } | null = null
  let snapT: { line: number; other: TerminalState } | null = null

  const r = x + width, b = y + height

  for (const o of others) {
    const ol = o.x, or2 = o.x + o.width, ot = o.y, ob = o.y + o.height
    let d: number

    // Right edge
    d = Math.abs(r - or2); if (d < bestDr) { bestDr = d; sw = or2 - x; snapR = { line: or2, other: o } }
    d = Math.abs(r - ol - SNAP_GAP); if (d < bestDr) { bestDr = d; sw = ol - SNAP_GAP - x; snapR = { line: ol, other: o } }

    // Bottom edge
    d = Math.abs(b - ob); if (d < bestDb) { bestDb = d; sh = ob - y; snapB = { line: ob, other: o } }
    d = Math.abs(b - ot - SNAP_GAP); if (d < bestDb) { bestDb = d; sh = ot - SNAP_GAP - y; snapB = { line: ot, other: o } }

    // Left edge
    d = Math.abs(x - ol); if (d < bestDl) { bestDl = d; sx = ol; sw = r - ol; snapL = { line: ol, other: o } }
    d = Math.abs(x - or2 - SNAP_GAP); if (d < bestDl) { bestDl = d; sx = or2 + SNAP_GAP; sw = r - sx; snapL = { line: or2, other: o } }

    // Top edge
    d = Math.abs(y - ot); if (d < bestDt) { bestDt = d; sy = ot; sh = b - ot; snapT = { line: ot, other: o } }
    d = Math.abs(y - ob - SNAP_GAP); if (d < bestDt) { bestDt = d; sy = ob + SNAP_GAP; sh = b - sy; snapT = { line: ob, other: o } }
  }

  const fx = bestDl <= SNAP_DISTANCE ? sx : x
  const fy = bestDt <= SNAP_DISTANCE ? sy : y
  const fw = bestDr <= SNAP_DISTANCE || bestDl <= SNAP_DISTANCE ? sw : width
  const fh = bestDb <= SNAP_DISTANCE || bestDt <= SNAP_DISTANCE ? sh : height

  // Build guides for snapped edges
  if (bestDr <= SNAP_DISTANCE && snapR) {
    const o = snapR.other
    const minY = Math.min(fy, o.y) - GUIDE_EXTEND
    const maxY = Math.max(fy + fh, o.y + o.height) + GUIDE_EXTEND
    guides.push({ orientation: 'v', pos: snapR.line, start: minY, end: maxY })
  }
  if (bestDl <= SNAP_DISTANCE && snapL) {
    const o = snapL.other
    const minY = Math.min(fy, o.y) - GUIDE_EXTEND
    const maxY = Math.max(fy + fh, o.y + o.height) + GUIDE_EXTEND
    guides.push({ orientation: 'v', pos: snapL.line, start: minY, end: maxY })
  }
  if (bestDb <= SNAP_DISTANCE && snapB) {
    const o = snapB.other
    const minX = Math.min(fx, o.x) - GUIDE_EXTEND
    const maxX = Math.max(fx + fw, o.x + o.width) + GUIDE_EXTEND
    guides.push({ orientation: 'h', pos: snapB.line, start: minX, end: maxX })
  }
  if (bestDt <= SNAP_DISTANCE && snapT) {
    const o = snapT.other
    const minX = Math.min(fx, o.x) - GUIDE_EXTEND
    const maxX = Math.max(fx + fw, o.x + o.width) + GUIDE_EXTEND
    guides.push({ orientation: 'h', pos: snapT.line, start: minX, end: maxX })
  }

  return { result: { width: fw, height: fh, x: fx, y: fy }, guides }
}

function getOthers(excludeId: string): TerminalState[] {
  const { terminals } = useWorkspaceStore.getState()
  return Object.values(terminals).filter(t => t.id !== excludeId && !t.isMinimized)
}
