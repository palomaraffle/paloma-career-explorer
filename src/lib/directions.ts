import type { Dimension, Direction, FitRead, Person, Reaction } from '../types'
import { DIMENSION_LABELS } from '../types'
import type { DimensionTags } from './themes'
import { extractThemes, themeLabel } from './themes'
import { uid } from './people'

export interface Archetype {
  id: string
  title: string
  vision: string
  serves: string
  value: string
  tags: Partial<Record<Dimension, string[]>>
  industries: string[]
  functions: string[]
  experiments: string[]
}

/** ~22 direction archetypes. Titles are plain, visions are specific. */
export const ARCHETYPES: Archetype[] = [
  {
    id: 'mission-product',
    title: 'Product lead at a mission-driven company',
    vision: 'You shape what gets built at a company whose work you actually believe in.',
    serves: 'Users of a product tied to a cause you care about',
    value: 'Turning fuzzy problems into shipped products that move a mission forward',
    tags: { enjoy: ['product', 'technology', 'analysis'], strengths: ['product', 'analysis', 'leadership'], value: ['product', 'impact'], serve: ['impact', 'people'] },
    industries: ['Technology', 'Public & Social Impact', 'Health & Life Sciences'],
    functions: ['Product', 'Founder & Leadership', 'Engineering'],
    experiments: ['Write a one-page teardown of a mission-driven product you admire and send it to someone who works there', 'Shadow a PM for a day — ask one to walk you through their week'],
  },
  {
    id: 'founder',
    title: 'Founder of your own small venture',
    vision: 'You start something of your own — small, real, and shaped entirely by your judgment.',
    serves: 'A specific community whose problem you understand better than most',
    value: 'Going from nothing to something people actually use or buy',
    tags: { enjoy: ['entrepreneurship', 'product', 'community'], strengths: ['entrepreneurship', 'leadership', 'marketing'], value: ['entrepreneurship', 'product'], serve: ['community', 'people'] },
    industries: ['Technology', 'Consumer & Commerce'],
    functions: ['Founder & Leadership', 'Investing'],
    experiments: ['Spend one weekend building the smallest possible version of your idea and show it to five people', 'Interview two founders one year ahead of where you would be'],
  },
  {
    id: 'climate-operator',
    title: 'Operator in climate',
    vision: 'You bring builder energy to a team working directly on the climate transition.',
    serves: 'Everyone downstream of a warming planet — starting with one industry',
    value: 'Making climate solutions actually operational, not just aspirational',
    tags: { enjoy: ['climate', 'operations', 'analysis'], strengths: ['operations', 'analysis', 'product'], value: ['climate', 'impact'], serve: ['impact', 'community'] },
    industries: ['Technology', 'Public & Social Impact', 'Consumer & Commerce'],
    functions: ['Operations', 'Product', 'Engineering'],
    experiments: ['Pick three climate companies and write what role you would pitch to each', 'Attend one climate-tech meetup and ask everyone the same question'],
  },
  {
    id: 'edtech-builder',
    title: 'Builder of learning experiences',
    vision: 'You design how people learn — products, courses, or schools that make learning feel alive.',
    serves: 'Learners the current system underserves',
    value: 'Turning curiosity into competence at scale',
    tags: { enjoy: ['teaching', 'education', 'design'], strengths: ['teaching', 'design', 'writing'], value: ['education', 'impact'], serve: ['kids', 'education', 'community'] },
    industries: ['Education & Research', 'Technology'],
    functions: ['Education', 'Product', 'Design'],
    experiments: ['Teach one small workshop on something you know and see how it feels', 'Redesign one lesson you once hated and share it publicly'],
  },
  {
    id: 'health-innovator',
    title: 'Builder in health',
    vision: 'You work at the seam of care and innovation, making health systems humane and effective.',
    serves: 'Patients and the clinicians who care for them',
    value: 'Better outcomes and less friction in moments that matter most',
    tags: { enjoy: ['health', 'people', 'analysis'], strengths: ['analysis', 'operations', 'people'], value: ['health', 'impact'], serve: ['health', 'people'] },
    industries: ['Health & Life Sciences', 'Technology'],
    functions: ['Product', 'Clinical & Science', 'Operations'],
    experiments: ['Interview two people who moved into health from another field', 'Map one broken healthcare experience you have witnessed, end to end'],
  },
  {
    id: 'data-storyteller',
    title: 'Data storyteller',
    vision: 'You find the signal in messy data and make it land — analysis people actually act on.',
    serves: 'Decision-makers and the public trying to see clearly',
    value: 'Clarity: turning numbers into narratives that change minds',
    tags: { enjoy: ['ai-data', 'writing', 'analysis'], strengths: ['ai-data', 'analysis', 'writing'], value: ['analysis'], serve: ['people'] },
    industries: ['Technology', 'Media & Creative', 'Finance & Investing'],
    functions: ['Data & Research', 'Marketing & Comms'],
    experiments: ['Publish one data-driven piece about a question you genuinely wonder about', 'Recreate a chart you loved and annotate what makes it work'],
  },
  {
    id: 'designer',
    title: 'Designer of products people love',
    vision: 'You spend your days making things clearer, calmer, and more beautiful — and it shows.',
    serves: 'Everyone who has to use the thing',
    value: 'Craft: the difference between tolerable and delightful',
    tags: { enjoy: ['design', 'art', 'product'], strengths: ['design', 'art'], value: ['design', 'product'], serve: ['people'] },
    industries: ['Technology', 'Media & Creative'],
    functions: ['Design', 'Product'],
    experiments: ['Redesign one screen of an app you use daily and post the before/after', 'Do a portfolio review with a designer you respect'],
  },
  {
    id: 'brand-strategist',
    title: 'Brand & story strategist',
    vision: 'You help organizations figure out what they mean and say it so people care.',
    serves: 'Teams with something real to offer and no words for it yet',
    value: 'Positioning, voice, and stories that cut through',
    tags: { enjoy: ['writing', 'marketing', 'art'], strengths: ['writing', 'marketing', 'people'], value: ['marketing'], serve: ['community'] },
    industries: ['Media & Creative', 'Consumer & Commerce', 'Technology'],
    functions: ['Marketing & Comms', 'Design'],
    experiments: ['Rewrite the homepage of a company you like and send it to them', 'Do one free brand sprint for a friend’s project'],
  },
  {
    id: 'writer',
    title: 'Writer & editor',
    vision: 'Your byline is on work that helps people understand something they could not before.',
    serves: 'Readers hungry for clarity in a noisy world',
    value: 'Ideas made accessible, arguments made honest',
    tags: { enjoy: ['writing', 'research', 'people'], strengths: ['writing', 'analysis'], value: ['writing', 'education'], serve: ['people', 'community'] },
    industries: ['Media & Creative', 'Education & Research'],
    functions: ['Marketing & Comms', 'Education'],
    experiments: ['Publish weekly for six weeks on one theme and watch what resonates', 'Pitch one piece to an editor you admire'],
  },
  {
    id: 'teacher',
    title: 'Teacher, professor, or coach',
    vision: 'You are the person who changed someone’s trajectory — many someones.',
    serves: 'Students and mentees at the moment it matters',
    value: 'Confidence and capability, transferred one person at a time',
    tags: { enjoy: ['teaching', 'people', 'education'], strengths: ['teaching', 'people', 'writing'], value: ['education', 'impact'], serve: ['kids', 'education', 'people'] },
    industries: ['Education & Research', 'Public & Social Impact'],
    functions: ['Education', 'People & Talent'],
    experiments: ['Volunteer-teach one class this month', 'Ask three teachers what they would want you to know before joining'],
  },
  {
    id: 'nonprofit-leader',
    title: 'Leader in a nonprofit you believe in',
    vision: 'You put real operating skill behind a cause, and the organization gets stronger because you are there.',
    serves: 'A community the market overlooks',
    value: 'Turning goodwill into durable programs and funding',
    tags: { enjoy: ['impact', 'community', 'leadership'], strengths: ['leadership', 'operations', 'marketing'], value: ['impact', 'community'], serve: ['impact', 'community', 'kids'] },
    industries: ['Public & Social Impact', 'Education & Research'],
    functions: ['Founder & Leadership', 'Operations', 'Marketing & Comms'],
    experiments: ['Join one nonprofit board or committee as a volunteer', 'Interview an executive director about what actually fills their week'],
  },
  {
    id: 'investor',
    title: 'Early-stage investor',
    vision: 'You spend your days meeting builders and betting on the ones the world hasn’t noticed yet.',
    serves: 'Founders at the fragile beginning',
    value: 'Capital, conviction, and the right introduction at the right time',
    tags: { enjoy: ['finance', 'entrepreneurship', 'people'], strengths: ['analysis', 'finance', 'people'], value: ['finance', 'entrepreneurship'], serve: ['entrepreneurship'] },
    industries: ['Finance & Investing', 'Technology'],
    functions: ['Investing', 'Finance'],
    experiments: ['Write two investment memos on companies you would back and share them', 'Ask an investor to bring you to one pitch meeting as an observer'],
  },
  {
    id: 'consultant',
    title: 'Strategist / consultant',
    vision: 'You parachute into hard problems, structure them fast, and leave teams clearer than you found them.',
    serves: 'Organizations stuck on questions too big for their calendar',
    value: 'Structured thinking under deadline',
    tags: { enjoy: ['analysis', 'people'], strengths: ['analysis', 'writing', 'leadership'], value: ['analysis'], serve: ['people'] },
    industries: ['Consulting & Law', 'Finance & Investing'],
    functions: ['Operations', 'Finance'],
    experiments: ['Do one free strategy sprint for a small business you know', 'Practice-case with a consultant friend and get honest feedback'],
  },
  {
    id: 'people-leader',
    title: 'People & talent leader',
    vision: 'You build the teams and cultures other people want to join.',
    serves: 'Employees trying to do their best work',
    value: 'The right people in the right seats, growing',
    tags: { enjoy: ['people', 'community', 'leadership'], strengths: ['people', 'leadership', 'operations'], value: ['people'], serve: ['people'] },
    industries: ['Technology', 'Consulting & Law'],
    functions: ['People & Talent', 'Operations'],
    experiments: ['Run mock interviews for three job-seeking friends', 'Ask a recruiter to narrate how they closed their hardest hire'],
  },
  {
    id: 'policy',
    title: 'Policy & public-sector builder',
    vision: 'You work where the rules get written, making systems fairer from the inside.',
    serves: 'The public — especially people without lobbyists',
    value: 'Policy that survives contact with reality',
    tags: { enjoy: ['policy', 'analysis', 'impact'], strengths: ['writing', 'analysis'], value: ['policy', 'impact'], serve: ['impact', 'community'] },
    industries: ['Public & Social Impact', 'Consulting & Law'],
    functions: ['Legal', 'Operations', 'Data & Research'],
    experiments: ['Attend one city council or school board meeting and write up what surprised you', 'Coffee with someone who moved from private sector to public'],
  },
  {
    id: 'community-builder',
    title: 'Community builder',
    vision: 'You create the rooms — online or physical — where the right people find each other.',
    serves: 'People looking for their people',
    value: 'Belonging, and the collisions that change careers',
    tags: { enjoy: ['community', 'people', 'food'], strengths: ['people', 'marketing', 'operations'], value: ['community'], serve: ['community', 'people'] },
    industries: ['Media & Creative', 'Consumer & Commerce', 'Technology'],
    functions: ['Marketing & Comms', 'Operations'],
    experiments: ['Host one 8-person dinner around a question you care about', 'Start a small recurring gathering and run it three times'],
  },
  {
    id: 'producer',
    title: 'Creative producer',
    vision: 'You are the person who makes ambitious creative projects actually happen.',
    serves: 'Artists, writers, and audiences',
    value: 'Logistics in service of magic',
    tags: { enjoy: ['media', 'art', 'operations'], strengths: ['operations', 'people'], value: ['art', 'media'], serve: ['community'] },
    industries: ['Media & Creative'],
    functions: ['Operations', 'Marketing & Comms', 'Design'],
    experiments: ['Produce one small event, video, or zine end to end', 'Assist a producer on one project for free'],
  },
  {
    id: 'researcher',
    title: 'Researcher',
    vision: 'You go deep on questions that matter and surface what’s actually true.',
    serves: 'Fields that run on evidence',
    value: 'Knowledge the next decision can stand on',
    tags: { enjoy: ['research', 'analysis', 'writing'], strengths: ['research', 'analysis', 'ai-data'], value: ['research', 'education'], serve: ['education'] },
    industries: ['Education & Research', 'Health & Life Sciences', 'Technology'],
    functions: ['Data & Research', 'Clinical & Science'],
    experiments: ['Write a literature review on one question you keep googling', 'Email three researchers whose work you cite and ask one good question'],
  },
  {
    id: 'chief-of-staff',
    title: 'Chief of staff / operator',
    vision: 'You sit beside a leader you believe in and make the whole machine run.',
    serves: 'A team that needs someone who sees everything',
    value: 'Momentum: decisions made, loops closed, priorities kept honest',
    tags: { enjoy: ['operations', 'analysis', 'leadership'], strengths: ['operations', 'analysis', 'people'], value: ['operations'], serve: ['people', 'entrepreneurship'] },
    industries: ['Technology', 'Finance & Investing', 'Public & Social Impact'],
    functions: ['Operations', 'Founder & Leadership'],
    experiments: ['Offer a founder five hours a week of operating help for a month', 'Interview two chiefs of staff about their actual Tuesday'],
  },
  {
    id: 'partnerships',
    title: 'Partnerships & business development',
    vision: 'You open doors between organizations and turn conversations into deals.',
    serves: 'Teams whose growth depends on the right allies',
    value: 'Relationships converted into revenue and reach',
    tags: { enjoy: ['people', 'community', 'finance'], strengths: ['people', 'marketing', 'leadership'], value: ['finance', 'community'], serve: ['entrepreneurship', 'people'] },
    industries: ['Technology', 'Consumer & Commerce', 'Media & Creative'],
    functions: ['Sales & Partnerships', 'Marketing & Comms'],
    experiments: ['Broker one useful introduction between two people in your network this week', 'Ask a BD lead to walk you through one deal, start to finish'],
  },
  {
    id: 'hospitality',
    title: 'Experience & hospitality creator',
    vision: 'You design spaces, meals, and moments people remember.',
    serves: 'Guests, diners, travelers — anyone crossing your threshold',
    value: 'Care made tangible',
    tags: { enjoy: ['food', 'community', 'design', 'travel'], strengths: ['operations', 'design', 'people'], value: ['community'], serve: ['community', 'people'] },
    industries: ['Consumer & Commerce', 'Media & Creative'],
    functions: ['Operations', 'Founder & Leadership'],
    experiments: ['Host a pop-up dinner or event and charge real money once', 'Work one weekend shift somewhere whose hospitality you admire'],
  },
  {
    id: 'social-entrepreneur',
    title: 'Social entrepreneur',
    vision: 'You build an organization where the business model and the mission are the same thing.',
    serves: 'A community whose problem you refuse to accept',
    value: 'Sustainable impact — no gala required',
    tags: { enjoy: ['impact', 'entrepreneurship', 'community'], strengths: ['entrepreneurship', 'leadership', 'marketing'], value: ['impact', 'entrepreneurship'], serve: ['impact', 'community', 'kids'] },
    industries: ['Public & Social Impact', 'Consumer & Commerce', 'Education & Research'],
    functions: ['Founder & Leadership', 'Operations'],
    experiments: ['Run one tiny paid pilot of your impact idea', 'Interview two social entrepreneurs about their funding model'],
  },
]

