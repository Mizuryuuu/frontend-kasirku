import { StatusBadge } from '@/components/Badge'
import { Rincian } from '@/components/Page'
import { TERMIN } from '@/features/suppliers/types'
import { angka, rupiah, tanggal, tanggalJam } from '@/lib/format'
import type { Pembelian } from '../types'

export function DetailPembelian({ p }: { p: Pembelian }) {
  return (
    <div className="space-y-5">
      <Rincian
        data={[
          ['Nomor faktur', p.nomorFaktur],
          ['Supplier', p.supplier],
          ['Tanggal', tanggalJam(p.tanggal)],
          ['Status', <StatusBadge key="s" status={p.statusPembayaran} />],
          ['Termin', TERMIN[p.termin]],
          ['Jatuh tempo', tanggal(p.jatuhTempo)],
          ['Sudah dibayar', rupiah(p.totalDibayar)],
          ['Sisa utang', rupiah(p.sisaUtang)],
          ['Dicatat oleh', p.dibuatOleh],
        ]}
      />
      <div className="rounded-xl border border-line">
        <ul className="divide-y divide-line">
          {p.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0">
                <span className="font-semibold break-words">{i.produk}</span>
                <span className="block text-xs text-muted">
                  {angka(i.jumlah)} {i.satuan} x {rupiah(i.hargaBeli)}
                  {i.qtySatuanDasar !== i.jumlah && `, stok +${angka(i.qtySatuanDasar)}`}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{rupiah(i.subtotal)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-line bg-cream/60 px-4 py-2.5 font-extrabold tabular-nums">
          <span>Total</span>
          <span>{rupiah(p.total)}</span>
        </p>
      </div>
    </div>
  )
}
