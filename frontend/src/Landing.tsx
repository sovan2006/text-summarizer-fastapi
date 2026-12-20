import { Activity, ArrowDown, ArrowRight, ArrowUpRight, Braces, Columns2, Cpu, FileDown, FileText, Github, Menu, MessageSquareText, Play, Sparkles, Workflow, X } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { dialogue, exampleSummary, modelSpecs, pipeline } from './data'
import { REPO } from './services/api'
import { Brand, Button } from './ui'

function DocumentArt() {
  return <svg viewBox="0 0 575 457" className="h-auto w-full overflow-visible" role="img" aria-label="An illustration of layered documents passing through a translucent blue AI processor">
    <defs>
      <linearGradient id="sheet" x1="0" y1="0" x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#fff" /><stop offset="1" stopColor="#dbe9ff" /></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#7eabff" stopOpacity=".82" /><stop offset=".52" stopColor="#4986ff" stopOpacity=".62" /><stop offset="1" stopColor="#b6d2ff" stopOpacity=".91" /></linearGradient>
      <linearGradient id="edge"><stop stopColor="#3775ee" /><stop offset="1" stopColor="#93b8ff" /></linearGradient>
      <radialGradient id="glow"><stop stopColor="#b9d6ff" stopOpacity=".78" /><stop offset="1" stopColor="#eaf3ff" stopOpacity="0" /></radialGradient>
      <filter id="plate-shadow" x="-.35" y="-.4" width="1.7" height="2"><feDropShadow dx="0" dy="15" stdDeviation="13" floodColor="#2a64c4" floodOpacity=".2" /></filter>
      <filter id="blur-floor"><feGaussianBlur stdDeviation="15" /></filter>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.05" fill="#8ab0f4" opacity=".53" /></pattern>
      <radialGradient id="fade"><stop stopColor="white" /><stop offset="1" stopColor="black" /></radialGradient>
      <mask id="fade-grid"><ellipse cx="288" cy="237" rx="283" ry="224" fill="url(#fade)" /></mask>
      <g id="paper">
        <rect width="242" height="159" rx="12" fill="url(#sheet)" stroke="#94b8f4" />
        <path d="M26 34h66M26 55h179M26 73h158M26 91h177M26 109h124M26 127h151" fill="none" stroke="#aec9f4" strokeWidth="5" strokeLinecap="round" />
        <path d="M26 34h58" stroke="#568beb" strokeWidth="7" strokeLinecap="round" />
      </g>
    </defs>
    <ellipse cx="292" cy="235" rx="286" ry="216" fill="url(#glow)" />
    <path d="M0 8h575v445H0z" fill="url(#dots)" mask="url(#fade-grid)" />
    <ellipse cx="293" cy="394" rx="155" ry="34" fill="#719ce8" opacity=".23" filter="url(#blur-floor)" />
    <g fill="none" stroke="#7aa5f2" strokeWidth="1" opacity=".7"><path d="M61 302h47l29 17m319-202h53m-69 217h32l32-19h33M90 142h52l27 15M353 32h41l39 23" strokeDasharray="4 5" /><circle cx="57" cy="302" r="4" /><circle cx="514" cy="117" r="4" /><circle cx="541" cy="315" r="4" /><circle cx="85" cy="142" r="4" /><circle cx="438" cy="56" r="4" /></g>
    <g className="motion-safe:animate-[float-doc_7s_ease-in-out_infinite]">
      <g transform="translate(94 290) matrix(.86 .42 .86 -.42 0 0)" filter="url(#plate-shadow)">
        <rect x="0" y="0" width="273" height="208" rx="14" fill="#a7c5fb" />
        <rect x="3" y="7" width="269" height="204" rx="14" fill="url(#sheet)" stroke="#a6c4fa" />
        <path d="M35 160h117m-117-24h196m-196-23h175m-175-23h126m-126-23h156" stroke="#91b7f3" strokeWidth="6" strokeLinecap="round" />
        <path d="M35 160h81" stroke="#4480ea" strokeWidth="8" strokeLinecap="round" />
      </g>
      <g transform="translate(74 237)">
        <path d="m0 0 226 112 202-100v15L226 127 0 15Z" fill="url(#edge)" stroke="#669afd" />
        <path d="M0 0 202-99 428 12 226 112Z" fill="url(#glass)" stroke="#729ff7" strokeWidth="1.4" />
        <path d="M11 0 202-93 416 12 226 106Z" fill="none" stroke="#f2f8ff" strokeOpacity=".82" />
        <path d="m21 6 195-95m-155 115 195-95m-155 115 195-95m-161 112 195-95M17-8l226 112M65-32 291 80M113-56 339 56M161-80 387 32" stroke="#eef6ff" strokeOpacity=".32" />
      </g>
      <g transform="translate(147 172)">
        <g transform="matrix(.86 .42 .86 -.42 0 4)" opacity=".8"><use href="#paper" /></g>
        <g transform="translate(0 -15) matrix(.86 .42 .86 -.42 0 4)"><use href="#paper" /></g>
        <g transform="translate(0 -32) matrix(.86 .42 .86 -.42 0 4)"><use href="#paper" /></g>
        <g transform="translate(0 -49) matrix(.86 .42 .86 -.42 0 4)">
          <rect width="242" height="159" rx="12" fill="url(#sheet)" stroke="#94b8f4" />
          <rect x="22" y="108" width="34" height="32" rx="6" fill="#3778ef" />
          <path d="m39 136 3-9 9-3-9-3-3-9-3 9-9 3 9 3Z" fill="white" />
          <path d="M70 126h91" stroke="#4780e3" strokeWidth="7" strokeLinecap="round" />
          <path d="M23 91h190m-190-20h170m-170-20h194m-194-20h127" stroke="#a3c1f3" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(355 213)">
        <rect x="-23" y="-22" width="46" height="44" rx="11" fill="#fff" stroke="#b5cfff" filter="url(#plate-shadow)" />
        <path d="M-3-13c1 8 4 11 12 12C1 0-2 3-3 11-4 3-7 0-15-1c8-1 11-4 12-12ZM11 4v12m-6-6h12" fill="#3778ef" stroke="#3778ef" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </g>
    <g fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="500" fill="#345da0" letterSpacing=".6">
      <text x="30" y="122">01 / INPUT</text><text x="427" y="100">02 / PROCESS</text><text x="435" y="362">03 / SUMMARY</text>
    </g>
    <g stroke="#6495ed" strokeWidth="1.7" strokeLinecap="round"><path d="M115 74v14m-7-7h14m363 162v14m-7-7h14M80 367v10m-5-5h10" /></g>
  </svg>
}

