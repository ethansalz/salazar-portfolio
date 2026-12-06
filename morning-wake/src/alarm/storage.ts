export type AlarmConfig = {
  wakeTime: string | null
  dismissToken: string
  dismissedOn: string | null
}

const STORAGE_KEY = 'morning-wake.config.v1'

function randomToken(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 16)
  }
  return Math.random().toString(36).slice(2, 18)
}

export function defaultConfig(): AlarmConfig {
  return {
    wakeTime: null,
    dismissToken: randomToken(),
    dismissedOn: null,
  }
}

export function loadAlarmConfig(): AlarmConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const created = defaultConfig()
      saveAlarmConfig(created)
      return created
    }
    const parsed = JSON.parse(raw) as Partial<AlarmConfig>
    return {
      wakeTime: parsed.wakeTime ?? null,
      dismissToken: parsed.dismissToken || randomToken(),
      dismissedOn: parsed.dismissedOn ?? null,
    }
  } catch {
    const created = defaultConfig()
    saveAlarmConfig(created)
    return created
  }
}

export function saveAlarmConfig(config: AlarmConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}
