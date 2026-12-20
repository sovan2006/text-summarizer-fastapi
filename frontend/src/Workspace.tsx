import { BarChart3, BookOpen, Cpu, Github, History, Home, Menu, Moon, PanelLeftClose, PanelLeftOpen, Settings2, Sparkles, Sun, X } from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useOutletContext } from 'react-router'
import { defaults, exampleText, getStored, store, words, type RecordItem, type Settings } from './data'
import { checkHealth, REPO, summarize } from './services/api'
import { Brand, Button } from './ui'

const nav = [
  ['', 'Overview', Home], ['summarizer', 'AI Summarizer', Sparkles], ['history', 'Summary History', History],
  ['analytics', 'Analytics', BarChart3], ['model', 'AI Model', Cpu], ['api', 'API Documentation', BookOpen], ['settings', 'Settings', Settings2],
] as const

type Health = { phase: 'checking' } | { phase: 'online'; device: string } | { phase: 'offline'; message: string }
type WorkspaceState = {
  settings: Settings; saveSettings: (value: Settings) => void; clearData: () => void
  history: RecordItem[]; saveHistory: (items: RecordItem[]) => void
  text: string; setText: (value: string) => void; result: RecordItem | null; openRecord: (item: RecordItem) => void
  health: Health; refresh: () => void; running: boolean; error: string; run: (text: string) => void; cancel: () => void
  notify: (message: string) => void
}
export const useWorkspace = () => useOutletContext<WorkspaceState>()

