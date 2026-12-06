import { beforeEach, describe, expect, it } from 'vitest'
import {
  dismissPayload,
  getOrCreateDismissToken,
  payloadMatchesToken,
} from './token'

describe('qr token', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates a stable dismiss token', () => {
    const a = getOrCreateDismissToken()
    const b = getOrCreateDismissToken()
    expect(a).toBe(b)
    expect(dismissPayload(a).startsWith('morning-wake:')).toBe(true)
  })

  it('matches exact payload and raw token', () => {
    const token = 'abc123token'
    expect(payloadMatchesToken(dismissPayload(token), token)).toBe(true)
    expect(payloadMatchesToken(token, token)).toBe(true)
    expect(payloadMatchesToken('morning-wake:other', token)).toBe(false)
  })
})
