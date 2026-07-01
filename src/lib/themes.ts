import type { Dimension, SelfModel } from '../types'

export interface Theme {
  id: string
  label: string
  words: string[]
}

/** Vocabulary used to read free-text answers into a lightweight self model. */
export const THEMES: Theme[] = [
  { id: 'technology', label: 'technology', words: ['tech', 'software', 'coding', 'code', 'programming', 'engineering', 'app', 'apps', 'digital', 'computers', 'internet', 'building products'] },
  { id: 'ai-data', label: 'AI & data', words: ['ai', 'artificial intelligence', 'machine learning', 'data', 'analytics', 'statistics', 'models', 'llm', 'algorithms'] },
  { id: 'design', label: 'design', words: ['design', 'designing', 'visual', 'aesthetics', 'ux', 'ui', 'typography', 'beautiful things', 'crafting'] },
  { id: 'writing', label: 'writing & storytelling', words: ['writing', 'write', 'storytelling', 'stories', 'story', 'essays', 'journalism', 'blogging', 'narrative', 'communicating ideas', 'editing'] },
  { id: 'teaching', label: 'teaching & mentoring', words: ['teaching', 'teach', 'mentoring', 'mentor', 'coaching', 'coach', 'explaining', 'tutoring', 'helping people learn', 'training others'] },
  { id: 'health', label: 'health & wellbeing', words: ['health', 'wellness', 'medicine', 'medical', 'mental health', 'fitness', 'wellbeing', 'healthcare', 'patients', 'therapy', 'nutrition'] },
  { id: 'climate', label: 'climate & environment', words: ['climate', 'environment', 'sustainability', 'sustainable', 'energy', 'nature', 'conservation', 'planet', 'green'] },
  { id: 'finance', label: 'finance & investing', words: ['finance', 'investing', 'investment', 'money', 'markets', 'economics', 'business models', 'capital', 'wealth'] },
  { id: 'community', label: 'community building', words: ['community', 'communities', 'bringing people together', 'gathering', 'connecting people', 'networks', 'belonging', 'events'] },
  { id: 'entrepreneurship', label: 'building ventures', words: ['startup', 'startups', 'founding', 'founder', 'entrepreneur', 'building something', 'my own business', 'venture', 'zero to one', 'starting things'] },
  { id: 'art', label: 'art & culture', words: ['art', 'artist', 'creative', 'creativity', 'painting', 'photography', 'culture', 'museums', 'making things', 'crafts'] },
  { id: 'media', label: 'media & film', words: ['film', 'video', 'media', 'podcast', 'music', 'production', 'entertainment', 'content'] },
  { id: 'policy', label: 'policy & civic life', words: ['policy', 'politics', 'government', 'civic', 'advocacy', 'law', 'justice', 'public service', 'voting', 'democracy'] },
  { id: 'research', label: 'research & science', words: ['research', 'science', 'scientific', 'experiments', 'discovery', 'biology', 'physics', 'chemistry', 'psychology', 'deep questions', 'academia'] },
  { id: 'operations', label: 'systems & operations', words: ['operations', 'organizing', 'systems', 'logistics', 'planning', 'processes', 'making things run', 'coordination', 'spreadsheets', 'details'] },
  { id: 'leadership', label: 'leading people', words: ['leading', 'leadership', 'managing', 'management', 'teams', 'team', 'motivating', 'people management', 'organizing people'] },
  { id: 'product', label: 'building products', words: ['product', 'products', 'prototyping', 'shipping', 'launching', 'user experience', 'features', 'iterating', 'making tools'] },
  { id: 'marketing', label: 'audience & brand', words: ['marketing', 'brand', 'branding', 'audience', 'growth', 'social media', 'campaigns', 'persuasion', 'selling ideas'] },
  { id: 'food', label: 'food & hospitality', words: ['food', 'cooking', 'restaurants', 'hospitality', 'baking', 'coffee', 'hosting', 'dining'] },
  { id: 'movement', label: 'sports & movement', words: ['sports', 'athletics', 'running', 'yoga', 'dance', 'movement', 'outdoors', 'hiking', 'climbing'] },
  { id: 'travel', label: 'travel & place', words: ['travel', 'traveling', 'places', 'cities', 'urban', 'geography', 'exploring', 'cultures', 'languages'] },
  { id: 'education', label: 'education & learning', words: ['education', 'learning', 'schools', 'students', 'curriculum', 'edtech', 'literacy', 'curiosity'] },
  { id: 'impact', label: 'social impact', words: ['impact', 'nonprofit', 'social good', 'equity', 'poverty', 'giving back', 'volunteering', 'underserved', 'access', 'mission-driven', 'making a difference'] },
  { id: 'people', label: 'understanding people', words: ['people', 'psychology', 'relationships', 'listening', 'empathy', 'emotions', 'human behavior', 'conversations', 'counseling'] },
  { id: 'kids', label: 'kids & families', words: ['kids', 'children', 'youth', 'families', 'parenting', 'young people', 'teens'] },
  { id: 'analysis', label: 'analysis & problem-solving', words: ['analysis', 'analyzing', 'problem solving', 'problems', 'puzzles', 'strategy', 'strategic', 'figuring out', 'critical thinking', 'synthesis', 'making sense'] },
]

const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]))

export function themeLabel(id: string): string {
  return THEME_BY_ID.get(id)?.label ?? id
}

/** Extract theme ids (with rough weights) from a block of free text. */
export function extractThemes(text: string): Map<string, number> {
  const hits = new Map<string, number>()
  const lower = ` ${text.toLowerCase().replace(/[^a-z0-9\s&-]/g, ' ')} `
  for (const theme of THEMES) {
    let count = 0
    for (const w of theme.words) {
      // whole-word-ish match
      const idx = lower.indexOf(` ${w} `)
      if (idx >= 0) count += 1
      else if (w.includes(' ') && lower.includes(w)) count += 1
    }
    if (count > 0) hits.set(theme.id, count)
  }
  return hits
}

export type DimensionTags = Record<Dimension, Array<{ id: string; weight: number }>>

/** Aggregate themes per dimension across all intake answers. */
export function dimensionTags(model: SelfModel): DimensionTags {
  const out: DimensionTags = { enjoy: [], strengths: [], value: [], serve: [], northstar: [] }
  const acc: Record<Dimension, Map<string, number>> = {
    enjoy: new Map(), strengths: new Map(), value: new Map(), serve: new Map(), northstar: new Map(),
  }
  for (const a of Object.values(model.answers)) {
    if (!a.answer.trim()) continue
    const hits = extractThemes(a.answer)
    for (const [id, n] of hits) {
      acc[a.dimension].set(id, (acc[a.dimension].get(id) ?? 0) + n)
    }
  }
  for (const dim of Object.keys(acc) as Dimension[]) {
    out[dim] = [...acc[dim].entries()]
      .map(([id, weight]) => ({ id, weight }))
      .sort((a, b) => b.weight - a.weight)
  }
  return out
}

/** Flat set of every theme the user has expressed anywhere. */
export function allUserThemes(tags: DimensionTags): Set<string> {
  const s = new Set<string>()
  for (const dim of Object.keys(tags) as Dimension[]) {
    for (const t of tags[dim]) s.add(t.id)
  }
  return s
}

export function answeredCount(model: SelfModel): number {
  return Object.values(model.answers).filter((a) => a.answer.trim().length > 0).length
}
