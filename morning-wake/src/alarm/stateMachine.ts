import {
  type AlarmEvent,
  type AlarmState,
  initialAlarmState,
} from './types'

export function transition(state: AlarmState, event: AlarmEvent): AlarmState {
  switch (event.type) {
    case 'ARM':
      return {
        ...state,
        phase: 'armed',
        wakeTime: event.wakeTime,
        episodeTitle: null,
      }
    case 'DISARM':
      if (state.phase !== 'armed') return state
      return {
        ...state,
        phase: 'idle',
        wakeTime: null,
        episodeTitle: null,
      }
    case 'FIRE':
      if (state.phase !== 'armed') return state
      return {
        ...state,
        phase: 'ringing',
        episodeTitle: event.episodeTitle ?? 'The Daily',
      }
    case 'FIRE_FALLBACK':
      if (state.phase !== 'armed' && state.phase !== 'ringing') return state
      return {
        ...state,
        phase: 'ringing_fallback',
        episodeTitle: null,
      }
    case 'DISMISS_QR':
      if (state.phase !== 'ringing' && state.phase !== 'ringing_fallback') {
        return state
      }
      return {
        ...state,
        phase: 'routine',
        dismissedOn: event.day,
      }
    case 'STOP_ROUTINE':
      if (state.phase !== 'routine') return state
      return {
        ...state,
        phase: 'idle',
        wakeTime: null,
        episodeTitle: null,
      }
    case 'RESET':
      return { ...initialAlarmState }
    default:
      return state
  }
}
