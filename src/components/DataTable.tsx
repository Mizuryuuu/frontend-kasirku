import clsx from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { InfoHalaman } from '@/lib/amplop'
import { Button } from './Button'

export interface Kolom<T> {
  judul: string
  isi: (row: T) => ReactNode
  kanan?: boolean
  /** Kolom tindakan: judulnya hanya untuk pembaca layar. */
  aksi?: boolean
}

interface Props<T> {
  data: T[]
  kolom: Kolom<T>[]
  kunci: (row: T) => string | number
  kosong: ReactNode
  perHalaman?: number
  sorot?: (row: T) => boolean
  /** Paginasi dari server: `data` hanya berisi halaman yang sedang dibuka. */
  server?: { info: InfoHalaman; onPindah: (halaman: number) => void }
}

/** Tabel dengan paginasi sisi klien, atau sisi server lewat `server`. Di layar sempit tiap baris menjadi kartu. */
export function DataTable<T>({ data, kolom, kunci, kosong, perHalaman = 15, sorot, server }: Props<T>) {
  const [hal, setHal] = useState(0)
  const ukuran = server?.info.ukuran ?? perHalaman
  const banyak = server?.info.totalData ?? data.length
  const total = server?.info.totalHalaman ?? Math.max(1, Math.ceil(data.length / perHalaman))
  const kini = server?.info.halaman ?? Math.min(hal, total - 1) // filter bisa memperpendek data
  const baris = server ? data : data.slice(kini * perHalaman, (kini + 1) * perHalaman)
  const pindah = server?.onPindah ?? setHal

  if (!data.length) return <>{kosong}</>
  return (
    <>
      <table className="block w-full md:table">
        <thead className="hidden md:table-header-group">
          <tr className="border-b border-line text-left text-xs text-muted">
            {kolom.map((k) => (
              <th
                key={k.judul}
                scope="col"
                className={clsx('px-4 py-3 font-semibold', k.kanan && 'text-right')}
              >
                {k.aksi ? <span className="sr-only">{k.judul}</span> : k.judul}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {baris.map((r) => (
            <tr
              key={kunci(r)}
              className={clsx(
                'block border-b border-line px-4 py-3 last:border-0 md:table-row md:p-0',
                sorot?.(r) ? 'bg-bad-soft/50' : 'md:hover:bg-cream/70',
              )}
            >
              {kolom.map((k) => (
                <td
                  key={k.judul}
                  className={clsx(
                    'flex items-center justify-between gap-4 py-1 md:table-cell md:px-4 md:py-3 md:align-middle',
                    k.kanan && 'tabular-nums md:text-right md:whitespace-nowrap',
                    k.aksi && 'pt-2 md:pt-3',
                  )}
                >
                  {!k.aksi && (
                    <span className="shrink-0 text-xs text-muted md:hidden">{k.judul}</span>
                  )}
                  <div
                    className={clsx(
                      'min-w-0 text-right break-words',
                      !k.kanan && 'md:text-left',
                      k.aksi && 'flex w-full flex-wrap justify-end gap-1.5 md:flex-nowrap',
                    )}
                  >
                    {k.isi(r)}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {total > 1 && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
          <span>
            {kini * ukuran + 1}-{Math.min((kini + 1) * ukuran, banyak)} dari {banyak}
          </span>
          <div className="flex gap-1.5">
            <Button
              ukuran="kecil"
              disabled={kini === 0}
              onClick={() => pindah(kini - 1)}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              ukuran="kecil"
              disabled={kini >= total - 1}
              onClick={() => pindah(kini + 1)}
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
