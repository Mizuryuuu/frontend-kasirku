import clsx from 'clsx'
import { Search, X } from 'lucide-react'
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { gayaInput } from './Field'

export function Page({
  judul,
  keterangan,
  aksi,
  children,
}: {
  judul: string
  keterangan?: string
  aksi?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">{judul}</h1>
          {keterangan && <p className="mt-0.5 text-muted">{keterangan}</p>}
        </div>
        {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
      </header>
      {children}
    </div>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={clsx('rounded-2xl border border-line bg-surface', className)}>
      {children}
    </section>
  )
}

export function CardHeader({
  judul,
  keterangan,
  aksi,
}: {
  judul: string
  keterangan?: string
  aksi?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
      <div>
        <h2 className="font-bold">{judul}</h2>
        {keterangan && <p className="text-xs text-muted">{keterangan}</p>}
      </div>
      {aksi}
    </header>
  )
}

export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">{children}</div>
  )
}

interface CariProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string
  onUbah: (v: string) => void
  label: string
}

export const Cari = forwardRef<HTMLInputElement, CariProps>(function Cari(
  { value, onUbah, label, className, ...rest },
  ref,
) {
  return (
    <div className={clsx('relative w-full sm:max-w-xs', className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        ref={ref}
        type="text"
        role="searchbox"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        className={clsx(gayaInput, 'h-10 pr-9 pl-9')}
        value={value}
        onChange={(e) => onUbah(e.target.value)}
        {...rest}
      />
      {value && (
        <button
          type="button"
          onClick={() => onUbah('')}
          aria-label="Hapus pencarian"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
})

/** Deretan pilihan berbentuk pil, seperti kategori pada layar kasir. */
export function Pil<T extends string | number>({
  label,
  pilihan,
  nilai,
  onPilih,
}: {
  label: string
  pilihan: { nilai: T; teks: string; jumlah?: number }[]
  nilai: T
  onPilih: (v: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {pilihan.map((p) => {
        const aktif = p.nilai === nilai
        return (
          <button
            key={p.nilai}
            type="button"
            aria-pressed={aktif}
            onClick={() => onPilih(p.nilai)}
            className={clsx(
              'h-9 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors',
              aktif ? 'border-ink bg-ink text-white' : 'border-line bg-surface hover:bg-sand',
            )}
          >
            {p.teks}
            {p.jumlah != null && (
              <span className={clsx('ml-1.5', aktif ? 'text-white/75' : 'text-muted')}>{p.jumlah}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function Rincian({ data }: { data: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
      {data.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="mt-0.5 font-semibold break-words">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Peringatan({
  nada = 'warn',
  children,
}: {
  nada?: 'warn' | 'bad' | 'ok'
  children: ReactNode
}) {
  return (
    <div
      role={nada === 'bad' ? 'alert' : undefined}
      className={clsx(
        'rounded-xl px-3.5 py-2.5 text-sm font-medium',
        nada === 'warn' && 'bg-warn-soft text-warn',
        nada === 'bad' && 'bg-bad-soft text-bad',
        nada === 'ok' && 'bg-ok-soft text-ok',
      )}
    >
      {children}
    </div>
  )
}
