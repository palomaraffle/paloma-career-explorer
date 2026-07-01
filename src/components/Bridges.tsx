import { useMemo, useState } from 'react'
import { useStore, newAction } from '../store'
import type { Direction } from '../types'
import { bridgesForDirection, serendipityForDirection, type BridgeMatch } from '../lib/bridges'
import { personName } from '../lib/people'
import { INDUSTRY_COLORS } from '../lib/taxonomy'

export default function Bridges() {
  const directions = useStore((s) => s.directions)
  const people = useStore((s) => s.people)
  const sources = useStore((s) => s.sources)
  const actions = useStore((s) => s.actions)
  const addAction = useStore((s) => s.addAction)
  const setSpace = useStore((s) => s.setSpace)

  const candidates = useMemo(() => {
    const active = directions.filter((d) => d.reaction !== 'no')
    return [...active].sort(
      (a, b) =>
        (b.reaction === 'love' ? 2 : b.reaction === 'curious' ? 1 : 0) -
          (a.reaction === 'love' ? 2 : a.reaction === 'curious' ? 1 : 0) ||
        b.overall - a.overall,
    )
  }, [directions])

  const [activeId, setActiveId] = useState<string | null>(null)
  const active: Direction | undefined = candidates.find((d) => d.id === activeId) ?? candidates[0]

  const ranked = useMemo(
    () => (active ? bridgesForDirection(active, people, sources, 8) : []),
    [active, people, sources],
  )
  const sparks = useMemo(
    () => (active ? serendipityForDirection(active, people, sources, ranked, 3) : []),
    [active, people, sources, ranked],
  )

  if (directions.length === 0 || people.length === 0) {
    return (
      <div>
        <h1 className="space-title">Bridges</h1>
        <p className="space-sub">For any direction you're weighing, the specific people who can open it.</p>
        <div className="empty-state card">
          <h3>Bridges need two banks</h3>
          <p>
            This space connects your <b>directions</b> to your <b>network</b>. You still need
            {directions.length === 0 ? ' some directions on the board' : ''}
            {directions.length === 0 && people.length === 0 ? ' and' : ''}
            {people.length === 0 ? ' your people imported' : ''}.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            {directions.length === 0 && <button className="btn primary" onClick={() => setSpace('directions')}>Open Directions</button>}
            {people.length === 0 && <button className="btn primary" onClick={() => setSpace('network')}>Open Network</button>}
          </div>
        </div>
      </div>
    )
  }

  const alreadyPlanned = (m: BridgeMatch) =>
    actions.some((a) => a.personId === m.person.id && a.directionId === active?.id)

  const planOutreach = (m: BridgeMatch) => {
    if (!active) return
    addAction(
      newAction({
        text: `Reach out to ${personName(m.person)} about "${active.title}" — ${m.reach.type === 'direct' ? 'direct message' : `ask ${m.reach.via} for the intro`}`,
        kind: 'outreach',
        directionId: active.id,
        directionTitle: active.title,
        personId: m.person.id,
        personName: personName(m.person),
        suggested: false,
      }),
    )
  }

  return (
    <div>
      <h1 className="space-title">Bridges</h1>
      <p className="space-sub">
        Pick a direction. I'll rank the people who can genuinely move you toward it — and surface
        a few you'd never have thought to ask.
      </p>

      <div className="dir-picker">
        {candidates.map((d) => (
          <button
            key={d.id}
            className={`chip ${active?.id === d.id ? 'on' : ''}`}
            onClick={() => setActiveId(d.id)}
          >
            {d.reaction === 'love' ? '♥ ' : d.reaction === 'curious' ? '~ ' : ''}{d.title}
          </button>
        ))}
      </div>

      {active && (
        <>
          <div className="card" style={{ marginBottom: 18 }}>
            <h3 style={{ fontSize: 17 }}>{active.title}</h3>
            <div style={{ fontSize: 13.5, color: 'var(--ink-2)', fontStyle: 'italic', fontFamily: 'var(--font-display)' }}>
              {active.vision}
            </div>

            {ranked.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                Nobody in your current network scores strongly for this direction — that's honest,
                not hopeless. Check the serendipity pass below, or import another source.
              </p>
            ) : (
              ranked.map((m) => (
                <BridgeRow key={m.person.id} m={m} planned={alreadyPlanned(m)} onPlan={() => planOutreach(m)} />
              ))
            )}
          </div>

          {sparks.length > 0 && (
            <div className="card serendipity-card">
              <h3 style={{ fontSize: 16 }}>Serendipity pass</h3>
              <p style={{ fontSize: 12.5, color: 'var(--ink-2)', margin: '2px 0 4px' }}>
                Non-obvious people who connect to this direction sideways. The best conversations often start here.
              </p>
              {sparks.map((m) => (
                <div key={m.person.id} className="bridge-person">
                  <Avatar m={m} />
                  <div>
                    <div className="name-row">
                      <h4>{personName(m.person)}</h4>
                      <ReachBadge m={m} />
                    </div>
                    <div className="spark">{m.serendipity}</div>
                    <div className="outreach">
                      <span className="label">A low-pressure opener</span>
                      {m.outreach}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <button className="btn small" disabled={alreadyPlanned(m)} onClick={() => planOutreach(m)}>
                        {alreadyPlanned(m) ? '✓ In your moves' : 'Add to my moves'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Avatar({ m }: { m: BridgeMatch }) {
  const initials = `${m.person.firstName[0] ?? ''}${m.person.lastName[0] ?? ''}`.toUpperCase()
  return (
    <div
      className={`avatar ${m.reach.type === 'introduced' ? 'introduced' : ''}`}
      style={{ background: INDUSTRY_COLORS[m.person.industry] ?? '#898781' }}
      title={m.person.industry}
    >
      {initials}
    </div>
  )
}

function ReachBadge({ m }: { m: BridgeMatch }) {
  return (
    <span className={`reach-badge ${m.reach.type}`}>
      {m.reach.type === 'direct' ? 'direct reach' : `intro via ${m.reach.via}`}
    </span>
  )
}

function BridgeRow({ m, planned, onPlan }: { m: BridgeMatch; planned: boolean; onPlan: () => void }) {
  return (
    <div className="bridge-person">
      <Avatar m={m} />
      <div>
        <div className="name-row">
          <h4>{personName(m.person)}</h4>
          <ReachBadge m={m} />
        </div>
        <div className="relevance">{m.relevance}</div>
        <div className="outreach">
          <span className="label">{m.reach.type === 'direct' ? 'A low-pressure message' : 'How to ask for the intro'}</span>
          {m.outreach}
        </div>
        <div style={{ marginTop: 8 }}>
          <button className="btn small" disabled={planned} onClick={onPlan}>
            {planned ? '✓ In your moves' : 'Add to my moves'}
          </button>
        </div>
      </div>
    </div>
  )
}
