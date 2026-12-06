import { lazy, Suspense } from 'react'

const QrScanner = lazy(async () => {
  const mod = await import('../qr/QrScanner')
  return { default: mod.QrScanner }
})

type Props = {
  episodeTitle: string | null
  fallback: boolean
  statusMessage: string | null
  onDismiss: () => void
}

export function RingingScreen({
  episodeTitle,
  fallback,
  statusMessage,
  onDismiss,
}: Props) {
  return (
    <div className="stack ringing">
      <header className="hero">
        <p className="eyebrow">Get up</p>
        <h1>{fallback ? 'Alarm' : 'The Daily'}</h1>
        <p className="lede">
          {fallback
            ? 'Podcast unavailable — fallback tone is playing. Scan the kitchen QR.'
            : episodeTitle ?? 'Starting today’s episode…'}
        </p>
        {statusMessage ? <p className="status">{statusMessage}</p> : null}
      </header>

      <Suspense fallback={<p className="scanner-hint">Starting camera…</p>}>
        <QrScanner active onDismiss={onDismiss} />
      </Suspense>

      <p className="subtle center">
        No snooze. Take this iPad to the kitchen and scan the QR. Audio keeps
        going after you’re confirmed up.
      </p>
    </div>
  )
}
