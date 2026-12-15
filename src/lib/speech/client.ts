import { create } from 'zustand'

interface SpeechState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  progress: number
  file: string
  device: string
  timestamps: boolean
  error: string | null
}
export const useSpeech = create<SpeechState>(() => ({ status: 'idle', progress: 0, file: '', device: '', timestamps: false, error: null }))

let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, { res: (v: TranscribeResult) => void; rej: (e: Error) => void }>()
const fileProgress = new Map<string, { loaded: number; total: number }>()

export interface TranscribeResult { text: string; chunks: { text: string; timestamp: [number, number | null] }[] }

function getWorker() {
  if (worker) return worker
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (e) => {
    const m = e.data
    if (m.type === 'progress') {
      if (m.file && m.total) {
        fileProgress.set(m.file, { loaded: m.loaded ?? 0, total: m.total })
        let l = 0, t = 0
        fileProgress.forEach((v) => { l += v.loaded; t += v.total })
        useSpeech.setState({ progress: t ? l / t : 0, file: m.file })
      }
    } else if (m.type === 'ready') {
      useSpeech.setState({ status: 'ready', progress: 1, device: m.device, timestamps: m.timestamps })
    } else if (m.type === 'result') {
      pending.get(m.id)?.res({ text: m.text, chunks: m.chunks })
      pending.delete(m.id)
    } else if (m.type === 'error') {
      if (m.id != null && pending.has(m.id)) { pending.get(m.id)!.rej(new Error(m.message)); pending.delete(m.id) }
      else useSpeech.setState({ status: 'error', error: m.message })
    }
  }
  worker.onerror = (e) => {
    useSpeech.setState({ status: 'error', error: e.message })
    worker?.terminate()
    worker = null
  }
  return worker
}

export function loadModel() {
  const s = useSpeech.getState()
  if (s.status === 'loading' || s.status === 'ready') return
  useSpeech.setState({ status: 'loading', error: null })
  getWorker().postMessage({ type: 'load' })
}

export function preloadModel() {
  const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return
  void navigator.storage?.persist?.().catch(() => false)
  const start = () => loadModel()
  const t = setTimeout(() => {
    if ('requestIdleCallback' in window) (window as unknown as { requestIdleCallback: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback(start, { timeout: 5000 })
    else start()
  }, 4000)
  return () => clearTimeout(t)
}

export function transcribe(audio: Float32Array, words = true): Promise<TranscribeResult> {
  const id = nextId++
  return new Promise((res, rej) => {
    pending.set(id, { res, rej })
    getWorker().postMessage({ type: 'transcribe', id, audio, words }, [audio.buffer])
  })
}

export interface Recorder { stop: () => Promise<{ pcm: Float32Array; url: string }>; cancel: () => void; level: () => number; elapsed: () => number }

export async function startRecording(): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  const ctx = new AudioContext()
  const src = ctx.createMediaStreamSource(stream)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 512
  src.connect(analyser)
  const buf = new Uint8Array(analyser.fftSize)
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t))
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  rec.start(250)
  const t0 = performance.now()
  const cleanup = () => { stream.getTracks().forEach((t) => t.stop()); void ctx.close() }
  return {
    level: () => {
      analyser.getByteTimeDomainData(buf)
      let s = 0
      for (const v of buf) s += ((v - 128) / 128) ** 2
      return Math.min(1, Math.sqrt(s / buf.length) * 4)
    },
    elapsed: () => performance.now() - t0,
    cancel: () => { try { rec.stop() } catch {} cleanup() },
    stop: () =>
      new Promise((res, rej) => {
        rec.onstop = async () => {
          cleanup()
          try {
            const blob = new Blob(chunks, { type: rec.mimeType })
            res({ pcm: await decodeTo16k(await blob.arrayBuffer()), url: URL.createObjectURL(blob) })
          } catch (e) { rej(e) }
        }
        rec.stop()
      }),
  }
}

export async function decodeTo16k(data: ArrayBuffer): Promise<Float32Array> {
  const tmp = new AudioContext()
  const decoded = await tmp.decodeAudioData(data)
  void tmp.close()
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000)
  const s = off.createBufferSource()
  s.buffer = decoded
  s.connect(off.destination)
  s.start()
  const r = await off.startRendering()
  return trimSilence(r.getChannelData(0))
}

function trimSilence(x: Float32Array) {
  const win = 320
  const th = 0.012
  let a = 0, b = x.length
  const rms = (i: number) => { let s = 0; for (let k = i; k < Math.min(x.length, i + win); k++) s += x[k] * x[k]; return Math.sqrt(s / win) }
  while (a < x.length && rms(a) < th) a += win
  while (b > a && rms(Math.max(0, b - win)) < th) b -= win
  a = Math.max(0, a - 1600); b = Math.min(x.length, b + 1600)
  const y = x.slice(a, b)
  let peak = 0
  for (const v of y) peak = Math.max(peak, Math.abs(v))
  if (peak > 0 && peak < 0.5) { const g = 0.9 / peak; for (let i = 0; i < y.length; i++) y[i] *= g }
  return y
}
