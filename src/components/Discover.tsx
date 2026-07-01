import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Dimension } from '../types'
import { DIMENSION_LABELS } from '../types'
import { dimensionTags, extractThemes, themeLabel } from '../lib/themes'
import { refineNorthStar } from '../lib/claude'

interface Q {
  id: string
  dimension: Dimension
  question: string
  followup?: string
}

const QUESTIONS: Q[] = [
  { id: 'enjoy-1', dimension: 'enjoy', question: 'What kinds of activities make you lose track of time?', followup: 'Work counts, but so does everything else.' },
  { id: 'enjoy-2', dimension: 'enjoy', question: 'Tell me about a recent moment — a project, a conversation, a day — that genuinely energized you. What were you actually doing?' },
  { id: 'strengths-1', dimension: 'strengths', question: 'What do people reliably come to you for?', followup: 'Think about the favors people ask, the questions they bring you.' },
  { id: 'strengths-2', dimension: 'strengths', question: 'What feels almost easy to you that others seem to find hard?' },
  { id: 'value-1', dimension: 'value', question: "Think of a time you made a real difference — at work, at school, anywhere. What changed because you were there?" },
  { id: 'value-2', dimension: 'value', question: 'What kinds of outcomes do you most want your work to move? Growth, clarity, health, beauty, justice, money — what feels like yours?' },
  { id: 'serve-1', dimension: 'serve', question: 'Who do you find yourself wanting to help — even when nobody asked you to?' },
  { id: 'serve-2', dimension: 'serve', question: 'Are there specific communities, kinds of people, or organizations you feel drawn to?' },
  { id: 'northstar-1', dimension: 'northstar', question: "Squint three years ahead. Describe a Tuesday you'd love — where are you, what fills the day, who's around?" },
  { id: 'northstar-2', dimension: 'northstar', question: 'What would make the next chapter feel meaningful, even on the hard days?' },
]

const DIM_SEQUENCE: Dimension[] = ['enjoy', 'strengths', 'value', 'serve', 'northstar']

const REFLECT_OPENERS = [
  (t: string[]) => `What I'm hearing: real energy around ${t.join(' and ')}. Holding onto that.`,
  (t: string[]) => `Noted — ${t.join(', ')} keeps surfacing in your own words. That's a thread worth trusting.`,
  (t: string[]) => `I hear ${t.join(' and ')} in there. Filed into your compass.`,
  (t: string[]) => `That's vivid. The ${t[0]} thread especially — it keeps showing up.`,
]

const REFLECT_GENERIC = [
  'Noted, in your own words. Even the small details help me sketch you accurately.',
  "Good — I'd rather have the honest version than the polished one.",
  'Saved. The picture is getting sharper.',
]

function reflection(answer: string, idx: number): string {
  const themes = [...extractThemes(answer).entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => themeLabel(id))
  if (themes.length > 0) return REFLECT_OPENERS[idx % REFLECT_OPENERS.length](themes)
  return REFLECT_GENERIC[idx % REFLECT_GENERIC.length]
}

