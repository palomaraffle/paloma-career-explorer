import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Action, Direction, IntakeAnswer, Meta, MetaSnapshot, Person, Reaction,
  Settings, SelfModel, SpaceId, Source,
} from './types'
import { uid } from './lib/people'
import { dimensionTags } from './lib/themes'
import { synthesizeNorthStar } from './lib/northstar'
import { rescoreDirection } from './lib/directions'

interface CompassState {
  space: SpaceId
  selfModel: SelfModel
  directions: Direction[]
  sources: Source[]
  people: Person[]
  actions: Action[]
  settings: Settings
  meta: Meta

  setSpace: (s: SpaceId) => void
  saveAnswer: (a: IntakeAnswer) => void
  setNorthStar: (text: string, edited?: boolean) => void
  addDirections: (ds: Direction[]) => void
  reactToDirection: (id: string, r: Reaction) => void
  removeDirection: (id: string) => void
  replaceDirections: (ds: Direction[]) => void
  addSource: (source: Source, people: Person[]) => void
  removeSource: (id: string) => void
  setPeople: (p: Person[]) => void
  addAction: (a: Action) => void
  toggleAction: (id: string) => void
  removeAction: (id: string) => void
  setSettings: (s: Partial<Settings>) => void
  beginVisit: () => { snapshot: MetaSnapshot | null; previousVisit: number; visits: number }
}

function currentSnapshot(s: Pick<CompassState, 'selfModel' | 'directions' | 'people' | 'actions'>): MetaSnapshot {
  return {
    answers: Object.values(s.selfModel.answers).filter((a) => a.answer.trim()).length,
    directions: s.directions.length,
    loved: s.directions.filter((d) => d.reaction === 'love').length,
    people: s.people.length,
    doneActions: s.actions.filter((a) => a.status === 'done').length,
  }
}

export const useStore = create<CompassState>()(
  persist(
    (set, get) => ({
      space: 'discover',
      selfModel: { answers: {}, northStar: '', northStarEdited: false },
      directions: [],
      sources: [],
      people: [],
      actions: [],
      settings: { aiEnabled: false, apiKey: '' },
      meta: { createdAt: Date.now(), lastVisit: 0, previousVisit: 0, visits: 0, snapshot: null },

      setSpace: (space) => set({ space }),

      saveAnswer: (a) =>
        set((s) => {
          const answers = { ...s.selfModel.answers, [a.questionId]: a }
          const selfModel = { ...s.selfModel, answers }
          const tags = dimensionTags(selfModel)
          if (!selfModel.northStarEdited) {
            selfModel.northStar = synthesizeNorthStar(selfModel, tags)
          }
          // keep direction fit reads honest as the self model evolves
          const directions = s.directions.map((d) => (d.archetypeId ? rescoreDirection(d, tags) : d))
          return { selfModel, directions }
        }),

      setNorthStar: (text, edited = true) =>
        set((s) => ({ selfModel: { ...s.selfModel, northStar: text, northStarEdited: edited } })),

      addDirections: (ds) => set((s) => ({ directions: [...s.directions, ...ds] })),

      reactToDirection: (id, r) =>
        set((s) => ({
          directions: s.directions.map((d) => (d.id === id ? { ...d, reaction: r } : d)),
        })),

      removeDirection: (id) =>
        set((s) => ({ directions: s.directions.filter((d) => d.id !== id) })),

      replaceDirections: (ds) => set({ directions: ds }),

      addSource: (source, people) =>
        set((s) => ({ sources: [...s.sources, source], people })),

      removeSource: (id) =>
        set((s) => {
          const people = s.people
            .map((p) => ({ ...p, sourceIds: p.sourceIds.filter((sid) => sid !== id) }))
            .filter((p) => p.sourceIds.length > 0)
          return { sources: s.sources.filter((src) => src.id !== id), people }
        }),

      setPeople: (people) => set({ people }),

      addAction: (a) => set((s) => ({ actions: [a, ...s.actions] })),

      toggleAction: (id) =>
        set((s) => ({
          actions: s.actions.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: a.status === 'done' ? 'open' : 'done',
                  completedAt: a.status === 'done' ? undefined : Date.now(),
                }
              : a,
          ),
        })),

      removeAction: (id) => set((s) => ({ actions: s.actions.filter((a) => a.id !== id) })),

      setSettings: (partial) => set((s) => ({ settings: { ...s.settings, ...partial } })),

      /**
       * Called once on app mount. Returns what the world looked like at the
       * end of the previous visit (for the welcome-back reflection), then
       * stamps the new visit.
       */
      beginVisit: () => {
        const s = get()
        const prev = { snapshot: s.meta.snapshot, previousVisit: s.meta.lastVisit, visits: s.meta.visits }
        set({
          meta: {
            ...s.meta,
            previousVisit: s.meta.lastVisit,
            lastVisit: Date.now(),
            visits: s.meta.visits + 1,
            snapshot: currentSnapshot(s),
          },
        })
        return prev
      },
    }),
    {
      name: 'career-compass-v1',
      partialize: (s) => ({
        selfModel: s.selfModel,
        directions: s.directions,
        sources: s.sources,
        people: s.people,
        actions: s.actions,
        settings: s.settings,
        meta: s.meta,
        space: s.space,
      }),
    },
  ),
)

export function newAction(partial: Omit<Action, 'id' | 'createdAt' | 'status'>): Action {
  return { ...partial, id: uid('a'), createdAt: Date.now(), status: 'open' }
}
