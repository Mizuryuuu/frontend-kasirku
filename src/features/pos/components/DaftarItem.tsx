import { angka, rupiah } from '@/lib/format'
import type { Transaksi } from '../types'

export function DaftarItem({ transaksi: t }: { transaksi: Transaksi }) {
  return (
    <div className="rounded-xl border border-line">
      <ul className="divide-y divide-line">
        {t.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3 px-4 py-2.5">
            <span className="min-w-0">
              <span className="font-semibold break-words">{i.produk}</span>
              <span className="block text-xs text-muted">
                {angka(i.jumlah)} {i.satuan} x {rupiah(i.hargaSaatTransaksi)}
                {i.diskon > 0 && `, diskon ${rupiah(i.diskon)}`}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">{rupiah(i.subtotal)}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t border-line bg-cream/60 px-4 py-2.5 tabular-nums">
        {t.diskon > 0 && (
          <p className="flex justify-between text-muted">
            <span>Diskon transaksi</span>
            <span>{rupiah(-t.diskon)}</span>
          </p>
        )}
        <p className="flex justify-between font-extrabold">
          <span>Total</span>
          <span>{rupiah(t.totalNeto)}</span>
        </p>
      </div>
    </div>
  )
}