const features = [
  [Sparkles, 'AI-powered summarization', 'Distill long text into a concise summary with a fine-tuned model.'],
  [MessageSquareText, 'Dialogue-aware', 'Built for conversations, meeting notes, and transcripts with multiple speakers.'],
  [Cpu, 'Fine-tuned T5', 'An encoder-decoder Transformer fine-tuned on the SAMSum dialogue dataset.'],
  [Columns2, 'Side-by-side comparison', 'See the original and summary together, with word counts and compression.'],
  [FileDown, 'Copy and export', 'Copy the result or download it as plain text or Markdown.'],
  [Activity, 'Live backend status', 'Check the FastAPI connection and see the device running inference.'],
] as const

export function Architecture() {
  const icons = [FileText, Workflow, Braces, Cpu, Activity, Sparkles]
  return <ol aria-label="Model processing pipeline" className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">{pipeline.map((step, i) => {
    const Icon = icons[i]
    return <li key={step} className={`relative rounded-xl border px-3 py-4 ${i === 3 ? 'border-accent bg-soft' : 'border-line bg-surface'}`}><div className="mb-3 flex items-center justify-between gap-2 text-accent"><Icon size={18} /><span className="font-mono text-xs font-medium">0{i + 1}</span></div><span className="text-sm font-semibold">{step}</span>{i < pipeline.length - 1 && <ArrowRight size={13} aria-hidden="true" className="absolute -right-[15px] top-1/2 hidden -translate-y-1/2 text-accent xl:block" />}</li>
  })}</ol>
}

