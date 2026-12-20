export const dialogue = [
  ['Maya', 'Hey Alex, quick check-in on the product launch. Are we still on track for next Friday?'],
  ['Alex', 'Design is ready. Engineering needs two more days to finish the onboarding flow.'],
  ['Maya', 'Let’s move the launch to Tuesday. Can you update the timeline and let marketing know?'],
  ['Alex', 'Absolutely. I’ll send the revised timeline and brief marketing by end of day.'],
] as const
export const exampleText = dialogue.map(([name, text]) => `${name}: ${text}`).join('\n')
export const exampleSummary = 'Maya and Alex agreed to move the product launch to Tuesday so engineering can finish the onboarding flow. Alex will update the timeline and brief marketing by end of day.'
export const pipeline = ['Input text', 'Text preprocessing', 'Tokenization', 'T5 Transformer', 'Beam search', 'Generated summary']
export const modelSpecs = [
  ['Model', 'Fine-tuned T5-Small'], ['Dataset', 'SAMSum dialogues'],
  ['Architecture', 'Encoder-decoder Transformer'], ['Backend', 'FastAPI'],
  ['Framework', 'PyTorch'], ['Model library', 'Hugging Face Transformers'],
  ['Input limit', '512 tokens'], ['Generation limit', '128 tokens'],
  ['Beam search', '4 beams'], ['Device support', 'CPU / CUDA'],
]

export type Format = 'txt' | 'md'
export type Settings = { theme: 'light' | 'dark' | 'system'; font: number; history: boolean; format: Format }
export type RecordItem = { id: string; original: string; summary: string; date: string; originalWords: number; summaryWords: number; duration: number }
export const defaults: Settings = { theme: 'system', font: 15, history: false, format: 'txt' }
export const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
export const compression = (original: number, summary: number) => original ? (1 - summary / original) * 100 : 0
export const durationLabel = (ms: number) => ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`
export const dateLabel = (date: string) => new Date(date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
export const readTime = (count: number) => `${(count / 200).toFixed(1)} min`

export function getStored<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(`summariq.${key}`) ?? 'null') ?? fallback } catch { return fallback }
}
export function store(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(`summariq.${key}`)
    else localStorage.setItem(`summariq.${key}`, JSON.stringify(value))
    return true
  } catch { return false }
}
export function download(items: RecordItem[], format: Format) {
  const content = items.map(item => format === 'md' ? `## Summary (${dateLabel(item.date)})\n\n${item.summary}` : item.summary).join('\n\n---\n\n')
  const url = URL.createObjectURL(new Blob([content], { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `summariq-${items.length === 1 ? 'summary' : 'history'}.${format}`
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
