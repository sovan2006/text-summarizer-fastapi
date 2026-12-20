const rawApiBase = import.meta.env.VITE_API_BASE_URL?.trim()
export const API_BASE = (rawApiBase === '/' ? '' : rawApiBase || (import.meta.env.DEV ? 'http://localhost:8000' : '')).replace(/\/+$/, '')
export const API_DISPLAY = API_BASE || (typeof window !== 'undefined' ? window.location.origin : '')
export const REPO = 'https://github.com/sovan2006/text-summarizer-fastapi'

type Payload = { error?: unknown; detail?: unknown; status?: unknown; device?: unknown; summary?: unknown }

async function request(path: string, options: RequestInit = {}, timeout = 60_000): Promise<Payload> {
  const timer = AbortSignal.timeout(timeout)
  const signal = options.signal ? AbortSignal.any([options.signal, timer]) : timer
  try {
    const response = await fetch(`${API_BASE}${path}`, { ...options, signal, cache: 'no-store' })
    let data: Payload
    try {
      const parsed: unknown = await response.json()
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
      data = parsed
    } catch {
      if (signal.aborted) throw signal.reason
      throw new Error(response.ok ? 'The backend returned an invalid JSON response.' : `The backend returned HTTP ${response.status} without a valid JSON response.`)
    }
    if (typeof data.error === 'string') throw new Error(data.error || 'Model inference failed.')
    if (!response.ok) {
      const detail = typeof data.detail === 'string' ? data.detail : Array.isArray(data.detail) ? data.detail.map(item => item?.msg).filter(Boolean).join('; ') : ''
      throw new Error(detail || (response.status === 503 ? 'The model is not ready yet.' : `The backend returned HTTP ${response.status}.`))
    }
    return data
  } catch (error) {
    if (options.signal?.aborted) throw new Error('Request cancelled.')
    if (timer.aborted) throw new Error('The request timed out. Check the backend and try again.')
    if (error instanceof TypeError) throw new Error('Could not reach the backend. Check the API URL, network and CORS settings.')
    throw error
  }
}

async function getSummary(path: string, options?: RequestInit) {
  const data = await request(path, options)
  if (typeof data.summary !== 'string' || !data.summary.trim()) throw new Error('The model did not return a usable summary.')
  return data.summary.trim()
}

export const summarize = (dialogue: string, signal: AbortSignal) => getSummary('/summarize/', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dialogue }), signal,
})
export const testModel = (signal: AbortSignal) => getSummary('/test-model', { signal })
export async function checkHealth(signal: AbortSignal) {
  const data = await request('/health', { signal }, 5_000)
  if (data.status !== 'running' || typeof data.device !== 'string' || !data.device.trim()) throw new Error('The backend has not reported that the model is ready.')
  return data.device
}
