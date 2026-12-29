import { Badge } from '@/components/Badge'
import { angka, rupiah } from '@/lib/format'
import { KONDISI, type Retur } from '../types'

export function IsiRetur({ retur: r }: { retur: Retur }) {
  return (
    <div className="rounded-xl border border-line">
      <ul className="divide-y divide-line">
        {r.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3 px-4 py-2.5">
            <span className="min-w-0">
              <span className="font-semibold break-words">{i.produk}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                {angka(i.jumlahRetur)} {i.satuan} x {rupiah(i.hargaSaatTransaksi)}
                <Badge nada={i.kondisiBarang === 'RUSAK' ? 'bahaya' : 'ok'}>{KONDISI[i.kondisiBarang]}</Badge>
              </span>
            </span>
            <span className="shrink-0 tabular-nums">{rupiah(i.nilaiRetur)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-line bg-cream/60 px-4 py-2.5 font-extrabold tabular-nums">
        <span>Nilai retur</span>
        <span>{rupiah(r.totalNilai)}</span>
      </p>
    </div>
  )
}
