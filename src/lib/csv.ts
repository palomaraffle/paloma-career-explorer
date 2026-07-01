import Papa from 'papaparse'

export interface RawConnection {
  firstName: string
  lastName: string
  url?: string
  email?: string
  company?: string
  position?: string
  connectedOn?: string
}

/**
 * Parse a LinkedIn connections export (Connections.csv).
 * LinkedIn prepends a "Notes:" preamble before the real header row —
 * find the header line and parse from there. Missing fields are fine.
 */
export function parseLinkedInCsv(text: string): { rows: RawConnection[]; skipped: number } {
  const lines = text.split(/\r?\n/)
  let headerIdx = lines.findIndex((l) => /^"?first name"?\s*,/i.test(l))
  if (headerIdx < 0) headerIdx = 0
  const body = lines.slice(headerIdx).join('\n')

  const parsed = Papa.parse<Record<string, string>>(body, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  })

  const rows: RawConnection[] = []
  let skipped = 0
  for (const r of parsed.data) {
    const firstName = (r['first name'] ?? '').trim()
    const lastName = (r['last name'] ?? '').trim()
    if (!firstName && !lastName) {
      skipped++
      continue
    }
    rows.push({
      firstName,
      lastName,
      url: (r['url'] ?? r['profile url'] ?? '').trim() || undefined,
      email: (r['email address'] ?? r['email'] ?? '').trim() || undefined,
      company: (r['company'] ?? '').trim() || undefined,
      position: (r['position'] ?? r['title'] ?? '').trim() || undefined,
      connectedOn: (r['connected on'] ?? '').trim() || undefined,
    })
  }
  return { rows, skipped }
}
