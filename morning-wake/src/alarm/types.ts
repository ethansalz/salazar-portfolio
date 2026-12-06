export type AlarmPhase =
  | 'idle'
  | 'armed'
  | 'ringing'
  | 'ringing_fallback'
  | 'routine'

export type AlarmState = {
  phase: AlarmPhase
  wakeTime: string | null
  dismissedOn: string | null
  episodeTitle: string | null
}

export type AlarmEvent =
  | { type: 'ARM'; wakeTime: string }
  | { type: 'DISARM' }
  | { type: 'FIRE'; episodeTitle?: string }
  | { type: 'FIRE_FALLBACK' }
  | { type: 'DISMISS_QR'; day: string }
  | { type: 'STOP_ROUTINE' }
  | { type: 'RESET' }

export const initialAlarmState: AlarmState = {
  phase: 'idle',
  wakeTime: null,
  dismissedOn: null,
  episodeTitle: null,
}