const DIM_ORDER: Dimension[] = ['enjoy', 'strengths', 'value', 'serve', 'northstar']

const THIN_PHRASES: Record<Dimension, string> = {
  enjoy: "you haven't described much enjoyment of this kind of work",
  strengths: "you haven't shown evidence of these strengths yet",
  value: "it's not clear this is where you create value",
  serve: "these aren't the people you said you want to serve",
  northstar: "it doesn't obviously connect to your north star",
}

function scoreDimension(archTags: string[] | undefined, userTags: Array<{ id: string; weight: number }>): number {
  if (!archTags || archTags.length === 0) return 0.5
  if (userTags.length === 0) return 0.3
  const userMap = new Map(userTags.map((t) => [t.id, t.weight]))
  const maxW = Math.max(...userTags.map((t) => t.weight), 1)
  let s = 0
  for (const t of archTags) {
    const w = userMap.get(t)
    if (w) s += 0.5 + 0.5 * (w / maxW)
  }
  return Math.max(0.08, Math.min(1, s / Math.min(archTags.length, 3)))
}

export function fitForArchetype(arch: Archetype, tags: DimensionTags): { fit: FitRead[]; overall: number; honest: string } {
  const allArchThemes = new Set(Object.values(arch.tags).flat())
  const fit: FitRead[] = DIM_ORDER.map((dim) => {
    let score: number
    if (dim === 'northstar') {
      const nsTags = tags.northstar
      score = nsTags.length === 0 ? 0.3 : scoreDimension([...allArchThemes], nsTags)
    } else {
      score = scoreDimension(arch.tags[dim], tags[dim])
    }
    const archLabels = (dim === 'northstar' ? [...allArchThemes] : (arch.tags[dim] ?? [])).slice(0, 2).map(themeLabel)
    let note: string
    if (score >= 0.65) note = `Strong: your ${DIMENSION_LABELS[dim].toLowerCase()} answers point right at ${archLabels.join(' and ')}.`
    else if (score >= 0.4) note = `Partial: some overlap with ${archLabels.join(' and ')}, but not the center of gravity.`
    else note = `Thin: ${THIN_PHRASES[dim]}.`
    return { dimension: dim, score, note }
  })
  const weights: Record<Dimension, number> = { enjoy: 1.2, strengths: 1.2, value: 1, serve: 1, northstar: 0.8 }
  const overall =
    fit.reduce((s, f) => s + f.score * weights[f.dimension], 0) /
    fit.reduce((s, f) => s + weights[f.dimension], 0)

  const sorted = [...fit].sort((a, b) => b.score - a.score)
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]
  let honest: string
  if (overall >= 0.6) {
    honest = `Honest read: this fits. ${DIMENSION_LABELS[best.dimension]} is the anchor${worst.score < 0.4 ? `, though ${THIN_PHRASES[worst.dimension]}` : ''}.`
  } else if (overall >= 0.4) {
    honest = `Honest read: mixed. ${DIMENSION_LABELS[best.dimension].toLowerCase()} pulls you here, but ${THIN_PHRASES[worst.dimension]}.`
  } else {
    honest = `Honest read: the evidence is thin. Nothing you've told me strongly supports this yet — treat it as a hypothesis, not a plan.`
  }
  return { fit, overall, honest }
}

