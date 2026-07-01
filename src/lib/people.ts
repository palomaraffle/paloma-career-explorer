import type { Person } from '../types'
import type { RawConnection } from './csv'
import { inferFunction, inferIndustry, inferSeniority } from './taxonomy'

let counter = 0
export function uid(prefix = 'id'): string {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}_${counter}_${Math.random().toString(36).slice(2, 7)}`
}

export function personName(p: Person): string {
  return `${p.firstName} ${p.lastName}`.trim()
}

function dedupeKey(p: { url?: string; firstName: string; lastName: string; company?: string }): string {
  if (p.url) {
    return `u:${p.url.toLowerCase().replace(/\/+$/, '').replace(/^https?:\/\/(www\.)?/, '')}`
  }
  return `n:${p.firstName.toLowerCase()} ${p.lastName.toLowerCase()}|${(p.company ?? '').toLowerCase()}`
}

/**
 * Merge newly imported rows into the existing people list.
 * Dedupe by profile URL, falling back to name+company. Every source a
 * person came through is preserved on `sourceIds`.
 */
export function mergePeople(
  existing: Person[],
  rows: RawConnection[],
  sourceId: string,
): { people: Person[]; added: number; merged: number } {
  const byKey = new Map<string, Person>()
  const people = existing.map((p) => ({ ...p, sourceIds: [...p.sourceIds] }))
  for (const p of people) byKey.set(dedupeKey(p), p)

  let added = 0
  let merged = 0
  for (const row of rows) {
    const key = dedupeKey(row)
    const hit = byKey.get(key)
    if (hit) {
      merged++
      if (!hit.sourceIds.includes(sourceId)) hit.sourceIds.push(sourceId)
      hit.url = hit.url || row.url
      hit.email = hit.email || row.email
      hit.company = hit.company || row.company
      hit.position = hit.position || row.position
      hit.connectedOn = hit.connectedOn || row.connectedOn
      // re-run enrichment if we just learned more
      if (!hit.aiEnriched) {
        hit.industry = inferIndustry(hit.company, hit.position)
        hit.func = inferFunction(hit.position)
        hit.seniority = inferSeniority(hit.position)
      }
    } else {
      const person: Person = {
        id: uid('p'),
        firstName: row.firstName,
        lastName: row.lastName,
        url: row.url,
        email: row.email,
        company: row.company,
        position: row.position,
        connectedOn: row.connectedOn,
        sourceIds: [sourceId],
        industry: inferIndustry(row.company, row.position),
        func: inferFunction(row.position),
        seniority: inferSeniority(row.position),
      }
      byKey.set(key, person)
      people.push(person)
      added++
    }
  }
  return { people, added, merged }
}
