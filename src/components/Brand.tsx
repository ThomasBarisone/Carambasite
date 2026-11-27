import type { ReactNode } from 'react'

export function Loghi({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img src="/img/carabinieri-logo-light.png" alt="Carabinieri" style={{ height: size }} className="w-auto object-contain" />
      <span className="h-[70%] w-px self-center bg-white/20" style={{ height: size * 0.7 }} />
      <img src="/img/rsrp-logo.png" alt="Roma Sovrana RP" style={{ height: size }} className="w-auto object-contain" />
    </div>
  )
}

/** Scie tricolori animate (ispirate alle Frecce Tricolori) usate negli sfondi. */
export function ScieTricolori({ className = '' }: { className?: string }) {
  return (
    <svg className={`pointer-events-none [transform:translateZ(0)] ${className}`} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sv" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#0a9a4b" stopOpacity="0" />
          <stop offset="0.6" stopColor="#0a9a4b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0a9a4b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sb" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sr" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ce2b37" stopOpacity="0" />
          <stop offset="0.6" stopColor="#ce2b37" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ce2b37" stopOpacity="0" />
        </linearGradient>
        <filter id="blur-scie">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <g filter="url(#blur-scie)">
        <path className="scia" style={{ ['--rot' as string]: '-4deg', transformOrigin: '600px 700px' }} d="M600 720 C 560 520, 420 300, 230 -40 L 330 -40 C 480 280, 590 500, 620 720 Z" fill="url(#sv)" />
        <path className="scia" style={{ ['--rot' as string]: '0deg', transformOrigin: '600px 700px', animationDelay: '-2s' }} d="M590 720 C 590 500, 600 260, 600 -40 L 660 -40 C 650 260, 625 500, 625 720 Z" fill="url(#sb)" />
        <path className="scia" style={{ ['--rot' as string]: '4deg', transformOrigin: '600px 700px', animationDelay: '-4s' }} d="M610 720 C 650 520, 790 300, 980 -40 L 880 -40 C 730 280, 630 500, 600 720 Z" fill="url(#sr)" />
      </g>
    </svg>
  )
}

export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-notte-900 to-notte-950">
      <ScieTricolori className="absolute inset-0 h-full w-full opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,32,60,0.12),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16 sm:pt-32 lg:px-8">
        {eyebrow && (
          <div className="mb-3 flex animate-fade-up items-center gap-3">
            <span className="doppia-banda-v" />
            <span className="font-serif text-xs tracking-[0.3em] text-oro-300 uppercase">{eyebrow}</span>
          </div>
        )}
        <h1 className="animate-fade-up text-4xl uppercase sm:text-5xl md:text-6xl" style={{ animationDelay: '80ms' }}>
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl animate-fade-up text-base text-notte-100 sm:text-lg" style={{ animationDelay: '160ms' }}>
            {subtitle}
          </p>
        )}
        <div className="doppia-banda mt-6" />
        {children}
      </div>
    </section>
  )
}
