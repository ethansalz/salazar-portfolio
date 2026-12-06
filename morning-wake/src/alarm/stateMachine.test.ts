import { describe, expect, it } from 'vitest'
import { transition } from './stateMachine'
import { initialAlarmState } from './types'

describe('alarm state machine', () => {
  it('runs the happy path: arm → fire → qr → stop', () => {
    let state = initialAlarmState
    state = transition(state, { type: 'ARM', wakeTime: '07:00' })
    expect(state.phase).toBe('armed')
    expect(state.wakeTime).toBe('07:00')

    state = transition(state, {
      type: 'FIRE',
      episodeTitle: 'The Daily: Test Episode',
    })
    expect(state.phase).toBe('ringing')
    expect(state.episodeTitle).toBe('The Daily: Test Episode')

    state = transition(state, { type: 'DISMISS_QR', day: '2026-12-06' })
    expect(state.phase).toBe('routine')
    expect(state.dismissedOn).toBe('2026-12-06')

    state = transition(state, { type: 'STOP_ROUTINE' })
    expect(state.phase).toBe('idle')
    expect(state.wakeTime).toBeNull()
  })

  it('supports fallback ringing then routine after QR', () => {
    let state = transition(initialAlarmState, {
      type: 'ARM',
      wakeTime: '06:30',
    })
    state = transition(state, { type: 'FIRE_FALLBACK' })
    expect(state.phase).toBe('ringing_fallback')

    state = transition(state, { type: 'DISMISS_QR', day: '2026-12-06' })
    expect(state.phase).toBe('routine')
  })

  it('ignores QR dismiss while armed', () => {
    const armed = transition(initialAlarmState, {
      type: 'ARM',
      wakeTime: '07:00',
    })
    const next = transition(armed, { type: 'DISMISS_QR', day: '2026-12-06' })
    expect(next.phase).toBe('armed')
  })

  it('can fall back after a failed Daily fire attempt', () => {
    let state = transition(initialAlarmState, {
      type: 'ARM',
      wakeTime: '07:00',
    })
    state = transition(state, { type: 'FIRE', episodeTitle: 'The Daily' })
    state = transition(state, { type: 'FIRE_FALLBACK' })
    expect(state.phase).toBe('ringing_fallback')
  })
})
