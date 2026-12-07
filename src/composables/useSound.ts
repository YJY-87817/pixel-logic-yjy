import { useSettings } from './useSettings'

export type SoundName = 'fill' | 'clear' | 'hint' | 'complete' | 'timeout'

interface Note {
  /** Frequency in Hz. */
  freq: number
  /** Start offset in seconds. */
  at: number
  duration: number
  type?: OscillatorType
}

/** Short synthesized effects: no audio files are needed. */
const SOUNDS: Readonly<Record<SoundName, Note[]>> = {
  fill: [{ freq: 660, at: 0, duration: 0.05, type: 'triangle' }],
  clear: [{ freq: 330, at: 0, duration: 0.05, type: 'triangle' }],
  hint: [
    { freq: 880, at: 0, duration: 0.08 },
    { freq: 1175, at: 0.08, duration: 0.1 },
  ],
  complete: [
    { freq: 523, at: 0, duration: 0.12 },
    { freq: 659, at: 0.1, duration: 0.12 },
    { freq: 784, at: 0.2, duration: 0.12 },
    { freq: 1047, at: 0.3, duration: 0.3 },
  ],
  timeout: [
    { freq: 220, at: 0, duration: 0.25, type: 'sawtooth' },
    { freq: 165, at: 0.25, duration: 0.35, type: 'sawtooth' },
  ],
}

let context: AudioContext | null = null

/** One shared AudioContext, created on first use (browsers require a user gesture). */
function audioContext(): AudioContext | null {
  if (context) return context
  const Ctor =
    globalThis.AudioContext ??
    (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    context = new Ctor()
  } catch {
    return null
  }
  return context
}

/** Play `name` if sound is enabled in settings. Silently does nothing without Web Audio. */
export function useSound() {
  const { settings } = useSettings()

  function play(name: SoundName) {
    if (!settings.value.soundEnabled) return
    const ctx = audioContext()
    if (!ctx) return
    if (ctx.state === 'suspended') void ctx.resume()
    const start = ctx.currentTime
    for (const note of SOUNDS[name]) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = note.type ?? 'sine'
      osc.frequency.value = note.freq
      const t0 = start + note.at
      // Short attack and decay to avoid clicks.
      gain.gain.setValueAtTime(0, t0)
      gain.gain.linearRampToValueAtTime(0.08, t0 + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.duration)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + note.duration + 0.02)
    }
  }

  return { play }
}
