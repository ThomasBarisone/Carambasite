import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react'
import { Emblema } from './Emblema'

// ------------------------------------------------------------ spinner / stati
export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return <Loader2 className={`animate-spin text-oro-400 ${className}`} aria-label="Caricamento" />
}

export function Loading({ label = 'Caricamento…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-notte-200">
      <Spinner /> {label}
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-arma-500/40 bg-arma-600/10 p-4 text-sm text-arma-200">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-arma-400" />
      <div className="flex-1">{message}</div>
      {onRetry && (
        <button className="btn-ghost btn-sm" onClick={onRetry}>
          Riprova
        </button>
      )}
    </div>
  )
}

export function Empty({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center">
      {icon && <div className="mb-1 text-notte-300">{icon}</div>}
      <p className="font-display text-lg uppercase tracking-wide text-white">{title}</p>
      {children && <div className="max-w-md text-sm text-notte-200">{children}</div>}
    </div>
  )
}

// ------------------------------------------------------------ campi form
export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-notte-300">{hint}</span>}
    </label>
  )
}

// ------------------------------------------------------------ modale
export function Modal({
  open, onClose, title, children, wide, footer,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4 sm:backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`card flex max-h-[92vh] w-full flex-col rounded-b-none bg-notte-900 sm:rounded-2xl ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <h2 className="text-lg uppercase">{title}</h2>
          <button className="rounded-lg p-1.5 text-notte-200 hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Chiudi">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}

// ------------------------------------------------------------ toast + conferma
type ToastKind = 'ok' | 'err' | 'info'
interface ToastItem {
  id: number
  kind: ToastKind
  text: string
}
interface UiCtx {
  toast: (text: string, kind?: ToastKind) => void
  confirm: (opts: { title: string; message: ReactNode; confirmLabel?: string; danger?: boolean }) => Promise<boolean>
}
const UiContext = createContext<UiCtx | null>(null)

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [dialog, setDialog] = useState<null | { title: string; message: ReactNode; confirmLabel?: string; danger?: boolean }>(null)
  const resolver = useRef<(v: boolean) => void>(() => undefined)
  const counter = useRef(0)

  const toast = useCallback((text: string, kind: ToastKind = 'ok') => {
    const id = ++counter.current
    setToasts((t) => [...t, { id, kind, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 6000 : 3500)
  }, [])

  const confirm = useCallback<UiCtx['confirm']>((opts) => {
    setDialog(opts)
    return new Promise<boolean>((res) => {
      resolver.current = res
    })
  }, [])

  const close = (v: boolean) => {
    resolver.current(v)
    setDialog(null)
  }

  return (
    <UiContext.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex max-w-md animate-fade-up items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur ${
              t.kind === 'ok'
                ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
                : t.kind === 'err'
                  ? 'border-arma-500/50 bg-arma-700/90 text-white'
                  : 'border-white/15 bg-notte-800/95 text-slate-100'
            }`}
          >
            {t.kind === 'ok' ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : t.kind === 'err' ? <AlertTriangle className="h-5 w-5 shrink-0" /> : <Info className="h-5 w-5 shrink-0" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
      <Modal
        open={!!dialog}
        onClose={() => close(false)}
        title={dialog?.title ?? ''}
        footer={
          <>
            <button className="btn-ghost" onClick={() => close(false)}>
              Annulla
            </button>
            <button className={dialog?.danger ? 'btn-primary' : 'btn-gold'} onClick={() => close(true)} autoFocus>
              {dialog?.confirmLabel ?? 'Conferma'}
            </button>
          </>
        }
      >
        <div className="text-sm text-slate-300">{dialog?.message}</div>
      </Modal>
    </UiContext.Provider>
  )
}

export function useUi() {
  const c = useContext(UiContext)
  if (!c) throw new Error('useUi fuori da UiProvider')
  return c
}

// ------------------------------------------------------------ tabs
export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: ReactNode }[] }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-white/10 pb-px" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={value === it.id}
          onClick={() => onChange(it.id)}
          className={`tab-on flex shrink-0 items-center gap-2 px-4 py-2 font-display text-[13px] uppercase tracking-[0.1em] transition ${
            value === it.id ? 'bg-gradient-to-b from-arma-500 to-arma-700 text-white' : 'text-notte-100 hover:bg-white/5 hover:text-white'
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

// ------------------------------------------------------------ titoli area riservata
export function AreaTitle({ title, subtitle, icon, actions }: { title: string; subtitle?: ReactNode; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-center gap-4">
        {icon && (
          <Emblema size={44} tono="notte" stitched>
            {icon}
          </Emblema>
        )}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="doppia-banda-v h-3.5" />
            <span className="font-serif text-[10px] tracking-[0.3em] text-oro-300 uppercase">Area riservata</span>
          </div>
          <h1 className="text-2xl uppercase tracking-wide sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-notte-200">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ label, value, icon, accent = 'oro', hint }: { label: string; value: ReactNode; icon: ReactNode; accent?: 'oro' | 'arma' | 'verde' | 'notte'; hint?: ReactNode }) {
  const tono = ({ oro: 'oro', arma: 'arma', verde: 'verde', notte: 'notte' } as const)[accent]
  return (
    <div className="card flex items-center gap-4 p-4 sm:p-5">
      <Emblema size={46} tono={tono}>
        <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      </Emblema>
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase tracking-wider text-notte-200">{label}</div>
        <div className="font-display text-2xl text-white sm:text-3xl">{value}</div>
        {hint && <div className="text-xs text-notte-300">{hint}</div>}
      </div>
    </div>
  )
}
