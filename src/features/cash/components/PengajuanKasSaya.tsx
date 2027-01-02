import { StatusBadge } from '@/components/Badge'
import { Card, CardHeader } from '@/components/Page'
import { Muat } from '@/components/State'
import { rupiah, tanggalJam } from '@/lib/format'
import { usePengajuanSaya } from '../hooks'

/** Status kas masuk dan keluar yang diajukan pada shift berjalan. */
export function PengajuanKasSaya() {
  return (
    <Card>
      <CardHeader judul="Pengajuan kas" keterangan="Kas masuk dan keluar pada shift ini" />
      <Muat query={usePengajuanSaya()}>
        {(data) =>
          data.length ? (
            <ul className="divide-y divide-line">
              {data.map((k) => (
                <li key={`${k.jenis}-${k.id}`} className="flex items-start justify-between gap-3 px-4 py-3">
                  <span className="min-w-0 break-words">
                    <span className="font-semibold">{k.keterangan}</span>
                    <span className="block text-xs text-muted">
                      {k.jenis === 'MASUK' ? 'Kas masuk' : 'Kas keluar'}, {tanggalJam(k.waktu)}
                    </span>
                    {k.catatanKeputusan && (
                      <span className="block text-xs text-muted">Catatan Admin: {k.catatanKeputusan}</span>
                    )}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <b className="tabular-nums">{rupiah(k.jumlah)}</b>
                    <StatusBadge status={k.status} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-muted">Belum ada pengajuan.</p>
          )
        }
      </Muat>
    </Card>
  )
}
