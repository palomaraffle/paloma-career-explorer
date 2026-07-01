import { useState } from 'react'
import type { FitRead } from '../types'
import { DIMENSION_LABELS } from '../types'

export default function FitBars({ fit }: { fit: FitRead[] }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="fit">
      {fit.map((f) => (
        <div key={f.dimension}>
          <div
            className={`fit-row ${f.score < 0.4 ? 'thin' : ''}`}
            onMouseEnter={() => setOpen(f.dimension)}
            onMouseLeave={() => setOpen(null)}
          >
            <span className="lbl">{DIMENSION_LABELS[f.dimension]}</span>
            <div className="fit-track" role="img" aria-label={`${DIMENSION_LABELS[f.dimension]} fit ${(f.score * 100).toFixed(0)} percent`}>
              <div className="fit-fill" style={{ width: `${Math.round(f.score * 100)}%` }} />
            </div>
          </div>
          {open === f.dimension && (
            <div style={{ fontSize: 11.5, color: 'var(--ink-2)', padding: '2px 0 4px 120px' }}>{f.note}</div>
          )}
        </div>
      ))}
    </div>
  )
}
