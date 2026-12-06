import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { dismissPayload, getOrCreateDismissToken } from './token'

export function QrPrint() {
  const [dataUrl, setDataUrl] = useState<string>('')
  const token = getOrCreateDismissToken()
  const payload = dismissPayload(token)

  useEffect(() => {
    let cancelled = false
    void QRCode.toDataURL(payload, {
      width: 512,
      margin: 2,
      color: { dark: '#07080A', light: '#F4F6F8' },
    }).then((url) => {
      if (!cancelled) setDataUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [payload])

  return (
    <section className="panel qr-print">
      <h2>Kitchen QR</h2>
      <p>
        Print this and put it in the kitchen. While the alarm is ringing, scan
        it with this iPad to confirm you got up. The Daily keeps playing after.
      </p>
      {dataUrl ? (
        <img className="qr-image" src={dataUrl} alt="Morning Wake dismiss QR code" />
      ) : (
        <div className="qr-image qr-image--loading">Generating…</div>
      )}
      <p className="mono subtle">{payload}</p>
      <button type="button" className="button button--ghost" onClick={() => window.print()}>
        Print QR
      </button>
    </section>
  )
}
