import type { UseQueryResult } from '@tanstack/react-query'
import { CircleAlert, Inbox, LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { pesanError } from '@/lib/errors'
import { Button } from './Button'

export function Loading({ teks = 'Memuat data...' }: { teks?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-14 text-muted">
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      {teks}
    </div>
  )
}

export function Kosong({
  judul,
  ikon: Ikon = Inbox,
  children,
}: {
  judul: string
  ikon?: LucideIcon
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-14 text-center">
      <span className="mb-2 grid size-12 place-items-center rounded-2xl bg-sand text-caramel">
        <Ikon className="size-6" aria-hidden />
      </span>
      <p className="font-bold">{judul}</p>
      {children && <div className="max-w-sm text-xs leading-relaxed text-muted">{children}</div>}
    </div>
  )
}

export function Gagal({ error, onUlang }: { error: unknown; onUlang?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-bad-soft text-bad">
        <CircleAlert className="size-6" aria-hidden />
      </span>
      <p className="max-w-sm font-medium">{pesanError(error)}</p>
      {onUlang && <Button onClick={onUlang}>Coba lagi</Button>}
    </div>
  )
}

/** Menangani keadaan memuat dan gagal; isi hanya dirender setelah data tersedia. */
export function Muat<T>({
  query,
  children,
}: {
  query: UseQueryResult<T, Error>
  children: (data: T) => ReactNode
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>
  if (query.isError) return <Gagal error={query.error} onUlang={() => void query.refetch()} />
  return <Loading />
}
