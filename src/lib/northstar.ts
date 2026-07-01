import type { SelfModel } from '../types'
import type { DimensionTags } from './themes'
import { themeLabel } from './themes'

function labels(tags: Array<{ id: string; weight: number }>, n: number): string[] {
  return tags.slice(0, n).map((t) => themeLabel(t.id))
}

function join(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`
}

/**
 * Quietly synthesize a short North Star statement from accumulated answers.
 * Deliberately fluid language — this is a compass bearing, not a commitment.
 */
export function synthesizeNorthStar(model: SelfModel, tags: DimensionTags): string {
  const answered = Object.values(model.answers).filter((a) => a.answer.trim()).length
  if (answered < 2) return ''

  const strengths = labels(tags.strengths, 2)
  const enjoy = labels(tags.enjoy, 3).filter((l) => !strengths.includes(l)).slice(0, 2)
  const serve = labels(tags.serve, 2).filter((l) => !strengths.includes(l) && !enjoy.includes(l)).slice(0, 1)
  const value = labels(tags.value, 1)

  const parts: string[] = ['Exploring a next chapter']
  if (strengths.length) parts.push(`built on ${join(strengths)}`)
  if (serve.length) parts.push(`in service of ${join(serve)}`)
  else if (value.length) parts.push(`where I can move ${join(value)}`)
  if (enjoy.length) parts.push(`— work that feels like ${join(enjoy)}`)

  if (parts.length === 1) {
    return 'Exploring openly — still listening for what the next chapter wants to be.'
  }
  return parts.join(' ') + '.'
}
