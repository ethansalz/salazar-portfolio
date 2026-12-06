import { useState } from 'react'
import { QrPrint } from '../qr/QrPrint'

type Props = {
  wakeTime: string | null
  phase: string
  nowLabel: string
  statusMessage: string | null
  onArm: (wakeTime: string) => void
  onDisarm: () => void
  onTest: () => void
}

export function ArmScreen({
  wakeTime,
  phase,
  nowLabel,
  statusMessage,
  onArm,
  onDisarm,
  onTest,
}: Props) {
  const [time, setTime] = useState(wakeTime ?? '07:00')
  const armed = phase === 'armed'

  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Morning Wake</p>
        <h1>{armed ? 'Armed' : 'Set wake time'}</h1>
        <p className="lede">
          The Daily is the alarm. Scan the kitchen QR to prove you got up — then
          keep listening through your routine.
        </p>
        <p className="clock" aria-live="polite">
          {nowLabel}
        </p>
      </header>

      <section className="panel">
        <label className="field">
          <span>Wake time</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={armed}
          />
        </label>

        <div className="row">
          {armed ? (
            <button type="button" className="button button--ghost" onClick={onDisarm}>
              Disarm
            </button>
          ) : (
            <button type="button" className="button" onClick={() => onArm(time)}>
              Arm alarm
            </button>
          )}
          <button type="button" className="button button--ghost" onClick={onTest}>
            Test ring now
          </button>
        </div>

        {statusMessage ? <p className="status">{statusMessage}</p> : null}
        {armed ? (
          <p className="subtle">
            Leave Morning Wake open on a charged iPad overnight. iOS will not
            reliably fire if the app is fully closed.
          </p>
        ) : null}
      </section>

      <QrPrint />
    </div>
  )
}
