import type { Certification, Education } from './types'

export interface TimelineItem {
  kind: 'edu' | 'cert'
  title: string
  detail: string
  year: string
  verifyUrl?: string
  cert?: Certification
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const yearOf = (text: string) => Math.max(0, ...(text.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number))

const monthOf = (text: string) => MONTHS.indexOf(text.slice(0, 3).toLowerCase()) + 1 || 6.5

export function buildTimeline(education: Education[], certifications: Certification[]): TimelineItem[] {
  const entries = [
    ...education.map(e => ({
      kind: 'edu' as const,
      title: e.course,
      detail: [e.institution, e.period].filter(Boolean).join(' · '),
      when: e.period
    })),
    ...certifications.map(c => ({
      kind: 'cert' as const,
      title: c.name,
      detail: [c.issuer, c.date].filter(Boolean).join(' · '),
      when: c.date,
      verifyUrl: c.verifyUrl || undefined,
      cert: c.image ? c : undefined
    }))
  ]
    .map(e => ({ ...e, y: yearOf(e.when) }))
    .sort((a, b) => (b.y || -1) - (a.y || -1) || monthOf(b.when) - monthOf(a.when))

  return entries.map(({ when: _when, y, ...e }, i) => ({
    ...e,
    year: i && y === entries[i - 1].y ? '' : y ? String(y) : '?'
  }))
}
