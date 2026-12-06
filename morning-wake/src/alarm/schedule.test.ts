import { describe, expect, it } from 'vitest'
import { formatDay, formatWakeTime, shouldFire } from './schedule'

describe('schedule', () => {
  it('formats local wake time and day', () => {
    const date = new Date(2026, 11, 6, 7, 5, 30)
    expect(formatWakeTime(date)).toBe('07:05')
    expect(formatDay(date)).toBe('2026-12-06')
  })

  it('fires only on matching minute when not dismissed today', () => {
    const now = new Date(2026, 11, 6, 7, 0, 12)
    expect(shouldFire(now, '07:00', null)).toBe(true)
    expect(shouldFire(now, '07:01', null)).toBe(false)
    expect(shouldFire(now, '07:00', '2026-12-06')).toBe(false)
    expect(shouldFire(now, '07:00', '2026-12-05')).toBe(true)
  })
})