export function HealthBadge({ health }: { health: Health }) {
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${health.phase === 'online' ? 'bg-emerald-100 text-emerald-900' : health.phase === 'offline' ? 'bg-amber-100 text-amber-950' : 'bg-soft text-accent'}`}><span className={`size-2 shrink-0 rounded-full ${health.phase === 'online' ? 'bg-emerald-600' : health.phase === 'offline' ? 'bg-amber-600' : 'bg-blue-600'}`} />{health.phase === 'online' ? `Connected · ${health.device}` : health.phase === 'offline' ? 'Backend offline' : 'Checking backend'}</span>
}

export default function Workspace() {
  const loc = useLocation()
  const [settings, setSettings] = useState(() => ({ ...defaults, ...getStored<Partial<Settings>>('settings', {}) }))
  const [history, setHistory] = useState(() => getStored<RecordItem[]>('history', []))
  const [text, setText] = useState('')
  const [result, setResult] = useState<RecordItem | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [health, setHealth] = useState<Health>({ phase: 'checking' })
  const [collapsed, setCollapsed] = useState(false)
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  const [toast, setToast] = useState('')
  const [probe, setProbe] = useState(0)
  const drawer = useRef<HTMLDialogElement>(null)
  const request = useRef<AbortController | null>(null)
  const epoch = useRef(0)
  const keepHistory = useRef(settings.history)
  const savedRecords = useRef(history)
  const toastTimer = useRef<number>(0)
  const notify = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 3300)
  }, [])

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    let pending = false
    const poll = async () => {
      if (pending) return
      pending = true
      try {
        const device = await checkHealth(controller.signal)
        if (!controller.signal.aborted) setHealth({ phase: 'online', device })
      } catch (err) {
        if (!controller.signal.aborted) setHealth({ phase: 'offline', message: (err as Error).message })
      } finally { pending = false }
    }
    void poll()
    const timer = window.setInterval(poll, 30_000)
    return () => { controller.abort(); window.clearInterval(timer) }
  }, [probe])
  useEffect(() => () => { epoch.current++; request.current?.abort(); window.clearTimeout(toastTimer.current) }, [])
  useEffect(() => {
    if (loc.pathname.endsWith('/summarizer') && new URLSearchParams(loc.search).get('sample') === '1') {
      request.current?.abort()
      setText(exampleText)
    }
  }, [loc.pathname, loc.search])

  const dark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark)
  const current = nav.find(([path]) => `/workspace${path ? '/' + path : ''}` === loc.pathname)?.[1] ?? 'Workspace'
  const refresh = () => { setHealth({ phase: 'checking' }); setProbe(value => value + 1) }
  function saveHistory(items: RecordItem[]) {
    savedRecords.current = items
    setHistory(items)
    if (!store('history', items.length ? items : null)) notify('Browser storage is unavailable. Changes apply to this session only.')
  }
  function saveSettings(value: Settings) {
    keepHistory.current = value.history
    setSettings(value)
    if (!store('settings', value)) notify('Browser storage is unavailable. Settings apply to this session only.')
  }
  function clearData() {
    epoch.current++
    request.current?.abort()
    request.current = null
    keepHistory.current = false
    savedRecords.current = []
    setSettings(defaults); setHistory([]); setText(''); setResult(null); setError(''); setRunning(false)
    const settingsRemoved = store('settings', null)
    const historyRemoved = store('history', null)
    notify(settingsRemoved && historyRemoved ? 'Browser-local data cleared.' : 'Session data cleared, but browser storage could not be updated.')
  }
  async function run(value: string) {
    if (request.current) return
    const original = value.trim()
    if (!original) { setError('Enter some text before summarizing.'); return }
    const controller = new AbortController()
    const generation = ++epoch.current
    request.current = controller
    setError(''); setRunning(true)
    const start = performance.now()
    try {
      const summary = await summarize(original, controller.signal)
      if (generation !== epoch.current || controller.signal.aborted) return
      const item: RecordItem = { id: crypto.randomUUID(), original, summary, date: new Date().toISOString(), originalWords: words(original), summaryWords: words(summary), duration: performance.now() - start }
      setResult(item)
      if (keepHistory.current) saveHistory([item, ...savedRecords.current])
    } catch (err) {
      if (generation === epoch.current) setError((err as Error).message)
    } finally {
      if (generation === epoch.current) { request.current = null; setRunning(false) }
    }
  }
  function openRecord(item: RecordItem) {
    epoch.current++
    request.current?.abort()
    request.current = null
    setRunning(false); setError(''); setText(item.original); setResult(item)
  }
  const links = (compact = false) => nav.map(([path, title, Icon]) => <NavLink end key={title} to={`/workspace${path ? '/' + path : ''}`} title={compact ? title : undefined} aria-label={title} onClick={() => drawer.current?.close()} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${isActive ? 'bg-soft text-accent' : 'text-muted hover:bg-soft hover:text-ink'} ${compact ? 'justify-center' : ''}`}><Icon size={19} className="shrink-0" />{!compact && <span>{title}</span>}</NavLink>)
  const context: WorkspaceState = { settings, saveSettings, clearData, history, saveHistory, text, setText, result, openRecord, health, refresh, running, error, run, cancel: () => request.current?.abort(), notify }
  return <MotionConfig reducedMotion="user"><div data-theme={dark ? 'dark' : 'light'} className="min-h-screen bg-canvas text-ink">
    <div className="flex min-h-screen">
      <motion.aside initial={false} animate={{ width: collapsed ? 77 : 242 }} transition={{ duration: 0.2 }} className="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-line bg-surface lg:flex">
        <div className={`flex h-[72px] shrink-0 items-center border-b border-line ${collapsed ? 'justify-center' : 'px-5'}`}>
          {collapsed ? <Button variant="ghost" className="size-11 px-0" aria-label="Expand sidebar" onClick={() => setCollapsed(false)}><PanelLeftOpen size={19} /></Button> : <Brand />}
        </div>
        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 overflow-y-auto px-3 pt-5">{links(collapsed)}</nav>
        {!collapsed && <Button variant="ghost" className="mx-3 my-4 justify-start" onClick={() => setCollapsed(true)}><PanelLeftClose size={18} /> Collapse sidebar</Button>}
      </motion.aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-[72px] flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-surface px-3 py-2 sm:px-6">
          <div className="flex items-center gap-2"><Button variant="ghost" className="size-11 px-0 lg:hidden" aria-label="Open navigation menu" onClick={() => drawer.current?.showModal()}><Menu size={21} /></Button><span className="font-display text-[15px] font-bold">{current}</span></div>
          <div className="flex items-center gap-1 sm:gap-2"><HealthBadge health={health} /><Button variant="ghost" className="size-11 px-0" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => saveSettings({ ...settings, theme: dark ? 'light' : 'dark' })}>{dark ? <Sun size={19} /> : <Moon size={18} />}</Button><Button variant="ghost" asChild className="size-11 px-0"><a aria-label="GitHub repository" href={REPO} target="_blank" rel="noreferrer"><Github size={19} /></a></Button></div>
        </header>
        <motion.main key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="mx-auto max-w-[1450px] px-4 py-7 sm:px-7 sm:py-9 xl:px-9"><Outlet context={context} /></motion.main>
      </div>
    </div>
    <dialog ref={drawer} aria-label="Workspace navigation menu" className="fixed inset-y-0 left-0 m-0 h-full max-h-full w-[min(19rem,90vw)] max-w-none border-r border-line bg-surface p-4 text-ink backdrop:bg-slate-950/45" onClick={event => { if (event.target === event.currentTarget) drawer.current?.close() }}>
      <div className="mb-4 flex items-center justify-between gap-2"><Brand /><Button variant="ghost" className="size-11 shrink-0 px-0" aria-label="Close navigation menu" onClick={() => drawer.current?.close()}><X size={20} /></Button></div>
      <nav aria-label="Mobile workspace navigation" className="space-y-1">{links()}</nav>
    </dialog>
    <div role="status" className="fixed bottom-5 right-5 z-30 max-w-[calc(100vw-2.5rem)]">{toast && <motion.div key={toast} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">{toast}</motion.div>}</div>
  </div></MotionConfig>
}
