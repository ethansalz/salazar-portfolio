import { useCallback, useEffect, useRef, useState } from 'react'
import { formatDay, shouldFire } from '../alarm/schedule'
import { transition } from '../alarm/stateMachine'
import { loadAlarmConfig, saveAlarmConfig } from '../alarm/storage'
import {
  initialAlarmState,
  type AlarmState,
} from '../alarm/types'
import { releaseWakeLock, requestWakeLock } from '../alarm/wakeLock'
import { PlaybackController } from '../audio/playback'
import { fetchLatestDailyEpisode } from '../podcast/theDaily'

export function useAlarmEngine() {
  const [state, setState] = useState<AlarmState>(() => {
    const config = loadAlarmConfig()
    if (config.wakeTime) {
      return {
        ...initialAlarmState,
        phase: 'armed',
        wakeTime: config.wakeTime,
        dismissedOn: config.dismissedOn,
      }
    }
    return {
      ...initialAlarmState,
      dismissedOn: config.dismissedOn,
    }
  })
  const [nowLabel, setNowLabel] = useState(() => new Date().toLocaleTimeString())
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const playbackRef = useRef<PlaybackController | null>(null)
  const firingRef = useRef(false)

  const getPlayback = useCallback(() => {
    if (!playbackRef.current) {
      playbackRef.current = new PlaybackController()
    }
    return playbackRef.current
  }, [])

  const persist = useCallback((next: AlarmState) => {
    const config = loadAlarmConfig()
    saveAlarmConfig({
      ...config,
      wakeTime: next.wakeTime,
      dismissedOn: next.dismissedOn,
    })
  }, [])

  const arm = useCallback(
    (wakeTime: string) => {
      setState((prev) => {
        const next = transition(prev, { type: 'ARM', wakeTime })
        persist(next)
        return next
      })
      setStatusMessage(`Armed for ${wakeTime}. Leave this app open on the iPad overnight.`)
      void requestWakeLock()
    },
    [persist],
  )

  const disarm = useCallback(() => {
    setState((prev) => {
      const next = transition(prev, { type: 'DISARM' })
      persist(next)
      return next
    })
    void releaseWakeLock()
    setStatusMessage(null)
  }, [persist])

  const fireAlarm = useCallback(async () => {
    if (firingRef.current) return
    firingRef.current = true
    setStatusMessage('Fetching today’s Daily…')
    const playback = getPlayback()

    try {
      const episode = await fetchLatestDailyEpisode()
      setState((prev) => {
        const next = transition(prev, {
          type: 'FIRE',
          episodeTitle: episode.title,
        })
        persist(next)
        return next
      })
      await playback.playUrl(episode.audioUrl)
      setIsPlaying(true)
      setStatusMessage('Scan the kitchen QR to confirm you’re up.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Daily unavailable'
      setStatusMessage(`Daily failed (${message}). Playing fallback alarm.`)
      setState((prev) => {
        const next = transition(prev, { type: 'FIRE_FALLBACK' })
        persist(next)
        return next
      })
      try {
        await playback.playFallback()
        setIsPlaying(true)
      } catch {
        setStatusMessage('Could not play audio. Check iPad silent switch and volume.')
      }
    } finally {
      firingRef.current = false
    }
  }, [getPlayback, persist])

  const dismissWithQr = useCallback(() => {
    const day = formatDay(new Date())
    setState((prev) => {
      const next = transition(prev, { type: 'DISMISS_QR', day })
      persist(next)
      return next
    })
    const playback = getPlayback()
    if (playback.getMode() === 'fallback') {
      playback.stop()
      setIsPlaying(false)
      setStatusMessage('You’re up. Fallback alarm stopped.')
    } else {
      setStatusMessage('You’re up. The Daily keeps playing through your routine.')
    }
  }, [getPlayback, persist])

  const togglePause = useCallback(async () => {
    if (state.phase !== 'routine') return
    const playback = getPlayback()
    if (playback.isPaused()) {
      await playback.resume()
      setIsPlaying(true)
    } else {
      playback.pause()
      setIsPlaying(false)
    }
  }, [getPlayback, state.phase])

  const stopRoutine = useCallback(() => {
    getPlayback().stop()
    setIsPlaying(false)
    setState((prev) => {
      const next = transition(prev, { type: 'STOP_ROUTINE' })
      persist(next)
      return next
    })
    void releaseWakeLock()
    setStatusMessage(null)
  }, [getPlayback, persist])

  const testRingNow = useCallback(async () => {
    setState((prev) => {
      const armed =
        prev.phase === 'armed'
          ? prev
          : transition(prev, {
              type: 'ARM',
              wakeTime: prev.wakeTime ?? '07:00',
            })
      persist(armed)
      return armed
    })
    await fireAlarm()
  }, [fireAlarm, persist])

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date()
      setNowLabel(now.toLocaleTimeString())
      setState((prev) => {
        if (prev.phase !== 'armed') return prev
        if (!shouldFire(now, prev.wakeTime, prev.dismissedOn)) return prev
        void fireAlarm()
        return prev
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [fireAlarm])

  useEffect(() => {
    if (state.phase === 'armed' || state.phase === 'ringing' || state.phase === 'ringing_fallback') {
      void requestWakeLock()
    }
  }, [state.phase])

  useEffect(() => {
    return () => {
      playbackRef.current?.stop()
      void releaseWakeLock()
    }
  }, [])

  return {
    state,
    nowLabel,
    statusMessage,
    isPlaying,
    arm,
    disarm,
    dismissWithQr,
    togglePause,
    stopRoutine,
    testRingNow,
  }
}
