import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Modal } from '@/components/Modal'
import { Card, Cari, Page, Rincian, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { jam, rupiah, tanggalJam } from '@/lib/format'
import { Selisih } from '../components/Selisih'
import { useKas, useRiwayatShift, useShift } from '../hooks'
import type { ArahKas } from '../types'

export function ShiftHistoryPage() {
  const riwayat = useRiwayatShift()
  const [q, setQ] = useState('')
  const [detail, setDetail] = useState<number | null>(null)
  return (
    <Page judul="Riwayat shift" keterangan="Kas dan selisih setiap shift kasir">
      <Card>
        <Toolbar>
          <Cari label="Cari nama kasir" value={q} onUbah={setQ} />
        </Toolbar>
        <Muat query={riwayat}>
          {(data) => (
            <DataTable
              data={data.filter((s) => s.kasir.toLowerCase().includes(q.trim().toLowerCase()))}
              kunci={(s) => s.id}
              kosong={<Kosong judul="Belum ada shift">Shift muncul setelah kasir membukanya.</Kosong>}
              kolom={[
                { judul: 'Kasir', isi: (s) => <span className="font-semibold">{s.kasir}</span> },
                { judul: 'Dibuka', isi: (s) => tanggalJam(s.waktuBuka) },
                { judul: 'Ditutup', isi: (s) => tanggalJam(s.waktuTutup) },
                { judul: 'Status', isi: (s) => <StatusBadge status={s.status} /> },
                { judul: 'Kas seharusnya', kanan: true, isi: (s) => rupiah(s.kasSeharusnya) },
                { judul: 'Kas aktual', kanan: true, isi: (s) => rupiah(s.kasAktual) },
                { judul: 'Selisih', kanan: true, isi: (s) => <Selisih nilai={s.selisih} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (s) => (
                    <Button ukuran="kecil" onClick={() => setDetail(s.id)}>
                      Detail
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
      {detail != null && <DetailShift id={detail} onTutup={() => setDetail(null)} />}
    </Page>
  )
}

function DetailShift({ id, onTutup }: { id: number; onTutup: () => void }) {
  const shift = useShift(id)
  return (
    <Modal judul="Detail shift" lebar="lg" onTutup={onTutup}>
      <Muat query={shift}>
        {(s) => (
          <Rincian
            data={[
              ['Kasir', s.kasir],
              ['Dibuka', tanggalJam(s.waktuBuka)],
              ['Ditutup', tanggalJam(s.waktuTutup)],
              ['Modal awal', rupiah(s.modalAwal)],
              ['Penjualan tunai', rupiah(s.totalTunai)],
              ['Kas seharusnya', rupiah(s.kasSeharusnya)],
              ['Kas aktual', rupiah(s.kasAktual)],
              ['Selisih', <Selisih key="s" nilai={s.selisih} />],
            ]}
          />
        )}
      </Muat>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <DaftarKas id={id} arah="cash-in" judul="Kas masuk" />
        <DaftarKas id={id} arah="cash-out" judul="Kas keluar" />
      </div>
    </Modal>
  )
}

function DaftarKas({ id, arah, judul }: { id: number; arah: ArahKas; judul: string }) {
  const kas = useKas(id, arah)
  return (
    <section>
      <h3 className="mb-2 font-bold">{judul}</h3>
      <Muat query={kas}>
        {(data) =>
          data.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {data.map((k) => (
                <li key={k.id} className="flex justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 break-words">
                    {k.keterangan}
                    <span className="block text-xs text-muted">{jam(k.waktu)}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{rupiah(k.jumlah)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-sand px-3 py-2.5 text-muted">Tidak ada catatan.</p>
          )
        }
      </Muat>
    </section>
  )
}
