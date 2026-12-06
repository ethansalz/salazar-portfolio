import { loadAlarmConfig, saveAlarmConfig } from '../alarm/storage'

export const QR_PREFIX = 'morning-wake:'

export function dismissPayload(token: string): string {
  return `${QR_PREFIX}${token}`
}

export function getOrCreateDismissToken(): string {
  const config = loadAlarmConfig()
  if (!config.dismissToken) {
    const next = loadAlarmConfig()
    saveAlarmConfig(next)
    return next.dismissToken
  }
  return config.dismissToken
}

export function payloadMatchesToken(payload: string, token: string): boolean {
  const trimmed = payload.trim()
  return (
    trimmed === dismissPayload(token) ||
    trimmed === token ||
    trimmed.endsWith(`#${dismissPayload(token)}`)
  )
}
