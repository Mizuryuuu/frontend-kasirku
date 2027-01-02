import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Select } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Page } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { useSupplier } from '@/features/suppliers/hooks'
import { rupiah, tanggal, tanggalJam } from '@/lib/format'
import { DetailPembelian } from '../components/DetailPembelian'
import { useDetailPembelian, usePembelian } from '../hooks'
import type { FilterPembelian, StatusPembelian, StatusVerifikasi } from '../types'

export function PurchasesPage() {
  const admin = useSesi().role === 'ADMIN'
  const [filter, setFilter] = useState<FilterPembelian>({})
  const [detail, setDetail] = useState<number | null>(null)
  const terbalik = !!filter.dari && !!filter.sampai && filter.dari > filter.sampai
  const pembelian = usePembelian(filter)
  const supplier = useSupplier(!admin)
  const ubah = (p: FilterPembelian) => setFilter({ ...filter, ...p })
  const adaFilter = Object.values(filter).some(Boolean)

  return (
    <Page
      judul="Pembelian"
      keterangan="Barang masuk dari supplier"
      aksi={
        <Link
          to="/pembelian/baru"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-caramel px-4 font-semibold text-white hover:bg-caramel-dark"
        >
          <Plus className="size-4" aria-hidden /> Catat pembelian
        </Link>
      }
    >
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1fr_9rem_9rem_9rem_9rem_auto] lg:items-end">
          <Field label="Supplier">
            <Select
              value={filter.supplierId ?? ''}
              onChange={(e) => ubah({ supplierId: Number(e.target.value) || undefined })}
            >
              <option value="">Semua supplier</option>
              {supplier.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Verifikasi">
            <Select
              value={filter.verifikasi ?? ''}
              onChange={(e) => ubah({ verifikasi: (e.target.value as StatusVerifikasi) || undefined })}
            >
              <option value="">Semua</option>
              <option value="DICATAT">Menunggu verifikasi</option>
              <option value="DIVERIFIKASI">Diverifikasi</option>
              <option value="DITOLAK">Ditolak</option>
            </Select>
          </Field>
          <Field label="Pembayaran">
            <Select
              value={filter.status ?? ''}
              onChange={(e) => ubah({ status: (e.target.value as StatusPembelian) || undefined })}
            >
              <option value="">Semua</option>
              <option value="LUNAS">Lunas</option>
              <option value="BELUM_LUNAS">Belum lunas</option>
            </Select>
          </Field>
          <Field label="Dari tanggal">
            <Input
              type="date"
              value={filter.dari ?? ''}
              onChange={(e) => ubah({ dari: e.target.value || undefined })}
            />
          </Field>
          <Field label="Sampai tanggal">
            <Input
              type="date"
              value={filter.sampai ?? ''}
              onChange={(e) => ubah({ sampai: e.target.value || undefined })}
            />
          </Field>
          <Button disabled={!adaFilter} onClick={() => setFilter({})}>
            Hapus filter
          </Button>
          {terbalik && (
            <p className="text-xs font-medium text-bad sm:col-span-full">
              Tanggal awal lebih besar dari tanggal akhir.
            </p>
          )}
        </div>
        <Muat query={pembelian}>
          {(data) => (
            <DataTable
              data={data}
              kunci={(p) => p.id}
              kosong={
                <Kosong judul="Tidak ada pembelian">
                  {adaFilter ? 'Tidak ada yang cocok dengan filter.' : 'Catat pembelian pertama dari supplier.'}
                </Kosong>
              }
              kolom={[
                { judul: 'Faktur', isi: (p) => <span className="font-semibold">{p.nomorFaktur}</span> },
                { judul: 'Supplier', isi: (p) => p.supplier },
                { judul: 'Tanggal', isi: (p) => tanggalJam(p.tanggal) },
                { judul: 'Jatuh tempo', isi: (p) => tanggal(p.jatuhTempo) },
                { judul: 'Total', kanan: true, isi: (p) => <b>{rupiah(p.total)}</b> },
                { judul: 'Verifikasi', isi: (p) => <StatusBadge status={p.statusVerifikasi} /> },
                { judul: 'Pembayaran', isi: (p) => <StatusBadge status={p.statusPembayaran} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (p) => (
                    <Button ukuran="kecil" onClick={() => setDetail(p.id)}>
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
  const detail = useDetailPembelian(id)
  return (
    <Modal judul="Detail pembelian" lebar="lg" onTutup={onTutup}>
      <Muat query={detail}>{(p) => <DetailPembelian p={p} />}</Muat>
    </Modal>
  )
}
