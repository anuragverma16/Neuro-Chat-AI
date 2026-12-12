import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, BrainCircuit, ShieldCheck, Workflow } from 'lucide-react';
import { LogoMark, Wordmark } from './Logo';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-dvh w-full bg-bg text-fg">
      <div className="flex flex-1 flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark size={28} />
            <Wordmark />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
            <ArrowLeft size={14} /> Continue as guest
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[400px]"
          >
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </motion.div>
        </div>
      </div>

      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden border-l border-line bg-sidebar p-12 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-accent/15 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Hybrid LLM + NLP engine
          </span>
          <h2 className="mt-6 max-w-sm text-3xl font-semibold leading-tight tracking-tight">Think faster. Write better. Learn anything.</h2>
          <p className="mt-3 max-w-sm text-sm text-muted">NeuroChat routes every message to the right engine — generative depth when you need it, instant precision when you don’t.</p>
        </div>

        <div className="relative space-y-3">
          <div className="ml-auto max-w-[80%] rounded-3xl rounded-br-lg bg-surface-2 px-4 py-2.5 text-sm">Explain recursion with an analogy.</div>
          <div className="flex gap-3">
            <LogoMark size={26} />
            <div className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
              Think of Russian nesting dolls: each doll opens to reveal a smaller one, until you reach the tiniest — the <span className="font-medium text-fg">base case</span>.
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-subtle">
                <span className="size-1.5 rounded-full bg-accent" /> LLM · Generative response
              </div>
            </div>
          </div>
        </div>

        <div className="relative grid grid-cols-3 gap-4 text-xs text-muted">
          {[
            [BrainCircuit, 'Generative LLM'],
            [Workflow, 'Intent-based NLP'],
            [ShieldCheck, 'Private by design'],
          ].map(([Icon, label]) => (
            <div key={label} className="flex items-center gap-2">
              <Icon size={15} className="text-accent" /> {label}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
