// Lightweight checks that keep advocacy logs non-identifying (proposal section 13).
const patterns = [
  { test: /(?:\+?254|\b0)\s?[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/, message: 'a phone number' },
  { test: /[^\s@]+@[^\s@]+\.[^\s@]{2,}/, message: 'an email address' },
  { test: /(^|\s)@[A-Za-z0-9_.]{3,}/, message: 'a social media handle' },
  { test: /\b\d{7,8}\b/, message: 'what looks like an ID number' },
]

/** Returns a description of the first personal detail found, or null. */
export function findPersonalDetail(text) {
  if (!text) return null
  return patterns.find((p) => p.test.test(text))?.message ?? null
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
