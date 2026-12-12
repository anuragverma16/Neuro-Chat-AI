import { BrainCircuit, Check, ChevronDown, Sparkles, Workflow } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { MenuLabel, Popover } from './ui/Popover';

export const MODEL_OPTIONS = [
  { id: 'auto', label: 'Auto', icon: Sparkles, description: 'Routes each message to the best engine' },
  { id: 'llm', label: 'LLM', icon: BrainCircuit, description: 'Generative · reasoning, writing & code' },
  { id: 'nlp', label: 'NLP', icon: Workflow, description: 'Intent-based · fast, precise answers' },
];

/** variant: "header" (large, opens down) | "compact" (pill inside the composer, opens up) */
export default function ModelSelector({ variant = 'header' }) {
  const { model, setModel } = useChat();
  const current = MODEL_OPTIONS.find((m) => m.id === model) ?? MODEL_OPTIONS[0];
  const header = variant === 'header';
  const CurrentIcon = current.icon;

  return (
    <Popover
      side={header ? 'bottom' : 'top'}
      align="start"
      menuClassName="w-[284px]"
      renderTrigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Model: ${current.label}`}
          className={
            header
              ? `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[15px] font-medium transition-colors hover:bg-surface-2 ${open ? 'bg-surface-2' : ''}`
              : `flex h-8 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg ${open ? 'bg-surface-2 text-fg' : ''}`
          }
        >
          {header ? (
            <>
              <span className="hidden sm:inline">NeuroChat</span>
              <span className="text-muted sm:ml-0.5">{current.label}</span>
            </>
          ) : (
            <>
              <CurrentIcon size={14} className="text-accent" />
              {current.label}
            </>
          )}
          <ChevronDown size={header ? 16 : 13} className={`text-subtle transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuLabel>Choose a model</MenuLabel>
          {MODEL_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = opt.id === model;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setModel(opt.id);
                  close();
                }}
                className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface-2"
              >
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md ${selected ? 'bg-accent/15 text-accent' : 'bg-surface-2 text-muted'}`}>
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-fg">{opt.label}</span>
                  <span className="block text-xs leading-snug text-subtle">{opt.description}</span>
                </span>
                {selected && <Check size={16} className="mt-1 shrink-0 text-accent" />}
              </button>
            );
          })}
        </>
      )}
    </Popover>
  );
}
