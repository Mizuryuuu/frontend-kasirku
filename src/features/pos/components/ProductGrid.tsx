import clsx from 'clsx'
import { useState } from 'react'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import type { Produk } from '@/features/products/types'
import { angka, rupiah } from '@/lib/format'
import { ikonKategori } from './ikonKategori'

const LANGKAH = 60

interface Props {
  produk: Produk[]
  batasStok: number
  onPilih: (p: Produk) => void
}

/** Dipasang ulang (key) saat filter berubah supaya jumlah kartu kembali ke awal. */
export function ProductGrid({ produk, batasStok, onPilih }: Props) {
  const [tampil, setTampil] = useState(LANGKAH)
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {produk.slice(0, tampil).map((p) => {
          const Ikon = ikonKategori(p.kategori)
          const habis = p.stok <= 0
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={habis}
                onClick={() => onPilih(p)}
                className={clsx(
                  'flex h-full w-full flex-col rounded-2xl border border-line p-3 text-left transition-colors',
                  habis
                    ? 'cursor-not-allowed bg-sand/70 text-muted'
                    : 'bg-surface hover:border-caramel active:bg-caramel-soft/60',
                )}
              >
                <span className="mb-3 flex w-full items-start justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-caramel-soft text-caramel-dark">
                    <Ikon className="size-4.5" aria-hidden />
                  </span>
                  {habis ? (
                    <Badge nada="bahaya">Habis</Badge>
                  ) : p.stok <= batasStok ? (
                    <Badge nada="tunggu">
                      Sisa {angka(p.stok)} {p.satuanDasar}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted">
                      {angka(p.stok)} {p.satuanDasar}
                    </span>
                  )}
                </span>
                <span className="text-xs text-muted">{p.kategori}</span>
                <span className="mb-1 line-clamp-2 font-semibold">{p.nama}</span>
                <span className="mt-auto text-base font-extrabold tabular-nums">
                  {rupiah(p.hargaJual)}
                  {p.produkTimbang && (
                    <span className="text-xs font-medium text-muted"> / {p.satuanDasar}</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {produk.length > tampil && (
        <div className="py-4 text-center">
          <Button onClick={() => setTampil(tampil + LANGKAH)}>
            Tampilkan lagi ({produk.length - tampil} produk)
          </Button>
        </div>
      )}
    </>
  )
}
