import { Activity, ArrowRight, ArrowUpRight, Braces, Cpu, Download, FileText, History, LoaderCircle, RotateCcw, Search, Shield, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { compression, dateLabel, download, durationLabel, modelSpecs, type Format, type RecordItem, type Settings as Preferences } from './data'
import { Architecture } from './Landing'
import { API_BASE, API_DISPLAY, REPO, testModel } from './services/api'
import { PageTitle } from './Summarizer'
import { Button, card, Empty } from './ui'
import { HealthBadge, useWorkspace } from './Workspace'

export function Overview() {
  const { health, history, settings } = useWorkspace()
  return <>
    <PageTitle title="Workspace overview" description="Generate summaries, compare results, and revisit sessions you choose to save." />
    <section className="rounded-2xl border border-line bg-soft p-6 sm:p-8">
      <span className="grid size-11 place-items-center rounded-xl bg-[#2563eb] text-white"><Sparkles size={21} /></span>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight">Start with your text</h2>
      <p className="mb-5 mt-2 max-w-xl text-sm leading-6 text-muted">Paste a transcript, drop in a .txt file, or try an example. The workspace sends your text to the configured FastAPI model to generate a summary.</p>
      <Button asChild variant="primary"><Link to="/workspace/summarizer">Open AI Summarizer <ArrowRight size={17} /></Link></Button>
    </section>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <article className={`${card} p-5`}><Activity size={21} className="mb-3 text-accent" /><h2 className="mb-3 font-display font-bold">Backend connection</h2><HealthBadge health={health} /><div className="mt-4"><Button asChild><Link to="/workspace/model">Model details <ArrowRight size={16} /></Link></Button></div></article>
      <article className={`${card} p-5`}><History size={21} className="mb-3 text-accent" /><h2 className="font-display font-bold">Browser-local history</h2><p className="mb-4 mt-2 text-sm text-muted">{history.length} saved {history.length === 1 ? 'summary' : 'summaries'} · Saving is {settings.history ? 'on' : 'off'}</p><Button asChild><Link to="/workspace/history">View history <ArrowRight size={16} /></Link></Button></article>
    </div>
  </>
}

export function SessionList({ items, remove }: { items: RecordItem[]; remove?: (id: string) => void }) {
  const { openRecord, settings } = useWorkspace()
  return <ul className="divide-y divide-line">{items.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 p-4">
    <div className="min-w-0 flex-[1_1_15rem]">
      <Link to="/workspace/summarizer" onClick={() => openRecord(item)} className="flex min-h-11 items-center gap-2 rounded-lg font-semibold hover:text-accent"><FileText className="shrink-0 text-accent" size={18} /><span className="line-clamp-2 min-w-0 text-sm [overflow-wrap:anywhere]">{item.summary}</span></Link>
      <p className="text-sm text-muted">{dateLabel(item.date)} · {item.originalWords} → {item.summaryWords} words · {durationLabel(item.duration)}</p>
    </div>
    <div className="flex gap-1">
      <Button variant="ghost" className="size-11 px-0" aria-label={`Export saved summary from ${dateLabel(item.date)}`} title="Export summary" onClick={() => download([item], settings.format)}><Download size={17} /></Button>
      {remove && <Button variant="ghost" className="size-11 px-0" aria-label={`Delete saved summary from ${dateLabel(item.date)}`} title="Delete summary" onClick={() => remove(item.id)}><Trash2 size={17} /></Button>}
    </div>
  </li>)}</ul>
}

