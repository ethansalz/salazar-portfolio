/** Format a Date as local HH:mm (24h). */
export function formatWakeTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

/** Format a Date as local YYYY-MM-DD. */
export function formatDay(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Fire when the current local HH:mm matches the armed wake time
 * and we have not already dismissed for today.
 */
export function shouldFire(
  now: Date,
  wakeTime: string | null,
  dismissedOn: string | null,
): boolean {
  if (!wakeTime) return false
  if (formatWakeTime(now) !== wakeTime) return false
  if (dismissedOn === formatDay(now)) return false
  return true
}
