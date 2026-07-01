import { useMemo, useState } from 'react'
import { useStore, newAction } from '../store'
import type { Action } from '../types'
import { bridgesForDirection } from '../lib/bridges'
import { personName } from '../lib/people'

const CELEBRATIONS = [
  'That is how directions become paths.',
  'Small moves compound — this one counts.',
  'One more door you actually knocked on.',
  'Momentum looks exactly like this.',
]

export default function Momentum() {
  const actions = useStore((s) => s.actions)
  const directions = useStore((s) => s.directions)
  const people = useStore((s) => s.people)
  const sources = useStore((s) => s.sources)
  const addAction = useStore((s) => s.addAction)
  const toggleAction = useStore((s) => s.toggleAction)
  const removeAction = useStore((s) => s.removeAction)
  const setSpace = useStore((s) => s.setSpace)

  const [custom, setCustom] = useState('')

  const open = actions.filter((a) => a.status === 'open')
  const done = actions.filter((a) => a.status === 'done').sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))

  const chosen = useMemo(
    () =>
      directions
        .filter((d) => d.reaction === 'love' || d.reaction === 'curious')
        .sort((a, b) => (b.reaction === 'love' ? 1 : 0) - (a.reaction === 'love' ? 1 : 0)),
    [directions],
  )

  /** A handful of high-value suggestions, never a backlog. */
  const suggest = () => {
    const budget = Math.max(0, 5 - open.length)
    if (budget === 0) return
    const fresh: Action[] = []
    const existingKeys = new Set(actions.map((a) => `${a.directionId}|${a.personId ?? a.text}`))

    outer: for (const d of chosen) {
      // 1) the single best outreach for this direction
      const top = bridgesForDirection(d, people, sources, 1)[0]
      if (top) {
        const key = `${d.id}|${top.person.id}`
        if (!existingKeys.has(key)) {
          fresh.push(
            newAction({
              text: `Reach out to ${personName(top.person)} about "${d.title}" — ${top.reach.type === 'direct' ? 'a direct message' : `ask ${top.reach.via} for the intro`}`,
              kind: 'outreach',
              directionId: d.id,
              directionTitle: d.title,
              personId: top.person.id,
              personName: personName(top.person),
              suggested: true,
            }),
          )
          existingKeys.add(key)
          if (fresh.length >= budget) break outer
        }
      }
      // 2) one small experiment
      const exp = d.experiments.find((e) => !existingKeys.has(`${d.id}|${e}`))
      if (exp) {
        fresh.push(
          newAction({
            text: exp,
            kind: 'experiment',
            directionId: d.id,
            directionTitle: d.title,
            suggested: true,
          }),
        )
        existingKeys.add(`${d.id}|${exp}`)
        if (fresh.length >= budget) break outer
      }
    }
    fresh.forEach(addAction)
  }

  return (
    <div>
      <h1 className="space-title">Momentum</h1>
      <p className="space-sub">
        Insight into motion. A handful of concrete moves at a time — each tied to a person or a
        small experiment — never an overwhelming backlog.
      </p>

      {done.length > 0 && (
        <div className="celebrate">
          <b>{done.length} move{done.length > 1 ? 's' : ''} completed.</b>{' '}
          {CELEBRATIONS[done.length % CELEBRATIONS.length]}{' '}
          {open.length === 0 && 'Ready for the next few?'}
        </div>
      )}

      {chosen.length === 0 && actions.length === 0 ? (
        <div className="empty-state card">
          <h3>Momentum follows conviction</h3>
          <p>
            Mark a direction as <i>love it</i> or <i>curious</i> and I'll turn it into two or three
            concrete moves — a person to reach, an experiment to run.
          </p>
          <button className="btn primary" onClick={() => setSpace('directions')}>Back to Directions</button>
        </div>
      ) : (
        <>
          <div className="dir-toolbar">
            <button className="btn primary" onClick={suggest} disabled={open.length >= 5 || chosen.length === 0}>
              {open.length >= 5 ? 'Finish a move first (5 open max)' : '✦ Suggest my next moves'}
            </button>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16 }}>Next moves</h3>
            {open.length === 0 && (
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                Nothing open. {chosen.length > 0 ? 'Ask for suggestions above, or add your own below.' : ''}
              </p>
            )}
            {open.map((a) => (
              <ActionRow key={a.id} a={a} onToggle={() => toggleAction(a.id)} onRemove={() => removeAction(a.id)} />
            ))}

            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <input
                className="field"
                placeholder="Add your own move…"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && custom.trim()) {
                    addAction(newAction({ text: custom.trim(), kind: 'custom', suggested: false }))
                    setCustom('')
                  }
                }}
              />
              <button
                className="btn"
                disabled={!custom.trim()}
                onClick={() => {
                  addAction(newAction({ text: custom.trim(), kind: 'custom', suggested: false }))
                  setCustom('')
                }}
              >
                Add
              </button>
            </div>
          </div>

          {done.length > 0 && (
            <>
              <div className="section-label">Done</div>
              <div className="card">
                {done.map((a) => (
                  <ActionRow key={a.id} a={a} onToggle={() => toggleAction(a.id)} onRemove={() => removeAction(a.id)} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function ActionRow({ a, onToggle, onRemove }: { a: Action; onToggle: () => void; onRemove: () => void }) {
  return (
    <div className={`action-row ${a.status === 'done' ? 'done' : ''}`}>
      <button className="action-check" onClick={onToggle} aria-label="Mark done">✓</button>
      <div style={{ flex: 1 }}>
        <div className="action-text">{a.text}</div>
        <div className="action-meta">
          {a.kind === 'outreach' ? 'Outreach' : a.kind === 'experiment' ? 'Experiment' : 'Your move'}
          {a.directionTitle && <> · <span className="pill">{a.directionTitle}</span></>}
        </div>
      </div>
      <button className="btn quiet small" onClick={onRemove} title="Remove">✕</button>
    </div>
  )
}
