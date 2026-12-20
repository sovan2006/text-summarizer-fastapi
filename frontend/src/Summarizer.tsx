import { AlertCircle, ArrowRight, Clipboard, Columns2, Copy, Download, FileText, LoaderCircle, RotateCcw, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { useForm } from 'react-hook-form'
import { compression, download, durationLabel, exampleText, readTime, words, type RecordItem } from './data'
import { Button, card, Empty } from './ui'
import { useWorkspace } from './Workspace'

export function PageTitle({ title, description }: { title: string; description: string }) {
  return <div className="mb-6"><h1 className="font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[36px]">{title}</h1><p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">{description}</p></div>
}

export function Metrics({ item }: { item: RecordItem }) {
  const reduced = useReducedMotion()
  const max = Math.max(item.originalWords, item.summaryWords, 1)
  const values = [
    ['Original words', item.originalWords], ['Summary words', item.summaryWords],
    ['Words reduced', item.originalWords - item.summaryWords], ['Compression', `${compression(item.originalWords, item.summaryWords).toFixed(1)}%`],
    ['Response time', durationLabel(item.duration)],
  ]
  return <div className="space-y-4">
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">{values.map(([label, value]) => <div key={label} className={`${card} px-4 py-3`}><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-display text-xl font-extrabold">{value}</dd></div>)}</dl>
    <section className={`${card} p-5`} aria-label="Word count comparison chart"><h2 className="font-display font-bold">Text length comparison</h2>
      <p className="mt-1 text-sm text-muted">Estimated reading time at 200 words/min: {readTime(item.originalWords)} original · {readTime(item.summaryWords)} summary.</p>
      <div className="mt-4 space-y-3">{([['Original', item.originalWords, 'bg-[#2563eb]'], ['Summary', item.summaryWords, 'bg-[#6366f1]']] as const).map(([label, value, color]) => <div key={label} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 text-sm"><span>{label}</span><div className="h-3 overflow-hidden rounded-full bg-soft"><motion.div initial={{ width: 0 }} animate={{ width: `${value / max * 100}%` }} transition={{ duration: reduced ? 0 : 0.3 }} className={`h-full rounded-full ${color}`} /></div><span className="min-w-10 text-right tabular-nums">{value}</span></div>)}</div>
    </section>
  </div>
}

export default function Summarizer() {
  const { text, setText, result, run, cancel, error, running, settings, notify } = useWorkspace()
  const { register, handleSubmit, setValue, setFocus, clearErrors, formState } = useForm<{ original: string }>({ defaultValues: { original: text } })
  const [dragging, setDragging] = useState(false)
  const [compare, setCompare] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const edit = useRef(0)
  const changes = register('original', { validate: value => !!value.trim() || 'Enter some text before summarizing.' })
  useEffect(() => { setValue('original', text); if (text.trim()) clearErrors('original') }, [text, setValue, clearErrors])

  function replace(value: string) {
    edit.current++
    setValue('original', value, { shouldDirty: true })
    setText(value)
    clearErrors('original')
    setFocus('original')
  }
  async function importFile(input?: File) {
    if (!input) return
    if (!input.name.toLowerCase().endsWith('.txt') || (input.type && input.type !== 'text/plain')) { notify('Choose a plain-text .txt file.'); return }
    const revision = ++edit.current
    try { const value = await input.text(); if (revision === edit.current) replace(value) } catch { notify('Could not read this file.') }
  }
  function drop(event: DragEvent) {
    event.preventDefault(); setDragging(false); void importFile(event.dataTransfer.files[0])
  }
  async function paste() {
    const revision = ++edit.current
    try { const value = await navigator.clipboard.readText(); if (revision === edit.current) replace(value) } catch { notify('Clipboard access is unavailable. Paste using your keyboard.'); setFocus('original') }
  }
  async function copy() {
    if (!result) return
    try { await navigator.clipboard.writeText(result.summary); notify('Summary copied.') } catch { notify('Clipboard access is unavailable. Select the summary to copy it manually.') }
  }
  const count = words(text)
  const changed = !!result && result.original !== text.trim()
  const issue = formState.errors.original?.message || error
  return <>
    <PageTitle title="AI Summarizer" description="Turn conversations and long text into a concise summary with a fine-tuned T5 model." />
    <div className="grid gap-5 xl:grid-cols-2">
      <form onSubmit={handleSubmit(({ original }) => { setCompare(false); run(original) })} className={`${card} flex min-w-0 flex-col`} onDragOver={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); setDragging(true) } }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={drop}>
        <div className="flex items-center gap-3 border-b border-line p-4 sm:px-5"><span className="grid size-9 place-items-center rounded-lg bg-soft text-accent"><FileText size={18} /></span><h2 className="font-display text-lg font-extrabold"><label htmlFor="original">Original Text</label></h2></div>
        <div className="flex flex-wrap items-center gap-1 px-3 py-2">
          <Button variant="ghost" className="px-2" onClick={paste}><Clipboard size={16} /> Paste</Button>
          <Button variant="ghost" className="px-2" onClick={() => file.current?.click()}><Upload size={16} /> Import .txt</Button>
          <Button variant="ghost" className="px-2" onClick={() => replace(exampleText)}><Sparkles size={16} /> Load sample</Button>
          <Button variant="ghost" className="px-2" disabled={!text} onClick={() => replace('')}><Trash2 size={16} /> Clear</Button>
          <input type="file" accept=".txt,text/plain" ref={file} className="hidden" onChange={event => { void importFile(event.target.files?.[0]); event.target.value = '' }} />
        </div>
        <div className="flex flex-1 flex-col gap-3 px-4 pb-4 sm:px-5">
          <textarea id="original" placeholder="Paste your conversation, meeting transcript or text here to generate an AI summary." {...changes} onChange={event => { edit.current++; void changes.onChange(event); setText(event.target.value) }} aria-describedby="input-details" aria-invalid={!!formState.errors.original} style={{ fontSize: settings.font }} className={`min-h-65 w-full flex-1 resize-y rounded-xl border bg-canvas p-4 leading-7 placeholder:text-muted focus:border-accent ${dragging ? 'border-accent ring-2 ring-accent' : 'border-line'}`} />
          <div id="input-details" className="space-y-1 text-sm text-muted"><p>{count.toLocaleString()} words · {text.length.toLocaleString()} characters</p><p className={text.length >= 1800 ? 'font-semibold text-accent' : ''}>{text.length >= 1800 ? 'Long input may be truncated. ' : ''}The backend truncates input beyond 512 model tokens. Word counts are not token counts.</p></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" type="submit" disabled={running}><Sparkles size={17} /> Summarize <ArrowRight size={16} /></Button>
            {running && <Button onClick={cancel}><X size={17} /> Cancel request</Button>}
          </div>
          {issue && <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><AlertCircle size={17} className="shrink-0" /><span className="min-w-0 flex-1 break-words">{issue}</span>{!running && !!text.trim() && !formState.errors.original && <Button type="submit" className="!bg-white !text-slate-900">Retry</Button>}</div>}
        </div>
      </form>
      <section aria-labelledby="output-title" aria-busy={running} className={`${card} flex min-w-0 flex-col`}>
        <div className="flex items-center gap-3 border-b border-line p-4 sm:px-5"><span className="grid size-9 place-items-center rounded-lg bg-soft text-accent"><Sparkles size={19} /></span><h2 id="output-title" className="font-display text-lg font-extrabold">AI Summary</h2></div>
        <div className="flex flex-wrap items-center gap-1 px-3 py-2">
          <Button variant="ghost" className="px-2" disabled={!result || running} onClick={copy}><Copy size={16} /> Copy</Button>
          <Button variant="ghost" className="px-2" disabled={!result || running} onClick={() => result && download([result], 'txt')}><Download size={16} /> TXT</Button>
          <Button variant="ghost" className="px-2" disabled={!result || running} onClick={() => result && download([result], 'md')}><Download size={16} /> Markdown</Button>
          <Button variant="ghost" className="px-2" disabled={!result || running} title="Regenerate from the last submitted text" onClick={() => { if (result) { setCompare(false); run(result.original) } }}><RotateCcw size={16} /> Regenerate</Button>
        </div>
        <div className="flex flex-1 flex-col gap-3 px-4 pb-4 sm:px-5">
          <div aria-live="polite" className="flex min-h-65 flex-1 flex-col justify-center rounded-xl border border-line bg-canvas p-4">
            {running ? <div role="status" className="mx-auto w-full max-w-60 text-center"><LoaderCircle className="mx-auto mb-3 text-accent motion-safe:animate-spin" size={24} /><p className="font-semibold">Generating summary…</p><div aria-hidden="true" className="mt-4 space-y-2">{['w-full', 'w-5/6', 'w-2/3'].map(width => <div key={width} className={`h-2.5 rounded-full bg-[linear-gradient(90deg,var(--soft),var(--line),var(--soft))] bg-[length:200%_100%] motion-safe:animate-[shimmer_1.7s_linear_infinite] ${width}`} />)}</div></div>
              : result ? <motion.p key={result.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.24 }} style={{ fontSize: settings.font }} className="my-auto whitespace-pre-wrap leading-7 [overflow-wrap:anywhere]">{result.summary}</motion.p>
                : <Empty title="Your AI summary will appear here" description="Add text and select Summarize to generate a result from the connected model." />}
          </div>
          {result && !running && <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm text-muted">{changed ? 'Summary from previous input' : `${result.summaryWords} words · ${durationLabel(result.duration)}`}</span><Button variant="ghost" aria-expanded={compare} aria-controls="compare" onClick={() => setCompare(value => !value)}><Columns2 size={16} /> {compare ? 'Hide comparison' : 'Compare'}</Button></div>}
        </div>
      </section>
    </div>
    {result && !running && <div className="mt-5 space-y-5">
      <section id="compare" hidden={!compare} className={`${card} p-5`}><h2 className="mb-4 font-display text-lg font-bold">Compare the submitted text and summary</h2><div className="grid gap-4 md:grid-cols-2">{[['Original text', result.original], ['AI summary', result.summary]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl bg-canvas p-4"><h3 className="mb-2 font-semibold">{label}</h3><p className="whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">{value}</p></div>)}</div></section>
      <Metrics item={result} />
    </div>}
  </>
}
