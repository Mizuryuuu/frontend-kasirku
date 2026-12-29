import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Badge, StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable, type Kolom } from '@/components/DataTable'
import { Select } from '@/components/Field'
import { Card, Cari, Page, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { useKategori } from '@/features/categories/hooks'
import { angka, rupiah } from '@/lib/format'
import { useDebounce } from '@/lib/useDebounce'
import {
  HargaDialog,
  KonversiDialog,
  TambahProdukDialog,
  UbahProdukDialog,
} from '../components/ProductDialogs'
import { useProduk, useSetAktifProduk } from '../hooks'
import { useBatasStok } from '../stok'
import type { Produk } from '../types'

type Dialog = { jenis: 'tambah' } | { jenis: 'ubah' | 'harga' | 'konversi' | 'aktif'; produk: Produk }

export function ProductsPage() {
  const admin = useSesi().role === 'ADMIN'
  const batas = useBatasStok()
  const [q, setQ] = useState('')
  const [nonaktif, setNonaktif] = useState(false)
  const [menipis, setMenipis] = useState(false)
  const [kategoriId, setKategoriId] = useState(0)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const produk = useProduk(useDebounce(q.trim()), !nonaktif)
  const kategori = useKategori()
  const setAktif = useSetAktifProduk()
  const tutup = () => setDialog(null)

  const kolom: Kolom<Produk>[] = [
    {
      judul: 'Produk',
      isi: (p) => (
        <>
          <span className="font-semibold">{p.nama}</span>
          <span className="block text-xs text-muted">
            {[p.kodeProduk, p.barcode, p.sku && `SKU ${p.sku}`].filter(Boolean).join(' · ')}
          </span>
        </>
      ),
    },
    { judul: 'Kategori', isi: (p) => p.kategori },
    {
      judul: 'Stok',
      kanan: true,
      isi: (p) => (
        <span className="inline-flex items-center justify-end gap-1.5">
          {p.aktif && p.stok <= batas && (
            <Badge nada={p.stok === 0 ? 'bahaya' : 'tunggu'}>{p.stok === 0 ? 'Habis' : 'Menipis'}</Badge>
          )}
          {angka(p.stok)} {p.satuanDasar}
        </span>
      ),
    },
  ]
  if (admin) kolom.push({ judul: 'Harga beli', kanan: true, isi: (p) => rupiah(p.hargaBeli) })
  kolom.push({
    judul: 'Harga jual',
    kanan: true,
    isi: (p) => (
      <>
        <span className="font-semibold">{rupiah(p.hargaJual)}</span>
        {admin && p.peringatan && (
          <span className="block text-xs font-medium text-warn">Di bawah harga beli</span>
        )}
      </>
    ),
  })
  if (admin) {
    if (nonaktif)
      kolom.push({ judul: 'Status', isi: (p) => <StatusBadge status={p.aktif ? 'AKTIF' : 'NONAKTIF'} /> })
    kolom.push({
      judul: 'Tindakan',
      aksi: true,
      isi: (p) => (
        <>
          <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'ubah', produk: p })}>
            Ubah
          </Button>
          <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'harga', produk: p })}>
            Harga
          </Button>
          <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'konversi', produk: p })}>
            Konversi
          </Button>
          <Button
            ukuran="kecil"
            varian="polos"
            className={p.aktif ? 'text-bad' : 'text-ok'}
            onClick={() => setDialog({ jenis: 'aktif', produk: p })}
          >
            {p.aktif ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
        </>
      ),
    })
  }

  return (
    <Page
      judul="Produk"
      keterangan={admin ? 'Kelola data, harga, dan satuan produk' : 'Cek stok dan harga jual'}
      aksi={
        admin && (
          <Button varian="utama" onClick={() => setDialog({ jenis: 'tambah' })}>
            <Plus className="size-4" aria-hidden /> Tambah produk
          </Button>
        )
      }
    >
      <Card>
        <Toolbar>
          <Cari label="Cari nama, barcode, SKU, atau kode" value={q} onUbah={setQ} />
          <Select
            aria-label="Filter kategori"
            className="sm:!w-48"
            value={kategoriId}
            onChange={(e) => setKategoriId(Number(e.target.value))}
          >
            <option value={0}>Semua kategori</option>
            {kategori.data?.map((k) => (
              <option key={k.id} value={k.id}>
                {k.namaKategori}
              </option>
            ))}
          </Select>
          <Centang nilai={menipis} onUbah={setMenipis} teks="Stok menipis" />
          {admin && <Centang nilai={nonaktif} onUbah={setNonaktif} teks="Tampilkan nonaktif" />}
        </Toolbar>
        <Muat query={produk}>
          {(data) => (
            <DataTable
              data={data.filter(
                (p) =>
                  (!kategoriId || p.kategoriId === kategoriId) &&
                  (!menipis || (p.aktif && p.stok <= batas)),
              )}
              kolom={kolom}
              kunci={(p) => p.id}
              kosong={
                <Kosong judul="Tidak ada produk">
                  {q || kategoriId || menipis
                    ? 'Tidak ada yang cocok dengan pencarian atau filter.'
                    : admin
                      ? 'Tambahkan produk pertama untuk mulai berjualan.'
                      : 'Minta Admin menambahkan produk.'}
                </Kosong>
              }
            />
          )}
        </Muat>
      </Card>

      {dialog?.jenis === 'tambah' && <TambahProdukDialog onTutup={tutup} />}
      {dialog?.jenis === 'ubah' && <UbahProdukDialog produk={dialog.produk} onTutup={tutup} />}
      {dialog?.jenis === 'harga' && <HargaDialog produk={dialog.produk} onTutup={tutup} />}
      {dialog?.jenis === 'konversi' && <KonversiDialog produk={dialog.produk} onTutup={tutup} />}
      {dialog?.jenis === 'aktif' && (
        <ConfirmDialog
          judul={dialog.produk.aktif ? 'Nonaktifkan produk?' : 'Aktifkan produk?'}
          tombol={dialog.produk.aktif ? 'Nonaktifkan' : 'Aktifkan'}
          varian={dialog.produk.aktif ? 'bahaya' : 'sukses'}
          loading={setAktif.isPending}
          onTutup={tutup}
          onKonfirmasi={() =>
            setAktif.mutate({ id: dialog.produk.id, aktif: !dialog.produk.aktif }, { onSettled: tutup })
          }
        >
          <p>
            <b>{dialog.produk.nama}</b>{' '}
            {dialog.produk.aktif
              ? 'tidak akan muncul di layar kasir dan tidak bisa dijual. Data dan riwayatnya tidak dihapus.'
              : 'akan muncul kembali di layar kasir.'}
          </p>
        </ConfirmDialog>
      )}
    </Page>
  )
}

function Centang({
  nilai,
  onUbah,
  teks,
}: {
  nilai: boolean
  onUbah: (v: boolean) => void
  teks: string
}) {
  return (
    <label className="flex h-10 items-center gap-2 px-1 text-xs font-semibold">
      <input
        type="checkbox"
        className="size-4 accent-caramel"
        checked={nilai}
        onChange={(e) => onUbah(e.target.checked)}
      />
      {teks}
    </label>
  )
}
