import { useSettings } from '../stores/settings'

let ctx: AudioContext | null = null
function ac() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function bell(freq: number, at: number, dur = 1.2, gain = 0.18, partials = [1, 2.01, 2.76, 4.07]) {
  const c = ac()
  const out = c.createGain()
  out.gain.setValueAtTime(0.0001, at)
  out.gain.exponentialRampToValueAtTime(gain, at + 0.012)
  out.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  out.connect(c.destination)
  partials.forEach((p, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = freq * p
    g.gain.value = 1 / (i * 1.8 + 1)
    o.connect(g).connect(out)
    o.start(at)
    o.stop(at + dur + 0.05)
  })
}

function blip(freq: number, at: number, dur = 0.08, gain = 0.08, type: OscillatorType = 'triangle', slideTo?: number) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(c.destination)
  o.start(at)
  o.stop(at + dur + 0.02)
}

export type Sfx =
  | 'tap' | 'correct' | 'wrong' | 'complete' | 'levelup' | 'streak' | 'start' | 'stop'
  | 'flip' | 'count' | 'countDone' | 'notify' | 'adhan' | 'reveal'

const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G4: 392, A4: 440, D4: 293.66, F4: 349.23 }

export function play(s: Sfx) {
  const st = useSettings.getState()
  if (!st.sounds && s !== 'adhan' && s !== 'notify') return
  try {
    const t = ac().currentTime + 0.01
    switch (s) {
      case 'tap': blip(1200, t, 0.04, 0.04, 'sine'); break
      case 'flip': blip(500, t, 0.09, 0.05, 'sine', 900); break
      case 'reveal': blip(700, t, 0.12, 0.05, 'sine', 1400); break
      case 'count': bell(N.A5, t, 0.35, 0.07, [1, 2.7]); break
      case 'countDone': bell(N.E5, t, 1.4, 0.14); bell(N.A5, t + 0.12, 1.6, 0.12); break
      case 'correct': bell(N.E5, t, 0.6, 0.12); bell(N.A5, t + 0.09, 0.9, 0.12); break
      case 'wrong': blip(N.F4, t, 0.18, 0.08, 'triangle', N.D4); blip(N.D4, t + 0.12, 0.22, 0.07, 'triangle', 220); break
      case 'start': blip(660, t, 0.1, 0.07, 'sine', 990); break
      case 'stop': blip(990, t, 0.1, 0.07, 'sine', 560); break
      case 'complete': [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, t + i * 0.1, 1.3, 0.1)); break
      case 'levelup': [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bell(f, t + i * 0.08, 1.6, 0.1)); blip(N.C6 * 2, t + 0.45, 0.3, 0.03, 'sine'); break
      case 'streak': bell(N.G5, t, 0.9, 0.12); bell(N.C6, t + 0.14, 1.2, 0.12); bell(N.E6, t + 0.28, 1.5, 0.1); break
      case 'notify': bell(N.A5, t, 1.2, 0.16); bell(N.E5, t + 0.25, 1.6, 0.14); break
      case 'adhan':
        [N.D4 * 2, N.F4 * 2, N.A4 * 2, N.G4 * 2, N.A4 * 2].forEach((f, i) => bell(f, t + i * 0.55, 2.4, 0.16, [1, 2, 3.01]))
        break
    }
  } catch {
  }
}

export function haptic(pattern: number | number[] = 12) {
  if (!useSettings.getState().haptics) return
  try { navigator.vibrate?.(pattern) } catch {}
}

export const feedback = (s: Sfx, h: number | number[] = 12) => { play(s); haptic(h) }
