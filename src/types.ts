export type SpaceId = 'discover' | 'directions' | 'network' | 'bridges' | 'momentum'

export type Dimension = 'enjoy' | 'strengths' | 'value' | 'serve' | 'northstar'

export const DIMENSION_LABELS: Record<Dimension, string> = {
  enjoy: 'What I enjoy',
  strengths: "What I'm good at",
  value: 'Where I create value',
  serve: 'Who I serve',
  northstar: 'North Star',
}

export interface IntakeAnswer {
  questionId: string
  dimension: Dimension
  question: string
  answer: string
  updatedAt: number
}

export interface SelfModel {
  answers: Record<string, IntakeAnswer>
  northStar: string
  /** true once the user has hand-edited the statement; auto-synthesis stops overwriting it */
  northStarEdited: boolean
}

export type Reaction = 'love' | 'curious' | 'no' | null

export interface FitRead {
  dimension: Dimension
  score: number // 0..1
  note: string
}

export interface Direction {
  id: string
  archetypeId?: string
  title: string
  vision: string
  serves: string
  value: string
  fit: FitRead[]
  overall: number
  honest: string
  reaction: Reaction
  custom: boolean
  createdAt: number
  /** theme ids this direction leans on — used for boosting and bridge matching */
  themes: string[]
  industries: string[]
  functions: string[]
  experiments: string[]
  networkNote?: string
}

export type ReachType = 'direct' | 'introduced'

export interface Source {
  id: string
  name: string
  owner: string
  reach: ReachType
  via?: string
  addedAt: number
  count: number
}

export type Seniority = 'exec' | 'senior' | 'mid' | 'early'

export const SENIORITY_LABELS: Record<Seniority, string> = {
  exec: 'Founder / Exec',
  senior: 'Senior / Lead',
  mid: 'Established',
  early: 'Early career',
}

export interface Person {
  id: string
  firstName: string
  lastName: string
  url?: string
  email?: string
  company?: string
  position?: string
  connectedOn?: string
  sourceIds: string[]
  industry: string
  func: string
  seniority: Seniority
  aiEnriched?: boolean
}

export type ActionKind = 'outreach' | 'experiment' | 'custom'

export interface Action {
  id: string
  text: string
  kind: ActionKind
  directionId?: string
  directionTitle?: string
  personId?: string
  personName?: string
  status: 'open' | 'done'
  suggested: boolean
  createdAt: number
  completedAt?: number
}

export interface Settings {
  aiEnabled: boolean
  apiKey: string
}

export interface MetaSnapshot {
  answers: number
  directions: number
  loved: number
  people: number
  doneActions: number
}

export interface Meta {
  createdAt: number
  lastVisit: number
  previousVisit: number
  visits: number
  snapshot: MetaSnapshot | null
}
