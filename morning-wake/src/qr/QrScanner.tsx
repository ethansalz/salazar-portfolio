import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { getOrCreateDismissToken, payloadMatchesToken } from './token'

type Props = {
  active: boolean
  onDismiss: () => void
}

export function QrScanner({ active, onDismiss }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [hint, setHint] = useState('Point the camera at the kitchen QR')

  useEffect(() => {
    if (!active) return

    const token = getOrCreateDismissToken()
    const reader = new BrowserMultiFormatReader()
    let stopped = false
    let controls: { stop: () => void } | null = null

    async function start() {
      setError(null)
      try {
        if (!videoRef.current) return
        controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result) => {
            if (stopped || !result) return
            const text = result.getText()
            if (payloadMatchesToken(text, token)) {
              setHint('You’re up — continuing The Daily')
              stopped = true
              controls?.stop()
              onDismiss()
            } else {
              setHint('Wrong code — use the Morning Wake kitchen QR')
            }
          },
        )
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Camera permission is required'
        setError(message)
      }
    }

    void start()

    return () => {
      stopped = true
      controls?.stop()
    }
  }, [active, onDismiss])

  if (!active) return null

  return (
    <section className="scanner">
      <video ref={videoRef} className="scanner-video" muted playsInline />
      <p className="scanner-hint">{hint}</p>
      {error ? <p className="error">{error}</p> : null}
    </section>
  )
}
