import type { Person } from '../types'
import type { DimensionTags } from './themes'
import { allUserThemes } from './themes'

export interface ClusterStat {
  industry: string
  count: number
  senior: number
  seniorShare: number
  topCompanies: string[]
  share: number
}

export function clusterStats(people: Person[]): ClusterStat[] {
  const byInd = new Map<string, Person[]>()
  for (const p of people) {
    const arr = byInd.get(p.industry) ?? []
    arr.push(p)
    byInd.set(p.industry, arr)
  }
  const total = Math.max(people.length, 1)
  return [...byInd.entries()]
    .map(([industry, ps]) => {
      const senior = ps.filter((p) => p.seniority === 'exec' || p.seniority === 'senior').length
      const companies = new Map<string, number>()
      for (const p of ps) {
        if (p.company) companies.set(p.company, (companies.get(p.company) ?? 0) + 1)
      }
      return {
        industry,
        count: ps.length,
        senior,
        seniorShare: senior / ps.length,
        topCompanies: [...companies.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c),
        share: ps.length / total,
      }
    })
    .sort((a, b) => b.count - a.count)
}

/** Map industries loosely to theme ids, to judge "expected" vs "surprising" density. */
const INDUSTRY_THEMES: Record<string, string[]> = {
  Technology: ['technology', 'ai-data', 'product', 'design'],
  'Health & Life Sciences': ['health'],
  'Consumer & Commerce': ['food', 'marketing'],
  'Public & Social Impact': ['impact', 'policy', 'community'],
  'Finance & Investing': ['finance'],
  'Consulting & Law': ['analysis', 'policy'],
  'Media & Creative': ['media', 'writing', 'art', 'design'],
  'Education & Research': ['education', 'teaching', 'research'],
}

export interface Leverage {
  industry: string
  count: number
  senior: number
  topCompanies: string[]
  surprising: boolean
  headline: string
  detail: string
}

/** Surface clusters of real density — flag the ones the user never talks about. */
export function latentLeverage(people: Person[], tags: DimensionTags): Leverage[] {
  if (people.length === 0) return []
  const userThemes = allUserThemes(tags)
  const stats = clusterStats(people).filter((s) => s.industry !== 'Other')
  const out: Leverage[] = []
  for (const s of stats) {
    const dense = s.count >= 8 || (s.share >= 0.12 && s.count >= 4)
    const seniorHeavy = s.senior >= 3 && s.seniorShare >= 0.3
    if (!dense && !seniorHeavy) continue
    const expected = (INDUSTRY_THEMES[s.industry] ?? []).some((t) => userThemes.has(t))
    const surprising = !expected
    out.push({
      industry: s.industry,
      count: s.count,
      senior: s.senior,
      topCompanies: s.topCompanies,
      surprising,
      headline: surprising
        ? `Hidden asset: ${s.industry}`
        : `Real depth in ${s.industry}`,
      detail: surprising
        ? `${s.count} people — ${s.senior} of them senior — and you've never mentioned this world in Discover. That's leverage you may be underusing.`
        : `${s.count} people, ${s.senior} senior. This lines up with what you say you care about — the door is already half open.`,
    })
  }
  return out.sort((a, b) => Number(b.surprising) - Number(a.surprising) || b.senior - a.senior).slice(0, 4)
}
