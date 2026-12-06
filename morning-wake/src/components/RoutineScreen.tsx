type Props = {
  episodeTitle: string | null
  isPlaying: boolean
  statusMessage: string | null
  onTogglePause: () => void
  onStop: () => void
}

export function RoutineScreen({
  episodeTitle,
  isPlaying,
  statusMessage,
  onTogglePause,
  onStop,
}: Props) {
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">You’re up</p>
        <h1>Morning routine</h1>
        <p className="lede">
          {episodeTitle
            ? `${episodeTitle} keeps playing while you get ready.`
            : 'Alarm cleared. Enjoy the quiet — or arm tomorrow’s wake time.'}
        </p>
        {statusMessage ? <p className="status">{statusMessage}</p> : null}
      </header>

      <section className="panel">
        <div className="row">
          {episodeTitle ? (
            <button type="button" className="button" onClick={onTogglePause}>
              {isPlaying ? 'Pause' : 'Resume'}
            </button>
          ) : null}
          <button type="button" className="button button--ghost" onClick={onStop}>
            Done for today
          </button>
        </div>
      </section>
    </div>
  )
}
