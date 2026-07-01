import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Direction, Reaction } from '../types'
import { dimensionTags, answeredCount } from '../lib/themes'
import { customDirection, generateDirections, mergeDirections } from '../lib/directions'
import { bridgesForDirection } from '../lib/bridges'
import { personName } from '../lib/people'
import FitBars from './FitBars'

const REACTION_LABELS: Array<{ r: Exclude<Reaction, null>; label: string; cls: string }> = [
  { r: 'love', label: '♥ Love it', cls: 'on-love' },
  { r: 'curious', label: '~ Curious', cls: 'on-curious' },
  { r: 'no', label: '✕ Not for me', cls: 'on-no' },
]

export default function Directions() {
  const selfModel = useStore((s) => s.selfModel)
  const directions = useStore((s) => s.directions)
  const people = useStore((s) => s.people)
  const sources = useStore((s) => s.sources)
  const addDirections = useStore((s) => s.addDirections)
  const reactToDirection = useStore((s) => s.reactToDirection)
  const removeDirection = useStore((s) => s.removeDirection)
  const setSpace = useStore((s) => s.setSpace)

  const [selecting, setSelecting] = useState<string[]>([])
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newVision, setNewVision] = useState('')

  const tags = useMemo(() => dimensionTags(selfModel), [selfModel])
  const answers = answeredCount(selfModel)

  const generate = () => {
    const fresh = generateDirections({ tags, people, existing: directions })
    addDirections(fresh)
  }

  const doorOpeners = useMemo(() => {
    const map = new Map<string, string[]>()
    if (people.length === 0) return map
    for (const d of directions) {
      const top = bridgesForDirection(d, people, sources, 3).map((m) => personName(m.person))
      map.set(d.id, top)
    }
    return map
  }, [directions, people, sources])

  const toggleSelect = (id: string) =>
    setSelecting((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-2)))

  const doMerge = () => {
    const [a, b] = selecting.map((id) => directions.find((d) => d.id === id)!).filter(Boolean)
    if (!a || !b) return
    addDirections([mergeDirections(a, b)])
    setSelecting([])
  }

  const visible = [...directions].sort(
    (a, b) =>
      (b.reaction === 'love' ? 2 : b.reaction === 'curious' ? 1 : b.reaction === 'no' ? -2 : 0) -
        (a.reaction === 'love' ? 2 : a.reaction === 'curious' ? 1 : a.reaction === 'no' ? -2 : 0) ||
      b.overall - a.overall,
  )

  return (
    <div>
      <h1 className="space-title">Directions</h1>
      <p className="space-sub">
        Possible futures, laid side by side — scored honestly against what you've told me,
        not what sounds impressive. React to each one; your reactions teach the next round.
      </p>

      {answers < 2 ? (
        <div className="empty-state card">
          <h3>First, tell me a little about you</h3>
          <p>
            Directions generated from nothing are horoscopes. Answer a few questions in
            Discover and the suggestions here will be grounded in your own words.
          </p>
          <button className="btn primary" onClick={() => setSpace('discover')}>Start in Discover</button>
        </div>
      ) : (
        <>
          <div className="dir-toolbar">
            <button className="btn primary" onClick={generate}>
              {directions.length === 0 ? 'Generate my directions' : '↻ Suggest more'}
            </button>
            <button className="btn" onClick={() => setAdding(true)}>+ Add my own</button>
            {directions.length >= 2 && (
              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                Select two cards (⌗) to merge them into a hybrid.
              </span>
            )}
          </div>

          {adding && (
            <div className="card" style={{ marginBottom: 18 }}>
              <h3 style={{ fontSize: 16, marginBottom: 10 }}>A direction of your own</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input className="field" placeholder="Title — plain words, e.g. “Documentary producer”" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <textarea className="field" rows={2} placeholder="One line on what that life looks like (optional)" value={newVision} onChange={(e) => setNewVision(e.target.value)} />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button className="btn quiet small" onClick={() => setAdding(false)}>Cancel</button>
                  <button
                    className="btn small primary"
                    disabled={!newTitle.trim()}
                    onClick={() => {
                      addDirections([customDirection(newTitle.trim(), newVision.trim(), tags)])
                      setNewTitle(''); setNewVision(''); setAdding(false)
                    }}
                  >
                    Add it
                  </button>
                </div>
              </div>
            </div>
          )}

          {directions.length === 0 && (
            <div className="empty-state card">
              <h3>Your map is blank — in a good way</h3>
              <p>Hit “Generate my directions” and I'll lay out futures that match what you've told me so far, each scored honestly across your five dimensions.</p>
            </div>
          )}

          <div className="dir-grid">
            {visible.map((d) => (
              <DirectionCard
                key={d.id}
                d={d}
                doors={doorOpeners.get(d.id) ?? []}
                selected={selecting.includes(d.id)}
                onSelect={() => toggleSelect(d.id)}
                onReact={(r) => reactToDirection(d.id, d.reaction === r ? null : r)}
                onRemove={() => removeDirection(d.id)}
                onSeeBridges={() => setSpace('bridges')}
                hasNetwork={people.length > 0}
              />
            ))}
          </div>

          {selecting.length === 2 && (
            <div className="merge-bar">
              <div className="inner">
                <span>Merge these two into a hybrid direction?</span>
                <button onClick={doMerge}>Merge</button>
                <button onClick={() => setSelecting([])} style={{ background: 'transparent', color: 'var(--surface)' }}>Cancel</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function DirectionCard({
  d, doors, selected, onSelect, onReact, onRemove, onSeeBridges, hasNetwork,
}: {
  d: Direction
  doors: string[]
  selected: boolean
  onSelect: () => void
  onReact: (r: Exclude<Reaction, null>) => void
  onRemove: () => void
  onSeeBridges: () => void
  hasNetwork: boolean
}) {
  return (
    <div className={`card dir-card ${d.reaction === 'love' ? 'loved' : ''} ${d.reaction === 'no' ? 'rejected' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <h3>{d.title}</h3>
        <button
          className="btn quiet small"
          title={selected ? 'Deselect' : 'Select for merging'}
          onClick={onSelect}
          style={selected ? { color: 'var(--accent)', fontWeight: 700 } : {}}
        >
          ⌗
        </button>
      </div>
      <div className="vision">{d.vision}</div>
      <div className="meta-row"><b>Who you'd serve:</b> {d.serves}</div>
      <div className="meta-row"><b>The value you'd create:</b> {d.value}</div>

      <FitBars fit={d.fit} />
      <div className="honest">{d.honest}</div>
      {d.networkNote && <div className="network-note">◍ {d.networkNote}</div>}

      {hasNetwork && (
        <div className="doors">
          {doors.length > 0 ? (
            <>
              Doors here: <b>{doors.join(' · ')}</b>{' '}
              <button className="btn quiet small" onClick={onSeeBridges} style={{ padding: '1px 6px' }}>see bridges →</button>
            </>
          ) : (
            <span style={{ color: 'var(--muted)' }}>No obvious door-openers in your network yet — serendipity may find one.</span>
          )}
        </div>
      )}

      <div className="reactions">
        {REACTION_LABELS.map(({ r, label, cls }) => (
          <button
            key={r}
            className={`react-btn ${d.reaction === r ? cls : ''}`}
            onClick={() => onReact(r)}
          >
            {label}
          </button>
        ))}
      </div>
      {d.reaction === 'no' && (
        <button className="btn quiet small" onClick={onRemove}>Remove from board</button>
      )}
    </div>
  )
}
