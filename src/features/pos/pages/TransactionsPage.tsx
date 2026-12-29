import { Printer } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable } from '@/components/DataTable'
import { Modal } from '@/components/Modal'
import { Card, Cari, Page, Peringatan, Pil, Rincian, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { StrukCetak } from '@/features/payments/components/Struk'
import { usePembayaran } from '@/features/payments/hooks'
import { JENIS_PEMBAYARAN } from '@/features/payments/types'
import { rupiah, tanggalJam } from '@/lib/format'
import { DaftarItem } from '../components/DaftarItem'
import { useAjukanVoid, useRiwayatTransaksi, useTransaksi } from '../hooks'
import type { StatusTransaksi, Transaksi } from '../types'

const FILTER: { nilai: StatusTransaksi | ''; teks: string }[] = [
  { nilai: '', teks: 'Semua' },
  { nilai: 'SELESAI', teks: 'Selesai' },
  { nilai: 'MENUNGGU_VOID', teks: 'Menunggu void' },
  { nilai: 'VOID', teks: 'Void' },
  { nilai: 'DITAHAN', teks: 'Ditahan' },
  { nilai: 'DRAFT', teks: 'Draft' },
]

export function TransactionsPage() {
  const riwayat = useRiwayatTransaksi()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<StatusTransaksi | ''>('')
  const [detail, setDetail] = useState<number | null>(null)
  return (
    <Page judul="Transaksi" keterangan="Riwayat penjualan Anda dan pengajuan void">
      <Card>
        <Toolbar>
          <Cari label="Cari nomor transaksi" value={q} onUbah={setQ} />
          <Pil label="Status" pilihan={FILTER} nilai={status} onPilih={setStatus} />
        </Toolbar>
        <Muat query={riwayat}>
          {(data) => (
            <DataTable
              data={data.filter(
                (t) =>
                  (!status || t.status === status) &&
                  // Draft kosong hanya sisa keranjang yang belum terpakai.
                  (t.status !== 'DRAFT' || t.items.length > 0) &&
                  t.nomorTransaksi.toLowerCase().includes(q.trim().toLowerCase()),
              )}
              kunci={(t) => t.id}
              kosong={<Kosong judul="Tidak ada transaksi">Transaksi yang Anda buat muncul di sini.</Kosong>}
              kolom={[
                { judul: 'Nomor', isi: (t) => <span className="font-semibold">{t.nomorTransaksi}</span> },
                { judul: 'Tanggal', isi: (t) => tanggalJam(t.tanggal) },
                { judul: 'Item', kanan: true, isi: (t) => t.items.length },
                { judul: 'Total', kanan: true, isi: (t) => <b>{rupiah(t.totalNeto)}</b> },
                { judul: 'Status', isi: (t) => <StatusBadge status={t.status} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (t) => (
                    <Button ukuran="kecil" onClick={() => setDetail(t.id)}>
                      Detail
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
      {detail != null && <DetailDialog id={detail} onTutup={() => setDetail(null)} />}
    </Page>
  )
}

function DetailDialog({ id, onTutup }: { id: number; onTutup: () => void }) {
  const trx = useTransaksi(id)
  const [ajukan, setAjukan] = useState(false)
  const kirim = useAjukanVoid()
  if (ajukan && trx.data)
    return (
      <ConfirmDialog
        judul="Ajukan void?"
        tombol="Ajukan void"
        loading={kirim.isPending}
        catatan={{ label: 'Alasan void', wajib: true, placeholder: 'Contoh: salah input jumlah' }}
        onTutup={() => setAjukan(false)}
        onKonfirmasi={(alasan) => kirim.mutate({ id, alasan }, { onSettled: () => setAjukan(false) })}
      >
        <p>
          Transaksi <b>{trx.data.nomorTransaksi}</b> senilai <b>{rupiah(trx.data.totalNeto)}</b> dibatalkan
          setelah Admin menyetujui. Stok kembali dan pembayarannya dibatalkan.
        </p>
      </ConfirmDialog>
    )
  return (
    <Modal judul="Detail transaksi" lebar="lg" onTutup={onTutup}>
      <Muat query={trx}>{(t) => <IsiDetail t={t} onVoid={() => setAjukan(true)} />}</Muat>
    </Modal>
  )
}

function IsiDetail({ t, onVoid }: { t: Transaksi; onVoid: () => void }) {
  const lunas = t.status !== 'DRAFT' && t.status !== 'DITAHAN'
  const pembayaran = usePembayaran(t.id, lunas)
  const kembalian = pembayaran.data?.reduce((n, p) => n + (p.kembalian ?? 0), 0) ?? 0
  return (
    <div className="space-y-5">
      <Rincian
        data={[
          ['Nomor', t.nomorTransaksi],
          ['Tanggal', tanggalJam(t.tanggal)],
          ['Status', <StatusBadge key="s" status={t.status} />],
        ]}
      />
      {t.alasanVoid && (
        <Peringatan nada={t.status === 'VOID' ? 'bad' : 'warn'}>
          <p>Alasan void: {t.alasanVoid}</p>
          {t.status === 'SELESAI' && <p>Pengajuan void ditolak Admin.</p>}
          {t.catatanVoid && <p>Catatan Admin: {t.catatanVoid}</p>}
        </Peringatan>
      )}
      <DaftarItem transaksi={t} />
      {lunas && (
        <section>
          <h3 className="mb-2 font-bold">Pembayaran</h3>
          <Muat query={pembayaran}>
            {(data) => (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {data.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="min-w-0">
                      <span className="font-semibold">{JENIS_PEMBAYARAN[p.jenis]}</span>
                      <span className="block text-xs break-words text-muted">
                        {p.jenis === 'TUNAI'
                          ? `Diterima ${rupiah(p.uangDiterima)}, kembalian ${rupiah(p.kembalian)}`
                          : `Ref ${p.nomorReferensi}`}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center justify-end gap-2 tabular-nums">
                      {p.status === 'DIBATALKAN' && <StatusBadge status={p.status} />}
                      <b>{rupiah(p.jumlahBayar)}</b>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Muat>
        </section>
      )}
      {t.status === 'SELESAI' && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button disabled={!pembayaran.data} onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden /> Cetak struk
          </Button>
          <Button varian="bahaya" onClick={onVoid}>
            Ajukan void
          </Button>
          {pembayaran.data && (
            <StrukCetak transaksi={t} pembayaran={pembayaran.data} totalKembalian={kembalian} />
          )}
        </div>
      )}
    </div>
  )
}
