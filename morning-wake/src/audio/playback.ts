export type PlaybackMode = 'idle' | 'daily' | 'fallback'

export class PlaybackController {
  private audio: HTMLAudioElement
  private mode: PlaybackMode = 'idle'
  private endedHandler: (() => void) | null = null

  constructor(audio?: HTMLAudioElement) {
    this.audio = audio ?? new Audio()
    this.audio.preload = 'auto'
    this.audio.addEventListener('ended', () => {
      if (this.mode === 'fallback') {
        void this.audio.play().catch(() => undefined)
        return
      }
      this.endedHandler?.()
    })
  }

  onEnded(cb: (() => void) | null): void {
    this.endedHandler = cb
  }

  getMode(): PlaybackMode {
    return this.mode
  }

  async playUrl(url: string): Promise<void> {
    this.mode = 'daily'
    this.audio.loop = false
    this.audio.src = url
    this.audio.currentTime = 0
    this.audio.volume = 1
    await this.audio.play()
  }

  async playFallback(): Promise<void> {
    this.mode = 'fallback'
    this.audio.loop = true
    this.audio.src = '/fallback-alarm.wav'
    this.audio.currentTime = 0
    this.audio.volume = 1
    await this.audio.play()
  }

  pause(): void {
    this.audio.pause()
  }

  async resume(): Promise<void> {
    await this.audio.play()
  }

  stop(): void {
    this.audio.pause()
    this.audio.removeAttribute('src')
    this.audio.load()
    this.mode = 'idle'
  }

  isPaused(): boolean {
    return this.audio.paused
  }
}
