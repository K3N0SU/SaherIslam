import { env, pipeline } from '@huggingface/transformers'

env.allowLocalModels = false

type Msg =
  | { type: 'load' }
  | { type: 'transcribe'; id: number; audio: Float32Array; words: boolean }

const MODELS = [
  { id: 'An0xity/whisper-base-ar-quran-onnx-timestamped', dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, timestamps: true },
  { id: 'eventhorizon0/tarteel-ai-onnx-whisper-base-ar-quran', dtype: { encoder_model: 'q8', decoder_model_merged: 'q4' }, timestamps: false },
] as const

let asr: any = null
let modelInfo: (typeof MODELS)[number] | null = null
let loading: Promise<void> | null = null

async function load() {
  if (asr) return
  loading ??= (async () => {
    const gpu = false
    let lastErr: unknown = null
    for (const m of MODELS) {
      try {
        asr = await pipeline('automatic-speech-recognition', m.id, {
          device: 'wasm',
          dtype: m.dtype as never,
          progress_callback: (p: { status: string; file?: string; progress?: number; loaded?: number; total?: number }) => postMessage({ type: 'progress', ...p }),
        })
        modelInfo = m
        postMessage({ type: 'ready', model: m.id, device: gpu ? 'webgpu' : 'wasm', timestamps: m.timestamps })
        return
      } catch (e) {
        lastErr = e
        postMessage({ type: 'progress', status: 'fallback', file: String((e as Error)?.message ?? e) })
      }
    }
    loading = null
    throw lastErr
  })()
  return loading
}

self.onmessage = async (e: MessageEvent<Msg>) => {
  const msg = e.data
  try {
    if (msg.type === 'load') { await load(); return }
    if (msg.type === 'transcribe') {
      await load()
      const long = msg.audio.length > 16000 * 28
      const base = { language: 'arabic', task: 'transcribe', ...(long ? { chunk_length_s: 30, stride_length_s: 5 } : {}) }
      let out: { text: string; chunks?: { text: string; timestamp: [number, number | null] }[] }
      let words = false
      if (msg.words && modelInfo?.timestamps) {
        try {
          out = await asr(msg.audio, { ...base, return_timestamps: 'word' })
          words = true
        } catch {
          out = await asr(msg.audio, base)
        }
      } else out = await asr(msg.audio, base)
      postMessage({ type: 'result', id: msg.id, text: out.text, chunks: words ? out.chunks ?? [] : [] })
    }
  } catch (err) {
    postMessage({ type: 'error', id: (msg as { id?: number }).id, message: String((err as Error)?.message ?? err) })
  }
}
