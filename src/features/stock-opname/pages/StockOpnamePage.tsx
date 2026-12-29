import { Plus } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Textarea } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Page, Peringatan, Pil, Rincian, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { PilihProduk } from '@/features/products/components/PilihProduk'
import type { Produk } from '@/features/products/types'
import { pesanError, statusOf } from '@/lib/errors'
import { angka, tanggalJam } from '@/lib/format'
import { SelisihStok } from '../components/SelisihStok'
import { useAjukanOpname, useOpname } from '../hooks'
import type { StatusOpname } from '../types'

const FILTER: { nilai: StatusOpname | ''; teks: string }[] = [
  { nilai: '', teks: 'Semua' },
  { nilai: 'MENUNGGU_PERSETUJUAN', teks: 'Menunggu' },
  { nilai: 'DISETUJUI', teks: 'Disetujui' },
  { nilai: 'DITOLAK', teks: 'Ditolak' },
]

export function StockOpnamePage() {
  const admin = useSesi().role === 'ADMIN'
  const [status, setStatus] = useState<StatusOpname | ''>('')
  const [ajukan, setAjukan] = useState(false)
  const opname = useOpname(status || undefined)
  return (
    <Page
      judul="Stock opname"
      keterangan={admin ? 'Semua pengajuan penyesuaian stok' : 'Pengajuan penyesuaian stok Anda'}
      aksi={
        <Button varian="utama" onClick={() => setAjukan(true)}>
          <Plus className="size-4" aria-hidden /> Ajukan opname
        </Button>
      }
    >
      <Card>
        <Toolbar>
          <Pil label="Status opname" pilihan={FILTER} nilai={status} onPilih={setStatus} />
        </Toolbar>
        <Muat query={opname}>
          {(data) => (
            <DataTable
              data={data}
              kunci={(o) => o.id}
              kosong={
                <Kosong judul="Tidak ada opname">Ajukan opname bila stok fisik berbeda dari sistem.</Kosong>
              }
              kolom={[
                {
                  judul: 'Produk',
                  isi: (o) => (
                    <>
                      <span className="font-semibold">{o.produk}</span>
                      <span className="block text-xs text-muted">{tanggalJam(o.tanggal)}</span>
                    </>
                  ),
                },
                { judul: 'Sistem', kanan: true, isi: (o) => angka(o.stokSistem) },
                { judul: 'Fisik', kanan: true, isi: (o) => angka(o.stokFisik) },
                {
                  judul: 'Selisih',
                  kanan: true,
                  isi: (o) => <SelisihStok nilai={o.selisih} satuan={o.satuan} />,
                },
                {
                  judul: 'Alasan',
                  isi: (o) => (
                    <>
                      {o.alasan}
                      {o.catatanKeputusan && (
                        <span className="block text-xs text-muted">Catatan Admin: {o.catatanKeputusan}</span>
                      )}
                    </>
                  ),
                },
                { judul: 'Diajukan oleh', isi: (o) => o.diajukanOleh },
                { judul: 'Status', isi: (o) => <StatusBadge status={o.status} /> },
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
  const kirim = useAjukanOpname()
  const [produk, setProduk] = useState<Produk | null>(null)
  const [fisik, setFisik] = useState('')
  const [alasan, setAlasan] = useState('')
  const [dicoba, setDicoba] = useState(false)

  const jumlah = /^\d{1,12}$/.test(fisik.trim()) ? Number(fisik) : null
  const selisih = produk && jumlah != null ? jumlah - produk.stok : null
  const errorFisik =
    selisih === 0
      ? 'Sama dengan stok sistem, tidak ada yang perlu diajukan'
      : (dicoba || fisik) && jumlah == null
        ? 'Isi angka bulat, minimal 0'
        : undefined

  return (
    <Modal
      judul="Ajukan opname"
      deskripsi="Stok baru berubah setelah Admin menyetujui"
      onTutup={onTutup}
      terkunci={kirim.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={kirim.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-opname" varian="utama" loading={kirim.isPending} disabled={!produk}>
            Ajukan
          </Button>
        </>
      }
    >
      <form
        id="form-opname"
        noValidate
        className="min-h-72 space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          setDicoba(true)
          if (!produk || jumlah == null || !selisih || !alasan.trim() || kirim.isPending) return
          kirim.mutate(
            { produkId: produk.id, stokFisik: jumlah, alasan: alasan.trim() },
            { onSuccess: onTutup },
          )
        }}
      >
        {!produk ? (
          <PilihProduk label="Pindai atau cari produk" onPilih={setProduk} />
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-sand px-4 py-3">
              <span className="font-semibold">{produk.nama}</span>
              <Button ukuran="kecil" onClick={() => setProduk(null)}>
                Ganti
              </Button>
            </div>
            <Rincian
              data={[
                ['Stok sistem', `${angka(produk.stok)} ${produk.satuanDasar}`],
                ['Stok fisik', jumlah == null ? '-' : `${angka(jumlah)} ${produk.satuanDasar}`],
                [
                  'Selisih',
                  selisih == null ? '-' : <SelisihStok key="s" nilai={selisih} satuan={produk.satuanDasar} />,
                ],
              ]}
            />
            <Field label={`Stok fisik (${produk.satuanDasar})`} wajib error={errorFisik}>
              <Input
                autoFocus
                inputMode="numeric"
                autoComplete="off"
                value={fisik}
                onChange={(e) => setFisik(e.target.value)}
              />
            </Field>
            <Field label="Alasan" wajib error={dicoba && !alasan.trim() ? 'Alasan wajib diisi' : undefined}>
              <Textarea
                maxLength={255}
                placeholder="Contoh: barang rusak, salah catat"
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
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
