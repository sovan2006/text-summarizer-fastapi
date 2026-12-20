import { Slot } from '@radix-ui/react-slot'
import { FileText, Sparkles } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

export const card = 'rounded-2xl border border-line bg-surface shadow-[0_3px_12px_rgba(15,23,42,.035)]'
export function Button({ asChild, variant = 'outline', className = '', ...props }: ComponentProps<'button'> & { asChild?: boolean; variant?: 'primary' | 'outline' | 'ghost' }) {
  const Comp = asChild ? Slot : 'button'
  const variants = {
    primary: 'border-transparent bg-[#2563eb] text-white shadow-[0_3px_7px_#2563eb30] hover:bg-[#1d4ed8]',
    outline: 'border-line bg-surface text-ink hover:bg-soft',
    ghost: 'border-transparent text-muted hover:bg-soft hover:text-ink',
  }
  return <Comp {...(!asChild ? { type: 'button' as const } : {})} {...props} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${className}`} />
}

export function Brand() {
  return <Link to="/" aria-label="SummarIQ AI home" className="inline-flex min-h-11 shrink-0 items-center gap-2.5">
    <span className="relative grid size-9 place-items-center rounded-[10px] bg-[#2563eb] text-white shadow-[0_3px_7px_#2563eb35]"><FileText size={19} strokeWidth={1.85} /><Sparkles size={12} className="absolute right-1 top-1 bg-[#2563eb]" /></span>
    <span className="font-display text-[20px] font-extrabold tracking-tight text-ink">SummarIQ <span className="text-accent">AI</span></span>
  </Link>
}

export function Empty({ title, description }: { title: string; description: string }) {
  return <div className="mx-auto flex max-w-sm flex-col items-center px-5 py-10 text-center">
    <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-soft text-accent"><Sparkles size={21} /></span>
    <h3 className="font-display font-bold">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
  </div>
}
