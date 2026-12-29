import type { UseQueryResult } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Card, Page, Pil, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { rupiah, tanggalJam } from '@/lib/format'
import { DetailReturDialog } from '../components/DetailReturDialog'
import { useReturSaya, useSemuaRetur } from '../hooks'
import { PENYELESAIAN, type Retur, type StatusRetur } from '../types'

const FILTER: { nilai: StatusRetur | ''; teks: string }[] = [
  { nilai: '', teks: 'Semua' },
  { nilai: 'MENUNGGU_PERSETUJUAN', teks: 'Menunggu' },
  { nilai: 'DISETUJUI', teks: 'Disetujui' },
  { nilai: 'SELESAI', teks: 'Selesai' },
  { nilai: 'DITOLAK', teks: 'Ditolak' },
]

export function ReturnsPage() {
  return useSesi().role === 'ADMIN' ? <ReturAdmin /> : <ReturKasir />
}

function ReturAdmin() {
  const [status, setStatus] = useState<StatusRetur | ''>('')
  const retur = useSemuaRetur(status || undefined)
  return (
    <Page judul="Retur penjualan" keterangan="Semua pengajuan retur dari kasir">
      <Daftar retur={retur} status={status} onStatus={setStatus} />
    </Page>
  )
}

function ReturKasir() {
  const [status, setStatus] = useState<StatusRetur | ''>('')
  const retur = useReturSaya()
  return (
    <Page
      judul="Retur saya"
      keterangan="Pengajuan retur dan penyelesaiannya"
      aksi={
        <Link
          to="/retur/baru"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-caramel px-4 font-semibold text-white hover:bg-caramel-dark"
        >
          <Plus className="size-4" aria-hidden /> Buat retur
        </Link>
      }
    >
      <Daftar retur={retur} status={status} onStatus={setStatus} />
    </Page>
  )
}

function Daftar({
  retur,
  status,
  onStatus,
}: {
  retur: UseQueryResult<Retur[], Error>
  status: StatusRetur | ''
  onStatus: (s: StatusRetur | '') => void
}) {
  const [detail, setDetail] = useState<number | null>(null)
  return (
    <>
      <Card>
        <Toolbar>
          <Pil label="Status retur" pilihan={FILTER} nilai={status} onPilih={onStatus} />
        </Toolbar>
        <Muat query={retur}>
          {(data) => (
            <DataTable
              data={data.filter((r) => !status || r.status === status)}
              kunci={(r) => r.id}
              kosong={<Kosong judul="Tidak ada retur">Belum ada retur dengan status ini.</Kosong>}
              kolom={[
                {
                  judul: 'Nomor',
                  isi: (r) => (
                    <>
                      <span className="font-semibold">{r.nomorRetur}</span>
                      <span className="block text-xs text-muted">dari {r.nomorTransaksi}</span>
                    </>
                  ),
                },
                { judul: 'Tanggal', isi: (r) => tanggalJam(r.tanggal) },
                { judul: 'Kasir', isi: (r) => r.kasir },
                { judul: 'Penyelesaian', isi: (r) => PENYELESAIAN[r.penyelesaian] },
                { judul: 'Nilai', kanan: true, isi: (r) => <b>{rupiah(r.totalNilai)}</b> },
                { judul: 'Status', isi: (r) => <StatusBadge status={r.status} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (r) => (
                    <Button ukuran="kecil" onClick={() => setDetail(r.id)}>
                      Detail
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
      {detail != null && <DetailReturDialog id={detail} onTutup={() => setDetail(null)} />}
    </>
  )
}
