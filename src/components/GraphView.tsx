import { useMemo, useRef, useState } from 'react'
import { forceSimulation, forceX, forceY, forceCollide } from 'd3-force'
import type { Person, Source } from '../types'
import { INDUSTRY_COLORS } from '../lib/taxonomy'
import { personName } from '../lib/people'

interface Node {
  p: Person
  x: number
  y: number
  r: number
  direct: boolean
}

interface ClusterLabel {
  industry: string
  x: number
  y: number
  count: number
}

const W = 920
const H = 560

const R_BY_SENIORITY = { exec: 7.5, senior: 5.5, mid: 4.2, early: 3.2 } as const

function isDirect(p: Person, sources: Source[]): boolean {
  return p.sourceIds.some((id) => sources.find((s) => s.id === id)?.reach === 'direct')
}

/** Run the force layout synchronously (memoized) — clusters by industry. */
function layout(people: Person[], sources: Source[]): { nodes: Node[]; labels: ClusterLabel[] } {
  const byInd = new Map<string, Person[]>()
  for (const p of people) {
    const arr = byInd.get(p.industry) ?? []
    arr.push(p)
    byInd.set(p.industry, arr)
  }
  const industries = [...byInd.entries()].sort((a, b) => b[1].length - a[1].length)
  const centers = new Map<string, { x: number; y: number }>()
  const n = industries.length
  industries.forEach(([ind, ps], i) => {
    if (n === 1) {
      centers.set(ind, { x: W / 2, y: H / 2 })
      return
    }
    // biggest cluster near center, the rest on an ellipse
    if (i === 0 && n > 4) {
      centers.set(ind, { x: W / 2, y: H / 2 })
    } else {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2
      const rx = W * 0.34
      const ry = H * 0.33
      centers.set(ind, { x: W / 2 + rx * Math.cos(angle), y: H / 2 + ry * Math.sin(angle) })
    }
    void ps
  })

  type SimNode = Node & { vx?: number; vy?: number; index?: number }
  const nodes: SimNode[] = people.map((p, i) => {
    const c = centers.get(p.industry)!
    return {
      p,
      // deterministic jitter so layout is stable across renders
      x: c.x + ((i * 37) % 61) - 30,
      y: c.y + ((i * 53) % 47) - 23,
      r: R_BY_SENIORITY[p.seniority],
      direct: isDirect(p, sources),
    }
  })

  const sim = forceSimulation(nodes as any)
    .force('x', forceX<any>((d: SimNode) => centers.get(d.p.industry)!.x).strength(0.09))
    .force('y', forceY<any>((d: SimNode) => centers.get(d.p.industry)!.y).strength(0.11))
    .force('collide', forceCollide<any>((d: SimNode) => d.r + 1.6).iterations(2))
    .stop()

  const ticks = people.length > 700 ? 120 : 220
  for (let i = 0; i < ticks; i++) sim.tick()

  const labels: ClusterLabel[] = industries.map(([ind, ps]) => {
    const members = nodes.filter((nd) => nd.p.industry === ind)
    const cx = members.reduce((s, m) => s + m.x, 0) / members.length
    const minY = Math.min(...members.map((m) => m.y - m.r))
    return { industry: ind, x: cx, y: minY - 12, count: ps.length }
  })

  return { nodes, labels }
}

export default function GraphView({
  people, sources, onSelect, selectedId,
}: {
  people: Person[]
  sources: Source[]
  onSelect: (p: Person | null) => void
  selectedId?: string
}) {
  const { nodes, labels } = useMemo(() => layout(people, sources), [people, sources])

  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const [tooltip, setTooltip] = useState<{ x: number; y: number; p: Person } | null>(null)
  const dragging = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const onWheel = (e: React.WheelEvent) => {
    const factor = e.deltaY < 0 ? 1.12 : 0.89
    setView((v) => {
      const k = Math.min(5, Math.max(0.4, v.k * factor))
      return { ...v, k }
    })
  }

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return
    const { sx, sy, ox, oy } = dragging.current
    setView((v) => ({ ...v, x: ox + (e.clientX - sx), y: oy + (e.clientY - sy) }))
  }
  const onPointerUp = () => { dragging.current = null }

  const showTooltip = (e: React.MouseEvent, p: Person) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, p })
  }

  return (
    <div className="graph-wrap" ref={wrapRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={() => onSelect(null)}
      >
        <g transform={`translate(${view.x + (W / 2) * (1 - view.k)} ${view.y + (H / 2) * (1 - view.k)}) scale(${view.k})`}>
          {labels.map((l) => (
            <text
              key={l.industry}
              x={l.x}
              y={l.y}
              textAnchor="middle"
              style={{ fontSize: 12, fontWeight: 600, fill: INDUSTRY_COLORS[l.industry] ?? '#898781' }}
            >
              {l.industry} · {l.count}
            </text>
          ))}
          {nodes.map((nd) => {
            const color = INDUSTRY_COLORS[nd.p.industry] ?? '#898781'
            const sel = nd.p.id === selectedId
            return (
              <circle
                key={nd.p.id}
                cx={nd.x}
                cy={nd.y}
                r={sel ? nd.r + 2 : nd.r}
                fill={color}
                fillOpacity={nd.direct ? 0.92 : 0.3}
                stroke={sel ? '#16181d' : color}
                strokeWidth={sel ? 2 : nd.direct ? 0 : 1.4}
                strokeDasharray={nd.direct ? undefined : '2.5 2'}
                style={{ cursor: 'pointer', transition: 'r 0.15s' }}
                onClick={(e) => { e.stopPropagation(); onSelect(nd.p) }}
                onMouseEnter={(e) => showTooltip(e, nd.p)}
                onMouseMove={(e) => showTooltip(e, nd.p)}
                onMouseLeave={() => setTooltip(null)}
              />
            )
          })}
        </g>
      </svg>

      {tooltip && (
        <div className="graph-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <div className="t-name">{personName(tooltip.p)}</div>
          <div className="t-role">
            {tooltip.p.position ?? '—'}{tooltip.p.company ? ` · ${tooltip.p.company}` : ''}
          </div>
        </div>
      )}

      <div className="graph-legend">
        {labels.slice(0, 9).map((l) => (
          <span key={l.industry} className="legend-item">
            <span className="legend-dot" style={{ background: INDUSTRY_COLORS[l.industry] ?? '#898781' }} />
            {l.industry}
          </span>
        ))}
        <span className="legend-item" style={{ marginLeft: 'auto' }}>
          <span className="legend-dot" style={{ background: 'var(--ink-2)' }} /> direct
        </span>
        <span className="legend-item">
          <span className="legend-ring" /> via intro
        </span>
        <span className="legend-item" style={{ color: 'var(--muted)' }}>size = seniority · scroll to zoom · drag to pan</span>
      </div>
    </div>
  )
}
