import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router'
import { compression, readTime } from './data'
import { SessionList } from './Pages'
import { PageTitle } from './Summarizer'
import { Button, card, Empty } from './ui'
import { useWorkspace } from './Workspace'

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
export default function Analytics() {
  const { history } = useWorkspace()
  const original = history.reduce((sum, item) => sum + item.originalWords, 0)
  const shortened = history.reduce((sum, item) => sum + item.summaryWords, 0)
  const average = history.length ? history.reduce((sum, item) => sum + compression(item.originalWords, item.summaryWords), 0) / history.length : 0
  const metrics = [['Saved summaries', history.length], ['Words processed', original.toLocaleString()], ['Average compression', `${average.toFixed(1)}%`], ['Est. reading time saved', readTime(original - shortened)]]
  const counts = new Map<string, number>()
  for (const item of history) { const key = dayKey(new Date(item.date)); counts.set(key, (counts.get(key) ?? 0) + 1) }
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index - 6)
    return { day: date.toLocaleDateString([], { weekday: 'short' }), count: counts.get(dayKey(date)) ?? 0 }
  })
  return <>
    <PageTitle title="Analytics" description="See how much you’ve summarized using records saved in this browser." />
    {!history.length ? <div className={`${card} pb-6 text-center`}><Empty title="No analytics yet" description="Enable local history and run a summary to start tracking activity and compression." /><Button asChild><Link to="/workspace/settings">Manage local history</Link></Button></div> : <>
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">{metrics.map(([name, value]) => <div key={name} className={`${card} p-4`}><dt className="text-sm text-muted">{name}</dt><dd className="mt-2 font-display text-2xl font-extrabold">{value}</dd></div>)}</dl>
      <p className="mt-3 text-sm text-muted">Reading-time estimates assume 200 words per minute.</p>
      <section className={`${card} mt-5 min-w-0 p-5`}><h2 className="font-display text-lg font-bold">Summarization activity</h2><p className="mb-4 mt-1 text-sm text-muted">Saved sessions over the past 7 days.</p>
        <div className="h-64 min-w-0"><ResponsiveContainer width="100%" height="100%"><AreaChart data={days} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="day" tick={{ fill: 'var(--muted)', fontSize: 12 }} interval="preserveStartEnd" /><YAxis allowDecimals={false} width={32} tick={{ fill: 'var(--muted)', fontSize: 12 }} /><Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)', borderRadius: 12 }} itemStyle={{ color: 'var(--ink)' }} /><Area dataKey="count" name="Saved sessions" type="monotone" stroke="#2563eb" strokeWidth={2} fill="#60a5fa" fillOpacity={0.22} isAnimationActive={false} /></AreaChart></ResponsiveContainer></div>
      </section>
      <section className={`${card} mt-5`}><h2 className="border-b border-line p-4 font-display text-lg font-bold">Recent sessions</h2><SessionList items={[...history].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)} /></section>
    </>}
  </>
}