export default function Landing() {
  const menu = useRef<HTMLDialogElement>(null)
  const nav = [['Home', '#home'], ['Workspace', '/workspace'], ['How it works', '#how-it-works'], ['AI Model', '#ai-model']]
  const links = () => nav.map(([label, href]) => href.startsWith('/') ? <Link key={label} to={href} onClick={() => menu.current?.close()} className="flex min-h-11 items-center text-sm font-medium text-muted hover:text-accent">{label}</Link> : <a key={label} href={href} onClick={() => menu.current?.close()} className={`flex min-h-11 items-center text-sm font-medium hover:text-accent ${label === 'Home' ? 'text-accent' : 'text-muted'}`}>{label}</a>)
  return <div className="bg-surface text-ink">
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-9">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {links()}
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild className="hidden px-3 sm:inline-flex"><a href={REPO} target="_blank" rel="noreferrer"><Github size={17} /> GitHub</a></Button>
          <Button asChild variant="primary" className="hidden px-3 sm:inline-flex sm:px-4"><Link to="/workspace/summarizer">Start Summarizing <ArrowRight size={16} /></Link></Button>
          <Button variant="ghost" className="size-11 px-0 lg:hidden" aria-label="Open navigation menu" onClick={() => menu.current?.showModal()}><Menu size={21} /></Button>
        </div>
      </div>
    </header>
    <dialog ref={menu} aria-label="Site navigation" className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-full w-[min(19rem,90vw)] max-w-none border-l border-line bg-surface p-5 text-ink backdrop:bg-slate-950/45" onClick={event => { if (event.target === event.currentTarget) menu.current?.close() }}>
      <div className="mb-4 flex items-center justify-between gap-2"><Brand /><Button variant="ghost" className="size-11 px-0" aria-label="Close navigation menu" onClick={() => menu.current?.close()}><X size={20} /></Button></div>
      <nav aria-label="Mobile site navigation">{links()}<a href={REPO} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-medium text-muted"><Github size={17} /> GitHub</a></nav>
    </dialog>

    <main id="home" className="scroll-mt-20">
      <section className="relative overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_81%_44%,#eaf3ff_0%,#f5f9ff_39%,#fff_75%)]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#a9c8fb26_1px,transparent_1px),linear-gradient(90deg,#a9c8fb26_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(90deg,transparent_38%,black_100%)]" />
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-3 px-5 pb-5 pt-12 sm:px-9 lg:grid-cols-[1.05fr_1fr] lg:gap-0 lg:pb-10 lg:pt-[62px]">
          <div className="min-w-0 lg:pb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#cfe1fb] bg-[#eff6ff] px-3 py-1.5 text-xs font-bold tracking-wide text-[#1e4aa5]"><Sparkles size={14} /> AI TEXT INTELLIGENCE</span>
            <h1 className="mt-5 max-w-[715px] font-display text-[clamp(2.25rem,5vw,3.95rem)] font-extrabold leading-[1.075] tracking-[-.059em] text-[#0f172a]">Transform lengthy conversations into <span className="block bg-gradient-to-r from-[#1d4ed8] to-[#4f46e5] bg-clip-text pb-1 text-transparent">meaningful insights.</span></h1>
            <p className="mt-5 max-w-[465px] text-[17px] leading-[1.75] text-[#51627b]">Turn complex conversations, meeting notes and text into concise summaries using a fine-tuned Transformer model.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="primary" className="min-h-12 px-5"><Link to="/workspace/summarizer">Start Summarizing <ArrowRight size={17} /></Link></Button>
              <Button asChild className="min-h-12 border-[#dce5f3] bg-white px-5 !text-[#182844] hover:!bg-[#eff6ff]"><a href="#ai-model"><Cpu size={17} className="text-[#2563eb]" /> Explore AI Technology</a></Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#51627b]">
              <span className="inline-flex items-center gap-2"><Cpu size={15} className="text-[#2563eb]" /> Fine-tuned T5</span><span aria-hidden="true" className="size-1 rounded-full bg-[#9fb2cd]" />
              <span className="inline-flex items-center gap-2"><Braces size={15} className="text-[#2563eb]" /> FastAPI backend</span><span aria-hidden="true" className="size-1 rounded-full bg-[#9fb2cd]" />
              <span className="inline-flex items-center gap-2"><Github size={15} className="text-[#2563eb]" /> Open source</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[550px] lg:ml-auto lg:mr-0"><DocumentArt /></div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-canvas px-5 pb-20 pt-12 sm:px-9">
        <div className="mx-auto max-w-[1120px]">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[.15em] text-accent"><span className="size-1.5 rounded-full bg-[#2563eb]" /> PRODUCT PREVIEW</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-[38px]">See SummarIQ in action</h2>
            <p className="mt-2 text-[15px] text-muted">From a full conversation to the decisions and next steps that matter.</p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_14px_40px_#1e3a8a0b]">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2 sm:px-5">
              <div className="flex min-h-11 items-center gap-3"><span className="flex gap-1.5" aria-hidden="true">{['#b7c4d9', '#cbdaee', '#dce6f5'].map(color => <span key={color} style={{ background: color }} className="size-2 rounded-full" />)}</span><span className="text-sm font-semibold">Summarization workspace</span></div>
              <Button asChild variant="ghost" className="px-2 text-accent"><Link to="/workspace/summarizer?sample=1"><Play size={14} /> Load example dialogue <ArrowRight size={15} /></Link></Button>
            </div>
            <div className="grid md:grid-cols-2">
              <div className="border-b border-line p-5 md:border-b-0 md:border-r sm:p-6">
                <h3 className="mb-4 flex items-center gap-2 font-display text-[15px] font-bold"><FileText size={17} className="text-accent" /> Original Dialogue</h3>
                <ul className="space-y-3 rounded-xl border border-line bg-canvas p-4 text-sm leading-6 text-muted">{dialogue.map(([name, text], i) => <li key={i}><strong className="text-ink">{name}:</strong> {text}</li>)}</ul>
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="mb-4 flex flex-wrap items-center gap-2 font-display text-[15px] font-bold"><Sparkles size={17} className="text-accent" /> AI Summary <span className="ml-auto rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-accent">Prewritten example</span></h3>
                <p className="rounded-xl border border-line bg-soft p-4 text-sm leading-7 text-ink">{exampleSummary}</p>
                <Button asChild variant="ghost" className="mt-2 px-0 text-accent"><Link to="/workspace/summarizer">Open the live workspace <ArrowUpRight size={16} /></Link></Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1192px] px-5 py-16 sm:px-9">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">A workspace built for summarization</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(([Icon, title, description]) => <article key={title} className="rounded-2xl border border-line p-5"><span className="mb-4 grid size-10 place-items-center rounded-xl bg-soft text-accent"><Icon size={19} /></span><h3 className="font-display font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{description}</p></article>)}</div>
      </section>

      <section id="ai-model" className="scroll-mt-20 border-y border-line bg-canvas px-5 py-16 sm:px-9">
        <div className="mx-auto max-w-[1120px]">
          <span className="flex items-center gap-2 text-xs font-bold tracking-[.15em] text-accent"><Workflow size={15} /> UNDER THE HOOD</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">How the AI processes your text</h2>
          <p className="mb-7 mt-3 text-[15px] text-muted">FastAPI sends your text through a fine-tuned T5 model and returns the generated summary.</p>
          <Architecture />
          <dl className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{modelSpecs.slice(0, 7).map(([key, value]) => <div key={key} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-line bg-surface px-4 py-3 text-sm"><dt className="text-muted">{key}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
          <Button asChild><Link to="/workspace/model">Explore the model <ArrowRight size={16} /></Link></Button>
        </div>
      </section>
    </main>
    <footer className="mx-auto flex max-w-[1192px] flex-wrap items-center justify-between gap-5 px-5 py-8 sm:px-9">
      <div><Brand /><p className="mt-2 text-sm text-muted">Developed by Sovan Barik — AI &amp; ML Engineer.</p></div>
      <div className="flex flex-wrap gap-2"><Button asChild variant="ghost"><a href={REPO} target="_blank" rel="noreferrer"><Github size={16} /> Repository</a></Button><Button asChild variant="ghost"><Link to="/workspace/api">Documentation <ArrowUpRight size={16} /></Link></Button><Button asChild variant="ghost" className="size-11 px-0"><a href="#home" aria-label="Back to top"><ArrowDown size={16} className="rotate-180" /></a></Button></div>
    </footer>
  </div>
}
