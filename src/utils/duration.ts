const UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000
}

export const parseDuration = (input: string): number | null => {
  const match = input.trim().toLowerCase().match(/^(\d+)(s|m|h|d|w)$/)
  if (!match) return null

  const [, amount, unit] = match
  const ms = Number(amount) * UNIT_MS[unit]
  return ms > 0 ? ms : null
}

export const formatRemaining = (ms: number): string => {
  if (ms <= 0) return 'now'

  const totalSeconds = Math.floor(ms / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)

  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`)

  return parts.join(' ')
}