/** Industry density summary used to add a network flavor to suggestions. */
export function industryDensity(people: Person[]): Map<string, { count: number; senior: number }> {
  const m = new Map<string, { count: number; senior: number }>()
  for (const p of people) {
    const e = m.get(p.industry) ?? { count: 0, senior: 0 }
    e.count += 1
    if (p.seniority === 'exec' || p.seniority === 'senior') e.senior += 1
    m.set(p.industry, e)
  }
  return m
}

export interface GenerateOpts {
  tags: DimensionTags
  people: Person[]
  existing: Direction[]
  count?: number
}

/**
 * Score every archetype against the self model, exclude ones already on the
 * board or rejected, boost themes shared with loved directions and industries
 * where the network is dense, and return fresh Direction cards.
 */
export function generateDirections({ tags, people, existing, count = 6 }: GenerateOpts): Direction[] {
  const present = new Set(existing.filter((d) => d.reaction !== 'no').map((d) => d.archetypeId))
  const rejected = new Set(existing.filter((d) => d.reaction === 'no').map((d) => d.archetypeId))
  const lovedThemes = new Set(existing.filter((d) => d.reaction === 'love').flatMap((d) => d.themes))
  const density = industryDensity(people)

  const scored = ARCHETYPES.filter((a) => !present.has(a.id) && !rejected.has(a.id)).map((a) => {
    const { fit, overall, honest } = fitForArchetype(a, tags)
    const themes = [...new Set(Object.values(a.tags).flat())]
    let boost = 0
    for (const t of themes) if (lovedThemes.has(t)) boost += 0.04
    let netCount = 0
    for (const ind of a.industries) netCount += density.get(ind)?.count ?? 0
    if (netCount >= 10) boost += 0.05
    const networkNote =
      netCount > 0
        ? `${netCount} people in your network sit in ${a.industries.slice(0, 2).join(' / ')}.`
        : undefined
    return { a, fit, overall, honest, themes, boost, networkNote }
  })

  scored.sort((x, y) => y.overall + y.boost - (x.overall + x.boost))

  return scored.slice(0, count).map(({ a, fit, overall, honest, themes, networkNote }) => ({
    id: uid('d'),
    archetypeId: a.id,
    title: a.title,
    vision: a.vision,
    serves: a.serves,
    value: a.value,
    fit,
    overall,
    honest,
    reaction: null as Reaction,
    custom: false,
    createdAt: Date.now(),
    themes,
    industries: a.industries,
    functions: a.functions,
    experiments: a.experiments,
    networkNote,
  }))
}

