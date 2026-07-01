import type { Direction, Person, Source } from '../types'
import { SENIORITY_LABELS } from '../types'
import { CONNECTIVE_FUNCTIONS } from './taxonomy'
import { THEMES } from './themes'
import { personName } from './people'

export interface BridgeMatch {
  person: Person
  score: number
  relevance: string
  outreach: string
  reach: { type: 'direct' | 'introduced'; via?: string }
  serendipity?: string
}

function reachInfo(p: Person, sources: Source[]): { type: 'direct' | 'introduced'; via?: string } {
  const mine = p.sourceIds.map((id) => sources.find((s) => s.id === id)).filter(Boolean) as Source[]
  const direct = mine.find((s) => s.reach === 'direct')
  if (direct) return { type: 'direct' }
  const intro = mine.find((s) => s.reach === 'introduced')
  return { type: 'introduced', via: intro?.via || intro?.owner || 'a family connection' }
}

const SENIORITY_WEIGHT = { exec: 1.6, senior: 1.0, mid: 0.45, early: 0.2 } as const

function themeKeywordHits(p: Person, themeIds: string[]): string[] {
  const hay = `${p.position ?? ''} ${p.company ?? ''}`.toLowerCase()
  const hits: string[] = []
  for (const id of themeIds) {
    const theme = THEMES.find((t) => t.id === id)
    if (!theme) continue
    if (theme.words.some((w) => hay.includes(w))) hits.push(theme.label)
  }
  return [...new Set(hits)]
}

function role(p: Person): string {
  if (p.position && p.company) return `${p.position} at ${p.company}`
  return p.position || p.company || 'Background unknown'
}

function relevanceSentence(p: Person, d: Direction, indMatch: boolean, fnMatch: boolean, hits: string[]): string {
  const who = role(p)
  if (indMatch && fnMatch) {
    return `${who} — ${SENIORITY_LABELS[p.seniority].toLowerCase()} doing exactly the kind of work this direction points at.`
  }
  if (indMatch) {
    return `${who} — inside ${p.industry.toLowerCase()}, the world this direction lives in.`
  }
  if (fnMatch) {
    return `${who} — same craft (${p.func.toLowerCase()}), a different room; they can show you how the skill transfers.`
  }
  if (hits.length > 0) {
    return `${who} — their work touches ${hits[0]}, right at the heart of this direction.`
  }
  return `${who} — a ${SENIORITY_LABELS[p.seniority].toLowerCase()} vantage point worth borrowing for this move.`
}

function outreachSuggestion(p: Person, d: Direction, reach: { type: 'direct' | 'introduced'; via?: string }): string {
  const first = p.firstName || 'them'
  if (reach.type === 'direct') {
    if (p.seniority === 'exec') {
      return `Message ${first} directly, and keep it small: "I'm exploring a move toward ${d.title.toLowerCase()} and your path keeps coming up. Could I ask you two specific questions — async is fine?"`
    }
    return `Message ${first} directly: "I'm exploring ${d.title.toLowerCase()} and I'd love 20 minutes to hear how you got into your work — no agenda beyond learning."`
  }
  const via = reach.via ?? 'your parent'
  return `Ask ${via} for a warm intro: "Could you connect me with ${personName(p)}? I'm exploring ${d.title.toLowerCase()} and I'd love to hear how they see the field. Happy to write the forwardable note."`
}

/** Rank the network for one direction. */
export function bridgesForDirection(
  d: Direction,
  people: Person[],
  sources: Source[],
  limit = 8,
): BridgeMatch[] {
  const bridgeIds = new Set(bridgePeople(people).map((p) => p.id))
  const matches: BridgeMatch[] = people.map((p) => {
    const indMatch = d.industries.includes(p.industry)
    const fnMatch = d.functions.includes(p.func)
    const hits = themeKeywordHits(p, d.themes)
    const reach = reachInfo(p, sources)
    let score = 0
    if (indMatch) score += 3
    if (fnMatch) score += 2
    score += SENIORITY_WEIGHT[p.seniority]
    score += Math.min(hits.length, 2) * 1.1
    if (reach.type === 'direct') score += 0.4
    if (bridgeIds.has(p.id)) score += 0.4
    return {
      person: p,
      score,
      relevance: relevanceSentence(p, d, indMatch, fnMatch, hits),
      outreach: outreachSuggestion(p, d, reach),
      reach,
    }
  })
  return matches
    .filter((m) => m.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

/** Small deterministic hash so serendipity picks are stable per direction. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const SERENDIPITY_ANGLES = [
  (p: Person, d: Direction, hit: string) =>
    `You probably don't think of ${p.firstName} as a career asset — but ${role(p).toLowerCase()} touches ${hit}, and that's exactly the thread this direction pulls on.`,
  (p: Person, d: Direction, hit: string) =>
    `An unexpected door: ${p.firstName}'s world (${p.industry.toLowerCase()}) looks unrelated, but their work brushes against ${hit}. Adjacent rooms often have the most honest advice.`,
  (p: Person, d: Direction, hit: string) =>
    `Forgotten connection, suddenly relevant: ${role(p)}. The link is ${hit} — worth one curious message just to see what they know.`,
]

/** Non-obvious people who connect to a direction sideways. */
export function serendipityForDirection(
  d: Direction,
  people: Person[],
  sources: Source[],
  ranked: BridgeMatch[],
  count = 3,
): BridgeMatch[] {
  const rankedIds = new Set(ranked.map((m) => m.person.id))
  const bridgeIds = new Set(bridgePeople(people).map((p) => p.id))
  const candidates = people
    .filter((p) => !rankedIds.has(p.id))
    .map((p) => {
      const hits = themeKeywordHits(p, d.themes)
      const connective = CONNECTIVE_FUNCTIONS.has(p.func) || bridgeIds.has(p.id)
      const interesting = hits.length > 0 || connective
      return { p, hits, connective, interesting }
    })
    .filter((c) => c.interesting)
    .sort((a, b) => hash(d.id + a.p.id) - hash(d.id + b.p.id))
    .slice(0, count)

  return candidates.map(({ p, hits, connective }, i) => {
    const reach = reachInfo(p, sources)
    const hit = hits[0] ?? (connective ? 'people who connect worlds' : 'an adjacent field')
    const angle = SERENDIPITY_ANGLES[(hash(d.id + p.id) + i) % SERENDIPITY_ANGLES.length]
    return {
      person: p,
      score: 0,
      relevance: role(p),
      serendipity: angle(p, d, hit),
      outreach: outreachSuggestion(p, d, reach),
      reach,
    }
  })
}

/**
 * People who connect otherwise-separate clusters: connective functions,
 * membership in multiple sources, or a company that spans industries.
 */
export function bridgePeople(people: Person[]): Person[] {
  const companyIndustries = new Map<string, Set<string>>()
  for (const p of people) {
    if (!p.company) continue
    const key = p.company.toLowerCase()
    const s = companyIndustries.get(key) ?? new Set()
    s.add(p.industry)
    companyIndustries.set(key, s)
  }
  return people.filter((p) => {
    if (p.sourceIds.length > 1) return true
    if (CONNECTIVE_FUNCTIONS.has(p.func) && (p.seniority === 'exec' || p.seniority === 'senior')) return true
    if (p.company && (companyIndustries.get(p.company.toLowerCase())?.size ?? 0) > 1) return true
    return false
  })
}
