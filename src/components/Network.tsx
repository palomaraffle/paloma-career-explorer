import { useMemo, useRef, useState } from 'react'
import { useStore } from '../store'
import type { Person, ReachType, Source } from '../types'
import { SENIORITY_LABELS } from '../types'
import { parseLinkedInCsv } from '../lib/csv'
import { mergePeople, personName, uid } from '../lib/people'
import { SAMPLE_MINE, SAMPLE_PARENT } from '../lib/sample'
import { clusterStats, latentLeverage } from '../lib/insights'
import { bridgePeople } from '../lib/bridges'
import { dimensionTags } from '../lib/themes'
import { INDUSTRY_COLORS } from '../lib/taxonomy'
import { enrichPeople } from '../lib/claude'
import GraphView from './GraphView'

export default function Network() {
  const people = useStore((s) => s.people)
  const sources = useStore((s) => s.sources)
  const selfModel = useStore((s) => s.selfModel)
  const settings = useStore((s) => s.settings)
  const addSource = useStore((s) => s.addSource)
  const removeSource = useStore((s) => s.removeSource)
  const setPeople = useStore((s) => s.setPeople)

  const [query, setQuery] = useState('')
  const [industryFilter, setIndustryFilter] = useState<string | null>(null)
  const [reachFilter, setReachFilter] = useState<ReachType | null>(null)
  const [seniorOnly, setSeniorOnly] = useState(false)
  const [selected, setSelected] = useState<Person | null>(null)
  const [enriching, setEnriching] = useState<string | null>(null)

  const tags = useMemo(() => dimensionTags(selfModel), [selfModel])
  const leverage = useMemo(() => latentLeverage(people, tags), [people, tags])
  const bridges = useMemo(() => bridgePeople(people), [people])
  const stats = useMemo(() => clusterStats(people), [people])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return people.filter((p) => {
      if (industryFilter && p.industry !== industryFilter) return false
      if (seniorOnly && p.seniority !== 'exec' && p.seniority !== 'senior') return false
      if (reachFilter) {
        const direct = p.sourceIds.some((id) => sources.find((s) => s.id === id)?.reach === 'direct')
        if (reachFilter === 'direct' && !direct) return false
        if (reachFilter === 'introduced' && direct) return false
      }
      if (q) {
        const hay = `${personName(p)} ${p.company ?? ''} ${p.position ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [people, sources, query, industryFilter, reachFilter, seniorOnly])

  const doEnrich = async () => {
    setEnriching('Sending company + title (no names) to Claude…')
    try {
      const results = await enrichPeople(settings.apiKey, people, (done, total) =>
        setEnriching(`Classifying… ${done}/${total}`),
      )
      const byId = new Map(results.map((r) => [r.id, r]))
      setPeople(
        people.map((p) => {
          const r = byId.get(p.id)
          return r ? { ...p, industry: r.industry, func: r.func, seniority: r.seniority, aiEnriched: true } : p
        }),
      )
      setEnriching(null)
    } catch (e) {
      setEnriching(null)
      alert(`Enrichment failed: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  return (
    <div>
      <h1 className="space-title">Network</h1>
      <p className="space-sub">
        Every path you already have, merged into one living map. Solid dots are one message away;
        dashed rings are reachable through someone who loves you.
      </p>

      <SourceManager
        sources={sources}
        onRemove={removeSource}
        onImport={(name, owner, reach, via, rows) => {
          const source: Source = { id: uid('s'), name, owner, reach, via, addedAt: Date.now(), count: rows.length }
          const { people: merged } = mergePeople(people, rows, source.id)
          addSource(source, merged)
        }}
      />

      {people.length === 0 ? (
        <div className="empty-state card" style={{ marginTop: 20 }}>
          <h3>No people yet</h3>
          <p>
            Upload a LinkedIn connections export above (yours, your parents', anyone's — each
            labeled with how you reach them), or load a small sample network to feel how the map works.
          </p>
          <button
            className="btn"
            onClick={() => {
              const s1: Source = { id: uid('s'), name: 'My LinkedIn (sample)', owner: 'Me', reach: 'direct', addedAt: Date.now(), count: SAMPLE_MINE.length }
              const r1 = mergePeople([], SAMPLE_MINE, s1.id)
              addSource(s1, r1.people)
              const s2: Source = { id: uid('s'), name: "Mom's network (sample)", owner: 'Mom', reach: 'introduced', via: 'Mom', addedAt: Date.now(), count: SAMPLE_PARENT.length }
              const st = useStore.getState()
              const r2 = mergePeople(st.people, SAMPLE_PARENT, s2.id)
              addSource(s2, r2.people)
            }}
          >
            Load sample network
          </button>
        </div>
      ) : (
        <>
          {leverage.length > 0 && (
            <>
              <div className="section-label">What your network is quietly telling you</div>
              <div className="callout-grid">
                {leverage.map((l) => (
                  <div key={l.industry} className={`stat-callout ${l.surprising ? 'surprising' : ''}`}>
                    <h4>{l.headline}</h4>
                    <p>{l.detail}</p>
                    {l.topCompanies.length > 0 && (
                      <p style={{ marginTop: 4 }}><i>{l.topCompanies.join(' · ')}</i></p>
                    )}
                  </div>
                ))}
                {bridges.length > 0 && (
                  <div className="stat-callout">
                    <h4>Bridge people</h4>
                    <p>
                      {bridges.slice(0, 4).map(personName).join(', ')}
                      {bridges.length > 4 ? ` and ${bridges.length - 4} more` : ''} connect otherwise-separate
                      worlds in your map. Bridges are how non-obvious opportunities travel.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="filters">
            <input className="field" placeholder="Search people, companies, roles…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {stats.filter((s) => s.count > 0).map((s) => (
              <button
                key={s.industry}
                className={`chip ${industryFilter === s.industry ? 'on' : ''}`}
                onClick={() => setIndustryFilter(industryFilter === s.industry ? null : s.industry)}
              >
                <span className="legend-dot" style={{ background: INDUSTRY_COLORS[s.industry] }} />
                {s.industry} {s.count}
              </button>
            ))}
            <button className={`chip ${reachFilter === 'direct' ? 'on' : ''}`} onClick={() => setReachFilter(reachFilter === 'direct' ? null : 'direct')}>direct</button>
            <button className={`chip ${reachFilter === 'introduced' ? 'on' : ''}`} onClick={() => setReachFilter(reachFilter === 'introduced' ? null : 'introduced')}>via intro</button>
            <button className={`chip ${seniorOnly ? 'on' : ''}`} onClick={() => setSeniorOnly(!seniorOnly)}>senior only</button>
            {settings.aiEnabled && settings.apiKey && (
              <button className="btn small" onClick={doEnrich} disabled={!!enriching} title="Sends company + title (never names or emails) to the Claude API">
                {enriching ?? '✦ Enrich with Claude'}
              </button>
            )}
          </div>

          <div className="net-layout">
            <GraphView
              people={filtered}
              sources={sources}
              onSelect={setSelected}
              selectedId={selected?.id}
            />
            <PersonPanel person={selected} sources={sources} count={filtered.length} total={people.length} />
          </div>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

function SourceManager({
  sources, onRemove, onImport,
}: {
  sources: Source[]
  onRemove: (id: string) => void
  onImport: (name: string, owner: string, reach: ReachType, via: string | undefined, rows: ReturnType<typeof parseLinkedInCsv>['rows']) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ fileName: string; rows: ReturnType<typeof parseLinkedInCsv>['rows'] } | null>(null)
  const [name, setName] = useState('')
  const [owner, setOwner] = useState('Me')
  const [reach, setReach] = useState<ReachType>('direct')
  const [via, setVia] = useState('')
  const [drag, setDrag] = useState(false)

  const handleFile = async (file: File) => {
    const text = await file.text()
    const { rows } = parseLinkedInCsv(text)
    if (rows.length === 0) {
      alert('No connections found in that file. It should be a LinkedIn "Connections.csv" export.')
      return
    }
    setPending({ fileName: file.name, rows })
    setName(file.name.replace(/\.csv$/i, ''))
  }

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 style={{ fontSize: 16 }}>Sources</h3>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          LinkedIn Connections.csv — yours, and anyone who'd introduce you
        </span>
      </div>

      {sources.map((s) => (
        <div key={s.id} className="source-row">
          <div>
            <b>{s.name}</b>{' '}
            <span className={`reach-badge ${s.reach}`}>
              {s.reach === 'direct' ? 'direct reach' : `warm intro via ${s.via || s.owner}`}
            </span>
            <div className="meta">{s.count} connections · belongs to {s.owner}</div>
          </div>
          <button className="btn quiet small" onClick={() => onRemove(s.id)}>Remove</button>
        </div>
      ))}

      {pending ? (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13.5 }}>
            <b>{pending.rows.length}</b> connections found in <i>{pending.fileName}</i>. Label this source:
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input className="field" style={{ flex: 2, minWidth: 160 }} placeholder="Source name (e.g. My LinkedIn)" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="field" style={{ flex: 1, minWidth: 110 }} placeholder="Whose network? (Me, Mom…)" value={owner} onChange={(e) => setOwner(e.target.value)} />
            <select className="field" style={{ flex: 1, minWidth: 130 }} value={reach} onChange={(e) => setReach(e.target.value as ReachType)}>
              <option value="direct">Direct — I know them</option>
              <option value="introduced">Introduced — needs a warm intro</option>
            </select>
            {reach === 'introduced' && (
              <input className="field" style={{ flex: 1, minWidth: 120 }} placeholder="Intro through whom?" value={via} onChange={(e) => setVia(e.target.value)} />
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn quiet small" onClick={() => setPending(null)}>Cancel</button>
            <button
              className="btn small primary"
              disabled={!name.trim()}
              onClick={() => {
                onImport(name.trim(), owner.trim() || 'Me', reach, reach === 'introduced' ? (via.trim() || owner.trim()) : undefined, pending.rows)
                setPending(null); setVia('')
              }}
            >
              Add source
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`upload-zone ${drag ? 'drag' : ''}`}
          style={{ marginTop: 12, cursor: 'pointer' }}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault(); setDrag(false)
            const f = e.dataTransfer.files?.[0]
            if (f) void handleFile(f)
          }}
        >
          Drop a Connections.csv here, or click to choose a file.
          <br />
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Stays in your browser. Missing columns are fine.</span>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void handleFile(f)
              e.target.value = ''
            }}
          />
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

function PersonPanel({
  person, sources, count, total,
}: {
  person: Person | null
  sources: Source[]
  count: number
  total: number
}) {
  if (!person) {
    return (
      <div className="person-panel">
        <div className="card" style={{ color: 'var(--ink-2)', fontSize: 13.5 }}>
          <b style={{ color: 'var(--ink)' }}>{count}</b> of {total} people shown.
          <br />
          Click any dot to see who they are and every path you have to them.
        </div>
      </div>
    )
  }
  const paths = person.sourceIds
    .map((id) => sources.find((s) => s.id === id))
    .filter(Boolean) as Source[]
  return (
    <div className="person-panel">
      <div className="card">
        <div className="who">
          <h3>{personName(person)}</h3>
          <div className="role">{person.position ?? '—'}{person.company ? ` · ${person.company}` : ''}</div>
        </div>
        <div style={{ margin: '10px 0 6px', display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <span className="tag" style={{ background: `${INDUSTRY_COLORS[person.industry]}22`, color: INDUSTRY_COLORS[person.industry] }}>
            {person.industry}
          </span>
          <span className="tag">{person.func}</span>
          <span className="tag">{SENIORITY_LABELS[person.seniority]}</span>
        </div>
        {person.email && <div className="kv"><span className="k">Email</span><span>{person.email}</span></div>}
        {person.url && <div className="kv"><span className="k">Profile</span><span style={{ wordBreak: 'break-all' }}>{person.url}</span></div>}
        {person.connectedOn && <div className="kv"><span className="k">Connected</span><span>{person.connectedOn}</span></div>}
        <div className="kv">
          <span className="k">Your paths</span>
          <span>
            {paths.map((s) => (
              <div key={s.id}>
                {s.reach === 'direct' ? '→ direct' : `→ warm intro via ${s.via || s.owner}`}{' '}
                <span style={{ color: 'var(--muted)' }}>({s.name})</span>
              </div>
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}
