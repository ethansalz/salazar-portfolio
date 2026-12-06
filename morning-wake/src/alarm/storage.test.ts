import { beforeEach, describe, expect, it } from 'vitest'
import { loadAlarmConfig, saveAlarmConfig } from './storage'

describe('alarm storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates a config with a dismiss token when empty', () => {
    const config = loadAlarmConfig()
    expect(config.wakeTime).toBeNull()
    expect(config.dismissToken.length).toBeGreaterThan(8)
    expect(config.dismissedOn).toBeNull()
  })

  it('round-trips wake time and dismissed day', () => {
    const config = loadAlarmConfig()
    saveAlarmConfig({
      ...config,
      wakeTime: '07:15',
      dismissedOn: '2026-12-06',
    })
    const loaded = loadAlarmConfig()
    expect(loaded.wakeTime).toBe('07:15')
    expect(loaded.dismissedOn).toBe('2026-12-06')
    expect(loaded.dismissToken).toBe(config.dismissToken)
  })
})
