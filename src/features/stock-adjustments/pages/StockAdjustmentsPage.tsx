import { Plus } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Page, Peringatan, Pil, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { PilihProduk } from '@/features/products/components/PilihProduk'
import type { Produk } from '@/features/products/types'
import { SelisihStok } from '@/features/stock-opname/components/SelisihStok'
import { pesanError, statusOf } from '@/lib/errors'
import { angka, tanggalJam } from '@/lib/format'
import { useAjukanPenyesuaian, useKategoriPenyesuaian, usePenyesuaian } from '../hooks'
import { KATEGORI_PENYESUAIAN, type StatusPenyesuaian } from '../types'

const FILTER: { nilai: StatusPenyesuaian | ''; teks: string }[] = [
  { nilai: '', teks: 'Semua' },
  { nilai: 'MENUNGGU_PERSETUJUAN', teks: 'Menunggu' },
  { nilai: 'DISETUJUI', teks: 'Disetujui' },
  { nilai: 'DITOLAK', teks: 'Ditolak' },
]

export function StockAdjustmentsPage() {
  const admin = useSesi().role === 'ADMIN'
  const [status, setStatus] = useState<StatusPenyesuaian | ''>('')
  const [ajukan, setAjukan] = useState(false)
  const penyesuaian = usePenyesuaian(status || undefined)
  return (
    <Page
      judul="Penyesuaian stok"
      keterangan={
        admin ? 'Barang rusak, kedaluwarsa, atau hilang' : 'Laporkan barang rusak, kedaluwarsa, atau hilang'
      }
      aksi={
        <Button varian="utama" onClick={() => setAjukan(true)}>
          <Plus className="size-4" aria-hidden /> Ajukan penyesuaian
        </Button>
      }
    >
      <Card>
        <Toolbar>
          <Pil label="Status penyesuaian" pilihan={FILTER} nilai={status} onPilih={setStatus} />
        </Toolbar>
        <Muat query={penyesuaian}>
          {(data) => (
            <DataTable
              data={data}
              kunci={(p) => p.id}
              kosong={
                <Kosong judul="Tidak ada penyesuaian">Ajukan bila ada barang yang tidak bisa dijual.</Kosong>
              }
              kolom={[
                {
                  judul: 'Produk',
                  isi: (p) => (
                    <>
                      <span className="font-semibold">{p.produk}</span>
                      <span className="block text-xs text-muted">{tanggalJam(p.tanggal)}</span>
                    </>
                  ),
                },
                { judul: 'Kategori', isi: (p) => KATEGORI_PENYESUAIAN[p.kategori] ?? p.kategori },
                {
                  judul: 'Jumlah',
                  kanan: true,
                  isi: (p) => <SelisihStok nilai={-p.jumlah} satuan={p.satuan} />,
                },
                {
                  judul: 'Keterangan',
                  isi: (p) => (
                    <>
                      {p.keterangan}
                      {p.catatanKeputusan && (
                        <span className="block text-xs text-muted">Catatan Admin: {p.catatanKeputusan}</span>
                      )}
                    </>
                  ),
                },
                { judul: 'Diajukan oleh', isi: (p) => p.diajukanOleh },
                { judul: 'Status', isi: (p) => <StatusBadge status={p.status} /> },
              ]}
            />
          )}
        </Muat>
      </Card>
      {ajukan && <AjukanDialog onTutup={() => setAjukan(false)} />}
    </Page>
  )
}

function AjukanDialog({ onTutup }: { onTutup: () => void }) {
  const kirim = useAjukanPenyesuaian()
  const kategori = useKategoriPenyesuaian()
  const [produk, setProduk] = useState<Produk | null>(null)
  const [teks, setTeks] = useState('')
  const [jenis, setJenis] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [dicoba, setDicoba] = useState(false)

  const jumlah = /^\d{1,12}$/.test(teks.trim()) && Number(teks) > 0 ? Number(teks) : null
  const melebihi = produk != null && jumlah != null && jumlah > produk.stok
  const errorJumlah = melebihi
    ? `Melebihi stok (${angka(produk.stok)} ${produk.satuanDasar})`
    : (dicoba || teks) && jumlah == null
      ? 'Isi angka bulat, minimal 1'
      : undefined

  return (
    <Modal
      judul="Ajukan penyesuaian"
      deskripsi="Stok berkurang setelah Admin menyetujui"
      onTutup={onTutup}
      terkunci={kirim.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={kirim.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-penyesuaian" varian="utama" loading={kirim.isPending} disabled={!produk}>
            Ajukan
          </Button>
        </>
      }
    >
      <form
        id="form-penyesuaian"
        noValidate
        className="min-h-72 space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          setDicoba(true)
          if (!produk || jumlah == null || melebihi || !jenis || !keterangan.trim() || kirim.isPending) return
          kirim.mutate(
            { produkId: produk.id, jumlah, kategori: jenis, keterangan: keterangan.trim() },
            { onSuccess: onTutup },
          )
        }}
      >
        {!produk ? (
          <PilihProduk label="Pindai atau cari produk" onPilih={setProduk} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-sand px-4 py-3">
              <span>
                <span className="font-semibold">{produk.nama}</span>
                <span className="block text-xs text-muted">
                  Stok {angka(produk.stok)} {produk.satuanDasar}
                </span>
              </span>
              <Button ukuran="kecil" onClick={() => setProduk(null)}>
                Ganti
              </Button>
            </div>
            <Field
              label="Kategori"
              wajib
              error={
                dicoba && !jenis ? 'Pilih kategori' : kategori.isError ? pesanError(kategori.error) : undefined
              }
            >
              <Select value={jenis} onChange={(e) => setJenis(e.target.value)}>
                <option value="">Pilih kategori</option>
                {kategori.data?.map((k) => (
                  <option key={k} value={k}>
                    {KATEGORI_PENYESUAIAN[k] ?? k}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={`Jumlah (${produk.satuanDasar})`} wajib error={errorJumlah}>
              <Input inputMode="numeric" autoComplete="off" value={teks} onChange={(e) => setTeks(e.target.value)} />
            </Field>
            <Field
              label="Keterangan"
              wajib
              error={dicoba && !keterangan.trim() ? 'Keterangan wajib diisi' : undefined}
            >
              <Textarea
                maxLength={255}
                placeholder="Contoh: kemasan bocor"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
              />
            </Field>
          </>
        )}
        {kirim.isError && statusOf(kirim.error) === 400 && (
          <Peringatan nada="bad">{pesanError(kirim.error)}</Peringatan>
        )}
      </form>
    </Modal>
  )
}