/** Re-score an existing direction after the self model changes. */
export function rescoreDirection(d: Direction, tags: DimensionTags): Direction {
  const arch = ARCHETYPES.find((a) => a.id === d.archetypeId)
  if (!arch) return d
  const { fit, overall, honest } = fitForArchetype(arch, tags)
  return { ...d, fit, overall, honest }
}

export function mergeDirections(a: Direction, b: Direction): Direction {
  const fit: FitRead[] = DIM_ORDER.map((dim) => {
    const fa = a.fit.find((f) => f.dimension === dim)
    const fb = b.fit.find((f) => f.dimension === dim)
    const score = ((fa?.score ?? 0.5) + (fb?.score ?? 0.5)) / 2
    const note = score >= 0.55 ? (fa && fa.score >= (fb?.score ?? 0) ? fa.note : fb?.note ?? '') : `Blended read across both directions.`
    return { dimension: dim, score, note }
  })
  return {
    id: uid('d'),
    title: `${a.title} × ${b.title}`,
    vision: `A hybrid: ${a.vision.replace(/\.$/, '')} — with the ${b.title.toLowerCase()} thread woven in.`,
    serves: a.serves,
    value: `${a.value}; plus ${b.value.charAt(0).toLowerCase()}${b.value.slice(1)}`,
    fit,
    overall: (a.overall + b.overall) / 2,
    honest: `Honest read: this hybrid inherits the strengths of both parents — and both of their gaps. Worth sketching what a real week looks like.`,
    reaction: null,
    custom: true,
    createdAt: Date.now(),
    themes: [...new Set([...a.themes, ...b.themes])],
    industries: [...new Set([...a.industries, ...b.industries])],
    functions: [...new Set([...a.functions, ...b.functions])],
    experiments: [...new Set([...a.experiments.slice(0, 1), ...b.experiments.slice(0, 1)])],
  }
}

export function customDirection(title: string, vision: string, tags: DimensionTags): Direction {
  const themes = [...extractThemes(`${title} ${vision}`).keys()]
  const userAll = new Set(DIM_ORDER.flatMap((d) => tags[d].map((t) => t.id)))
  const overlap = themes.filter((t) => userAll.has(t)).length
  void overlap
  return {
    id: uid('d'),
    title,
    vision: vision || 'A direction you brought yourself — sketch what the life looks like.',
    serves: 'You define this one.',
    value: 'You define this one.',
    fit: DIM_ORDER.map((dim) => ({
      dimension: dim,
      score: 0.5,
      note: 'Your own direction — the fit read will sharpen as you tell me more about it.',
    })),
    overall: 0.5,
    honest: 'Honest read: you added this yourself, which usually means something. Test it against your answers in Discover.',
    reaction: null,
    custom: true,
    createdAt: Date.now(),
    themes,
    industries: [],
    functions: [],
    experiments: ['Write one paragraph on why this direction keeps tugging at you', 'Find one person living a version of it and ask for 20 minutes'],
  }
}
