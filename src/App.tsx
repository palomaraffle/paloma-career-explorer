import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from './store'
import type { MetaSnapshot, SpaceId } from './types'
import Discover from './components/Discover'
import Directions from './components/Directions'
import Network from './components/Network'
import Bridges from './components/Bridges'
import Momentum from './components/Momentum'
import SettingsModal from './components/SettingsModal'
import NorthStarBar from './components/NorthStarBar'

const SPACES: Array<{ id: SpaceId; label: string; hint: string }> = [
  { id: 'discover', label: 'Discover', hint: 'who you are' },
  { id: 'directions', label: 'Directions', hint: 'possible futures' },
  { id: 'network', label: 'Network', hint: 'your people, mapped' },
  { id: 'bridges', label: 'Bridges', hint: 'who unlocks what' },
  { id: 'momentum', label: 'Momentum', hint: 'concrete next moves' },
]

interface Welcome {
  headline: string
  detail: string
  suggestSpace: SpaceId | null
}

function buildWelcome(
  prev: { snapshot: MetaSnapshot | null; previousVisit: number; visits: number },
  now: MetaSnapshot,
): Welcome | null {
  if (!prev.snapshot || prev.visits < 1) return null
  const hoursAway = (Date.now() - prev.previousVisit) / 36e5
  if (hoursAway < 6) return null
  const s = prev.snapshot
  const bits: string[] = []
  if (now.doneActions > s.doneActions) bits.push(`you've completed ${now.doneActions - s.doneActions} move${now.doneActions - s.doneActions > 1 ? 's' : ''} since then`)
  if (now.loved > s.loved) bits.push(`${now.loved - s.loved} direction${now.loved - s.loved > 1 ? 's' : ''} newly loved`)
  if (now.answers > s.answers) bits.push(`your self model grew by ${now.answers - s.answers} answer${now.answers - s.answers > 1 ? 's' : ''}`)

  let suggestSpace: SpaceId | null = null
  let detail: string
  if (now.answers < 4) {
    suggestSpace = 'discover'
    detail = 'Your self model is still young — a few more answers in Discover will sharpen everything else.'
  } else if (now.people === 0) {
    suggestSpace = 'network'
    detail = 'Your map of possibilities is drawn, but the people are missing. Import your network to see who opens which door.'
  } else if (now.directions === 0) {
    suggestSpace = 'directions'
    detail = 'You have a self model and a network — time to lay some possible futures on the table.'
  } else if (now.loved > 0) {
    suggestSpace = 'momentum'
    detail = 'You have directions you love. The next win is small and concrete — check your moves.'
  } else {
    suggestSpace = 'directions'
    detail = 'Nothing marked "love it" yet — worth another honest pass through your directions.'
  }
  const days = Math.round(hoursAway / 24)
  const away = days >= 1 ? `${days} day${days > 1 ? 's' : ''}` : `${Math.round(hoursAway)} hours`
  return {
    headline: `Welcome back — it's been ${away}.`,
    detail: bits.length ? `Since your last visit, ${bits.join(', ')}. ${detail}` : detail,
    suggestSpace,
  }
}

export default function App() {
  const space = useStore((s) => s.space)
  const setSpace = useStore((s) => s.setSpace)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [welcome, setWelcome] = useState<Welcome | null>(null)
  const visited = useRef(false)

  useEffect(() => {
    if (visited.current) return
    visited.current = true
    const st = useStore.getState()
    const now: MetaSnapshot = {
      answers: Object.values(st.selfModel.answers).filter((a) => a.answer.trim()).length,
      directions: st.directions.length,
      loved: st.directions.filter((d) => d.reaction === 'love').length,
      people: st.people.length,
      doneActions: st.actions.filter((a) => a.status === 'done').length,
    }
    const prev = st.beginVisit()
    setWelcome(buildWelcome(prev, now))
  }, [])

  const body = useMemo(() => {
    switch (space) {
      case 'discover': return <Discover />
      case 'directions': return <Directions />
      case 'network': return <Network />
      case 'bridges': return <Bridges />
      case 'momentum': return <Momentum />
    }
  }, [space])

  return (
    <div className="shell">
      <nav className="sidenav">
        <div className="brand">Career <em>Compass</em></div>
        <div className="navlist">
          {SPACES.map((s, i) => (
            <button
              key={s.id}
              className={`navitem ${space === s.id ? 'active' : ''}`}
              onClick={() => setSpace(s.id)}
            >
              <span className="num">{i + 1}</span>
              <span>
                {s.label}
                <span className="hint">{s.hint}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="nav-footer">
          <button onClick={() => setSettingsOpen(true)}>Intelligence &amp; privacy</button>
        </div>
      </nav>

      <div className="main">
        <NorthStarBar />
        <div className="content">
          <div className="content-inner" key={space}>
            {welcome && (
              <div className="welcome fade-in">
                <p>
                  <span className="headline">{welcome.headline}</span>{' '}
                  {welcome.detail}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {welcome.suggestSpace && (
                    <button
                      className="btn small primary"
                      onClick={() => { setSpace(welcome.suggestSpace!); setWelcome(null) }}
                    >
                      Take me there
                    </button>
                  )}
                  <button className="btn small quiet" onClick={() => setWelcome(null)}>Dismiss</button>
                </div>
              </div>
            )}
            <div className="fade-in">{body}</div>
          </div>
        </div>
      </div>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
