import { Plus } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable, type Kolom } from '@/components/DataTable'
import { Select } from '@/components/Field'
import { Card, Cari, Page, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { useKategori } from '@/features/categories/hooks'
import { rupiah } from '@/lib/format'
import { useDebounce } from '@/lib/useDebounce'
import {
  HargaDialog,
  KonversiDialog,
  TambahProdukDialog,
  UbahProdukDialog,
} from '../components/ProductDialogs'
import { DetailProdukDialog, Stok } from '../components/DetailProduk'
import { useProduk, useSetAktifProduk } from '../hooks'
import { useBatasStok } from '../stok'
import type { Produk } from '../types'

type Dialog =
  | { jenis: 'tambah' }
  | { jenis: 'detail' | 'ubah' | 'harga' | 'konversi' | 'aktif'; produk: Produk }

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
  // Data terbaru dari daftar, supaya detail ikut berubah setelah disimpan.
  const dipilih =
    dialog && dialog.jenis !== 'tambah'
      ? (produk.data?.find((p) => p.id === dialog.produk.id) ?? dialog.produk)
      : null
  const keDetail = () => dipilih && setDialog({ jenis: 'detail', produk: dipilih })

  const kolom: Kolom<Produk>[] = [
    {
      judul: 'Produk',
      isi: (p) => (
        <>
          <span className="font-semibold">{p.nama}</span>
          <span className="block text-xs text-muted">{p.kategori}</span>
        </>
      ),
    },
    { judul: 'Stok', kanan: true, isi: (p) => <Stok produk={p} batas={batas} /> },
    {
      judul: 'Harga jual',
      kanan: true,
      isi: (p) => <span className="font-semibold">{rupiah(p.hargaJual)}</span>,
    },
  ]
  if (nonaktif)
    kolom.push({ judul: 'Status', isi: (p) => <StatusBadge status={p.aktif ? 'AKTIF' : 'NONAKTIF'} /> })
  kolom.push({
    judul: 'Tindakan',
    aksi: true,
    isi: (p) => (
      <Button
        ukuran="kecil"
        aria-label={`Detail ${p.nama}`}
        onClick={() => setDialog({ jenis: 'detail', produk: p })}
      >
        Detail
      </Button>
    ),
  })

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
      {dipilih && dialog?.jenis === 'detail' && (
        <DetailProdukDialog
          produk={dipilih}
          batas={batas}
          onTutup={tutup}
          onAksi={admin ? (jenis) => setDialog({ jenis, produk: dipilih }) : undefined}
        />
      )}
      {dipilih && dialog?.jenis === 'ubah' && <UbahProdukDialog produk={dipilih} onTutup={keDetail} />}
      {dipilih && dialog?.jenis === 'harga' && <HargaDialog produk={dipilih} onTutup={keDetail} />}
      {dipilih && dialog?.jenis === 'konversi' && <KonversiDialog produk={dipilih} onTutup={keDetail} />}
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
