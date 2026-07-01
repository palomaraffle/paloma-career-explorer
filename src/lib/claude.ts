import Anthropic from '@anthropic-ai/sdk'
import type { Person, SelfModel, Seniority } from '../types'
import { INDUSTRIES, FUNCTIONS } from './taxonomy'

/**
 * Optional Claude-powered enrichment. Everything in this file only runs when
 * the user has explicitly enabled it in Settings and provided their own API
 * key — these calls send connection data (company + title, never emails) and
 * intake answers to the Anthropic API.
 */

const MODEL = 'claude-opus-4-8'

function client(apiKey: string): Anthropic {
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
}

function firstText(content: Anthropic.ContentBlock[]): string {
  for (const block of content) {
    if (block.type === 'text') return block.text
  }
  return ''
}

const ENRICH_SCHEMA = {
  type: 'object',
  properties: {
    people: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          industry: { type: 'string', enum: [...INDUSTRIES] },
          func: { type: 'string', enum: [...FUNCTIONS] },
          seniority: { type: 'string', enum: ['exec', 'senior', 'mid', 'early'] },
        },
        required: ['id', 'industry', 'func', 'seniority'],
        additionalProperties: false,
      },
    },
  },
  required: ['people'],
  additionalProperties: false,
} as const

export interface EnrichResult {
  id: string
  industry: string
  func: string
  seniority: Seniority
}

/**
 * Classify people into industry / function / seniority from company + title.
 * Sent in batches; names and emails never leave the app — only an opaque id,
 * company, and position.
 */
export async function enrichPeople(
  apiKey: string,
  people: Person[],
  onProgress?: (done: number, total: number) => void,
): Promise<EnrichResult[]> {
  const c = client(apiKey)
  const targets = people.filter((p) => p.company || p.position)
  const BATCH = 40
  const results: EnrichResult[] = []

  for (let i = 0; i < targets.length; i += BATCH) {
    const batch = targets.slice(i, i + BATCH)
    const listing = batch
      .map((p) => `${p.id} | company: ${p.company ?? '—'} | title: ${p.position ?? '—'}`)
      .join('\n')

    const response = await c.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system:
        'You classify professionals into a fixed taxonomy from their company and job title. Be decisive; when genuinely ambiguous choose the closest bucket. seniority: exec = founder/C-level/VP/director/partner, senior = senior/staff/lead/principal, early = intern/junior/assistant/associate/analyst, mid = everything else.',
      messages: [
        {
          role: 'user',
          content: `Classify each person. Industries: ${INDUSTRIES.join('; ')}. Functions: ${FUNCTIONS.join('; ')}.\n\n${listing}`,
        },
      ],
      output_config: {
        format: { type: 'json_schema', schema: ENRICH_SCHEMA as unknown as Record<string, unknown> },
      },
    })

    const text = firstText(response.content)
    try {
      const parsed = JSON.parse(text) as { people: EnrichResult[] }
      results.push(...parsed.people)
    } catch {
      // skip a malformed batch rather than failing the whole run
    }
    onProgress?.(Math.min(i + BATCH, targets.length), targets.length)
  }
  return results
}

/** Synthesize a warmer North Star statement from the intake answers. */
export async function refineNorthStar(apiKey: string, model: SelfModel): Promise<string> {
  const c = client(apiKey)
  const answers = Object.values(model.answers)
    .filter((a) => a.answer.trim())
    .map((a) => `${a.question}\n${a.answer}`)
    .join('\n\n')

  const response = await c.messages.create({
    model: MODEL,
    max_tokens: 300,
    system:
      'You distill career-exploration reflections into a single North Star sentence. It must be in first person, under 30 words, concrete rather than generic, hopeful but honest, and explicitly provisional in tone (the person is exploring, not committed). Return only the sentence.',
    messages: [{ role: 'user', content: answers || 'No answers yet.' }],
  })
  return firstText(response.content).trim().replace(/^"|"$/g, '')
}