export default function Discover() {
  const selfModel = useStore((s) => s.selfModel)
  const saveAnswer = useStore((s) => s.saveAnswer)
  const setNorthStar = useStore((s) => s.setNorthStar)
  const setSpace = useStore((s) => s.setSpace)
  const settings = useStore((s) => s.settings)

  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [refining, setRefining] = useState(false)

  const answered = QUESTIONS.filter((q) => selfModel.answers[q.id]?.answer.trim())
  const next = QUESTIONS.find((q) => !selfModel.answers[q.id])
  const tags = useMemo(() => dimensionTags(selfModel), [selfModel])

  const submit = () => {
    if (!next || !draft.trim()) return
    saveAnswer({
      questionId: next.id,
      dimension: next.dimension,
      question: next.question,
      answer: draft.trim(),
      updatedAt: Date.now(),
    })
    setDraft('')
  }

  const skip = () => {
    if (!next) return
    saveAnswer({
      questionId: next.id,
      dimension: next.dimension,
      question: next.question,
      answer: ' ', // whitespace marks "skipped" without counting as answered content
      updatedAt: Date.now(),
    })
  }

  const doRefine = async () => {
    setRefining(true)
    try {
      const text = await refineNorthStar(settings.apiKey, selfModel)
      if (text) setNorthStar(text, false)
    } catch (e) {
      alert(`Claude call failed: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setRefining(false)
    }
  }

  return (
    <div>
      <h1 className="space-title">Discover</h1>
      <p className="space-sub">
        A few good questions at a time. Answer freely — I'll reflect back what I hear and
        quietly build a model of what you enjoy, what you're good at, and who you want to serve.
        Everything is saved and editable.
      </p>

      <div className="dim-progress">
        {DIM_SEQUENCE.map((dim) => {
          const qs = QUESTIONS.filter((q) => q.dimension === dim)
          const done = qs.every((q) => selfModel.answers[q.id])
          const now = next?.dimension === dim
          return <div key={dim} className={`seg ${done ? 'done' : ''} ${now ? 'now' : ''}`} title={DIMENSION_LABELS[dim]} />
        })}
      </div>

      <div className="discover-grid">
        {/* Conversation */}
        <div className="chat">
          {answered.slice(-2).map((q, i) => {
            const a = selfModel.answers[q.id]
            return (
              <div key={q.id} style={{ display: 'contents' }}>
                <div className="bubble guide"><span className="q">{q.question}</span></div>
                <div className="bubble me">{a.answer}</div>
                <div className="bubble reflect">{reflection(a.answer, answered.indexOf(q))}</div>
              </div>
            )
          })}

          {next ? (
            <>
              <div className="bubble guide fade-in" key={next.id}>
                <span className="q">{next.question}</span>
                {next.followup && <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 5 }}>{next.followup}</div>}
              </div>
              <div className="chat-input">
                <textarea
                  className="field"
                  rows={4}
                  placeholder="Answer in your own words — messy is fine…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
                  }}
                />
                <div className="row">
                  <button className="btn quiet small" onClick={skip}>Skip this one</button>
                  <button className="btn primary" onClick={submit} disabled={!draft.trim()}>
                    Reflect it back
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bubble guide fade-in">
              <span className="q">That's the full first pass — thank you for being generous with it.</span>
              <div style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 8 }}>
                Your North Star is forming in the header above (edit it anytime — it's yours, not mine).
                The natural next step is to see what futures this self model points at.
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn primary" onClick={() => setSpace('directions')}>
                  Show me my possible directions →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Self model */}
        <div>
          {DIM_SEQUENCE.map((dim) => {
            const qs = QUESTIONS.filter((q) => q.dimension === dim)
            const entries = qs.map((q) => ({ q, a: selfModel.answers[q.id] })).filter((e) => e.a)
            const dimTags = tags[dim]
            return (
              <div key={dim} className="card model-card">
                <h3>{DIMENSION_LABELS[dim]}</h3>
                {dimTags.length > 0 ? (
                  <div className="themes">
                    {dimTags.slice(0, 5).map((t) => (
                      <span key={t.id} className="tag">{themeLabel(t.id)}</span>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    {entries.length ? 'Listening for themes…' : 'Not explored yet.'}
                  </div>
                )}
                {entries.map(({ q, a }) => (
                  <div key={q.id} className="answer-row">
                    <div className="q">{q.question}</div>
                    {editingId === q.id ? (
                      <div>
                        <textarea
                          className="field"
                          rows={3}
                          value={editDraft}
                          autoFocus
                          onChange={(e) => setEditDraft(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: 6, marginTop: 6, justifyContent: 'flex-end' }}>
                          <button className="btn quiet small" onClick={() => setEditingId(null)}>Cancel</button>
                          <button
                            className="btn small primary"
                            onClick={() => {
                              saveAnswer({ ...a!, answer: editDraft, updatedAt: Date.now() })
                              setEditingId(null)
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="a editable"
                        title="Click to edit"
                        onClick={() => { setEditingId(q.id); setEditDraft(a!.answer.trim()) }}
                      >
                        {a!.answer.trim() || <span style={{ color: 'var(--muted)' }}>(skipped — click to answer)</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}

          {settings.aiEnabled && settings.apiKey && answered.length >= 3 && (
            <button className="btn small" onClick={doRefine} disabled={refining}>
              {refining ? 'Asking Claude…' : '✦ Ask Claude to distill your North Star'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