export function HistoryPage() {
  const { history, settings, saveHistory, notify } = useWorkspace()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('new')
  const confirm = useRef<HTMLDialogElement>(null)
  const filtered = history.filter(item => `${item.original}\n${item.summary}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'new' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))
  return <>
    <PageTitle title="Summary History" description={`Saved summaries stay in this browser. History saving is ${settings.history ? 'on' : 'off'} for new summaries.`} />
    {!settings.history && <Button asChild className="mb-4"><Link to="/workspace/settings">Manage history settings <ArrowRight size={16} /></Link></Button>}
    <section className={card}>
      <div className="flex flex-wrap gap-2 border-b border-line p-4">
        <label className="flex min-h-11 min-w-0 flex-[1_1_12rem] items-center gap-2 rounded-xl border border-line px-3 text-muted"><Search size={17} className="shrink-0" /><input aria-label="Search summary history" placeholder="Search history" value={query} onChange={event => setQuery(event.target.value)} className="min-w-0 flex-1 rounded-md text-sm text-ink placeholder:text-muted" /></label>
        <select aria-label="Sort summary history" className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm" value={sort} onChange={event => setSort(event.target.value)}><option value="new">Newest first</option><option value="old">Oldest first</option></select>
        <Button disabled={!filtered.length} onClick={() => download(filtered, settings.format)}><Download size={16} /> Export results</Button>
        <Button disabled={!history.length} onClick={() => confirm.current?.showModal()}><Trash2 size={16} /> Clear all</Button>
      </div>
      {filtered.length ? <SessionList items={filtered} remove={id => { saveHistory(history.filter(item => item.id !== id)); notify('Summary removed.') }} /> : <Empty title={history.length ? 'No matching summaries' : 'No saved summaries yet'} description={history.length ? 'Try a different keyword or clear your search.' : 'Enable history in Settings and generate a summary to see it here.'} />}
    </section>
    <Confirm refDialog={confirm} title="Clear all saved summaries?" description="This permanently removes summary history from this browser." onConfirm={() => saveHistory([])} />
  </>
}

function Confirm({ refDialog, title, description, onConfirm }: { refDialog: React.RefObject<HTMLDialogElement | null>; title: string; description: string; onConfirm: () => void }) {
  return <dialog ref={refDialog} aria-label={title} className="fixed inset-0 m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-5 text-ink backdrop:bg-slate-950/50">
    <h2 className="font-display text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    <form method="dialog" className="mt-5 flex flex-wrap justify-end gap-2"><Button type="submit" autoFocus>Cancel</Button><Button type="submit" variant="primary" className="!bg-red-700 hover:!bg-red-800" onClick={onConfirm}>Confirm deletion</Button></form>
  </dialog>
}

export function Model() {
  const { health, refresh } = useWorkspace()
  const request = useRef<AbortController | null>(null)
  const [test, setTest] = useState<{ value: string; error: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => () => request.current?.abort(), [])
  async function execute() {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true); setTest(null)
    try { const value = await testModel(controller.signal); if (!controller.signal.aborted) setTest({ value, error: false }) }
    catch (err) { if (!controller.signal.aborted) setTest({ value: (err as Error).message, error: true }) }
    finally { request.current = null; if (!controller.signal.aborted) setBusy(false) }
  }
  return <>
    <PageTitle title="AI Model" description="Fine-tuned T5-Small with an encoder-decoder architecture for dialogue summarization." />
    <section className={`${card} mb-5 p-5 sm:p-6`}><h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold"><Cpu size={20} className="text-accent" /> Inference architecture</h2><Architecture /><p className="mt-4 text-sm leading-6 text-muted">The backend normalizes the dialogue and adds the T5 task prefix before tokenization. The encoder processes the input; the decoder generates a summary using beam search.</p></section>
    <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
      <section className={`${card} min-w-0 p-5`}><h2 className="mb-3 font-display text-lg font-bold">Model specifications</h2><dl className="divide-y divide-line">{modelSpecs.map(([key, value]) => <div key={key} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 text-sm"><dt className="text-muted">{key}</dt><dd className="font-semibold">{value}</dd></div>)}</dl></section>
      <section className={`${card} min-w-0 self-start p-5`}><h2 className="mb-3 font-display text-lg font-bold">Live backend diagnostics</h2><HealthBadge health={health} />{health.phase === 'offline' && <p className="mt-3 text-sm leading-6 text-muted">{health.message}</p>}
        <div className="my-4 flex flex-wrap gap-2"><Button onClick={refresh} disabled={health.phase === 'checking'}><RotateCcw size={16} /> Check connection</Button><Button onClick={execute} disabled={busy} variant="primary">{busy ? <LoaderCircle size={16} className="motion-safe:animate-spin" /> : <Activity size={16} />}{busy ? 'Testing model…' : 'Run model test'}</Button></div>
        <div aria-live="polite">{test && <p className={`rounded-xl border border-line p-4 text-sm leading-6 [overflow-wrap:anywhere] ${test.error ? 'bg-amber-50 text-amber-950' : 'bg-soft'}`}><strong>{test.error ? 'Model test failed: ' : 'Model test result: '}</strong>{test.value}</p>}</div>
      </section>
    </div>
  </>
}

const endpoints = [
  ['POST', '/summarize/', 'Generate a summary. FastAPI may return an error object even with HTTP 200.', '{ "dialogue": "Text entered by the user" }', '{ "summary": "Generated summary" }'],
  ['GET', '/health', 'Check whether the backend is running and read the active device.', '', '{ "status": "running", "device": "cpu" }'],
  ['GET', '/test-model', 'Run inference on the backend’s built-in test prompt.', '', '{ "summary": "Generated test summary" }'],
]
export function ApiDocs() {
  return <>
    <PageTitle title="API Documentation" description="Connect to the existing FastAPI service. The configured base URL is shown below." />
    <div className={`${card} mb-5 flex flex-wrap items-center justify-between gap-3 p-4`}><span className="inline-flex min-w-0 items-center gap-2 text-sm"><Braces size={18} className="shrink-0 text-accent" /><code className="[overflow-wrap:anywhere]">{API_DISPLAY}</code></span><Button asChild><a href={`${API_BASE}/docs`} target="_blank" rel="noreferrer">Open FastAPI docs <ArrowUpRight size={16} /></a></Button></div>
    <div className="grid gap-4">{endpoints.map(([method, path, details, input, output]) => <article key={path} className={`${card} p-5`}><h2 className="flex items-center gap-3 font-mono text-sm font-medium"><span className="rounded-md bg-soft px-2 py-1 text-xs font-bold text-accent">{method}</span>{path}</h2><p className="my-3 text-sm text-muted">{details}</p><dl className="grid gap-3 md:grid-cols-2">{[['JSON request', input], ['Example response', output]].filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0"><dt className="mb-1 text-sm font-semibold">{label}</dt><dd className="rounded-xl bg-canvas p-3 font-mono text-sm [overflow-wrap:anywhere]">{value}</dd></div>)}</dl></article>)}</div>
    <p className="mt-5 text-sm leading-6 text-muted">Set <code>VITE_API_BASE_URL</code> before building. For a separate frontend origin, set up CORS on FastAPI or use a same-origin reverse proxy. See the <a className="inline-flex min-h-11 items-center font-semibold text-accent underline" href={REPO} target="_blank" rel="noreferrer">upstream repository</a>.</p>
  </>
}

export function SettingsPage() {
  const { settings, saveSettings, clearData } = useWorkspace()
  const confirm = useRef<HTMLDialogElement>(null)
  const control = 'min-h-11 rounded-xl border border-line bg-surface px-3 text-sm'
  return <>
    <PageTitle title="Settings" description="Set up the workspace for this browser. Your preferences aren’t shared across devices." />
    <section className={`${card} max-w-3xl divide-y divide-line px-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><label htmlFor="theme" className="text-sm font-semibold">Appearance</label><select id="theme" className={control} value={settings.theme} onChange={event => saveSettings({ ...settings, theme: event.target.value as Preferences['theme'] })}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><label htmlFor="size" className="text-sm font-semibold">Editor font size</label><select id="size" className={control} value={settings.font} onChange={event => saveSettings({ ...settings, font: Number(event.target.value) })}>{[14, 15, 16, 18, 20].map(size => <option key={size} value={size}>{size} px</option>)}</select></div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><label htmlFor="format" className="text-sm font-semibold">Default export format</label><select id="format" className={control} value={settings.format} onChange={event => saveSettings({ ...settings, format: event.target.value as Format })}><option value="txt">Plain text (.txt)</option><option value="md">Markdown (.md)</option></select></div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><div><h2 id="history-setting" className="text-sm font-semibold">Save new summaries locally</h2><p id="history-note" className="mt-1 text-sm text-muted">Stores both transcripts and summaries in this browser. Turning it off won’t delete existing entries.</p></div><Button role="switch" aria-checked={settings.history} aria-labelledby="history-setting" aria-describedby="history-note" variant={settings.history ? 'primary' : 'outline'} onClick={() => saveSettings({ ...settings, history: !settings.history })}>{settings.history ? 'On' : 'Off'}</Button></div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><div><h2 className="flex items-center gap-2 text-sm font-semibold"><Shield size={16} /> Browser-local data</h2><p className="mt-1 text-sm text-muted">Remove saved summaries and reset this workspace and its settings.</p></div><Button className="text-red-700 data-[theme=dark]:text-red-300" onClick={() => confirm.current?.showModal()}><Trash2 size={16} /> Clear browser data</Button></div>
    </section>
    <Confirm refDialog={confirm} title="Clear browser-local data?" description="This permanently removes your saved summaries and resets all workspace settings." onConfirm={clearData} />
  </>
}
