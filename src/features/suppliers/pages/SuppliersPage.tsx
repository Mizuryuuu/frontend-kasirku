import { zodResolver } from '@hookform/resolvers/zod'
import { Package, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Cari, Page, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { petakanErrorForm } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import {
  useCreateSupplier,
  useProdukSupplier,
  useSetAktifSupplier,
  useSupplier,
  useUpdateSupplier,
} from '../hooks'
import { TERMIN, type Supplier, type Termin } from '../types'

type Dialog = { jenis: 'tambah' } | { jenis: 'ubah' | 'produk' | 'aktif'; s: Supplier }

export function SuppliersPage() {
  const supplier = useSupplier(false)
  const setAktif = useSetAktifSupplier()
  const [q, setQ] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const tutup = () => setDialog(null)
  return (
    <Page
      judul="Supplier"
      keterangan="Termin menentukan apakah pembelian langsung lunas atau menjadi utang"
      aksi={
        <Button varian="utama" onClick={() => setDialog({ jenis: 'tambah' })}>
          <Plus className="size-4" aria-hidden /> Tambah supplier
        </Button>
      }
    >
      <Card>
        <Toolbar>
          <Cari label="Cari nama supplier" value={q} onUbah={setQ} />
        </Toolbar>
        <Muat query={supplier}>
          {(data) => (
            <DataTable
              data={data.filter((s) => s.nama.toLowerCase().includes(q.trim().toLowerCase()))}
              kunci={(s) => s.id}
              kosong={<Kosong judul="Tidak ada supplier">Tambahkan supplier untuk mencatat pembelian.</Kosong>}
              kolom={[
                {
                  judul: 'Nama',
                  isi: (s) => (
                    <>
                      <span className="font-semibold">{s.nama}</span>
                      {s.alamat && <span className="block text-xs text-muted">{s.alamat}</span>}
                    </>
                  ),
                },
                { judul: 'Kontak', isi: (s) => s.kontak || '-' },
                { judul: 'Termin', isi: (s) => TERMIN[s.terminPembayaran] },
                { judul: 'Status', isi: (s) => <StatusBadge status={s.aktif ? 'AKTIF' : 'NONAKTIF'} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (s) => (
                    <>
                      <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'produk', s })}>
                        <Package className="size-3.5" aria-hidden /> Produk
                      </Button>
                      <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'ubah', s })}>
                        <Pencil className="size-3.5" aria-hidden /> Ubah
                      </Button>
                      <Button
                        ukuran="kecil"
                        varian="polos"
                        className={s.aktif ? 'text-bad' : 'text-ok'}
                        onClick={() => setDialog({ jenis: 'aktif', s })}
                      >
                        {s.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    </>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
      {dialog?.jenis === 'tambah' && <SupplierDialog onTutup={tutup} />}
      {dialog?.jenis === 'ubah' && <SupplierDialog supplier={dialog.s} onTutup={tutup} />}
      {dialog?.jenis === 'produk' && <ProdukDialog supplier={dialog.s} onTutup={tutup} />}
      {dialog?.jenis === 'aktif' && (
        <ConfirmDialog
          judul={dialog.s.aktif ? 'Nonaktifkan supplier?' : 'Aktifkan supplier?'}
          tombol={dialog.s.aktif ? 'Nonaktifkan' : 'Aktifkan'}
          varian={dialog.s.aktif ? 'bahaya' : 'sukses'}
          loading={setAktif.isPending}
          onTutup={tutup}
          onKonfirmasi={() =>
            setAktif.mutate({ id: dialog.s.id, aktif: !dialog.s.aktif }, { onSettled: tutup })
          }
        >
          <b>{dialog.s.nama}</b>{' '}
          {dialog.s.aktif
            ? 'tidak bisa dipilih untuk pembelian baru. Riwayat dan utangnya tetap ada.'
            : 'akan bisa dipilih kembali untuk pembelian baru.'}
        </ConfirmDialog>
      )}
    </Page>
  )
}

const skema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi').max(255),
  kontak: z.string().trim().max(255),
  alamat: z.string().trim().max(255),
  terminPembayaran: z.enum(Object.keys(TERMIN) as [Termin, ...Termin[]]),
})

function SupplierDialog({ supplier, onTutup }: { supplier?: Supplier; onTutup: () => void }) {
  const tambah = useCreateSupplier()
  const ubah = useUpdateSupplier()
  const proses = tambah.isPending || ubah.isPending
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: {
      nama: supplier?.nama ?? '',
      kontak: supplier?.kontak ?? '',
      alamat: supplier?.alamat ?? '',
      terminPembayaran: supplier?.terminPembayaran ?? 'TUNAI',
    },
  })
  const e = formState.errors
  return (
    <Modal
      judul={supplier ? 'Ubah supplier' : 'Tambah supplier'}
      onTutup={onTutup}
      terkunci={proses}
      kaki={
        <>
          <Button onClick={onTutup} disabled={proses}>
            Batal
          </Button>
          <Button type="submit" form="form-supplier" varian="utama" loading={proses}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="form-supplier"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((v) => {
          const opsi = {
            onSuccess: onTutup,
            onError: (err: Error) => petakanErrorForm(err, setError, { nama: /nama supplier/i }),
          }
          if (supplier) ubah.mutate({ id: supplier.id, ...v }, opsi)
          else tambah.mutate(v, opsi)
        })}
      >
        <Field label="Nama" wajib error={e.nama?.message} className="sm:col-span-2">
          <Input {...register('nama')} />
        </Field>
        <Field label="Kontak" error={e.kontak?.message}>
          <Input {...register('kontak')} />
        </Field>
        <Field
          label="Termin pembayaran"
          wajib
          error={e.terminPembayaran?.message}
          bantuan={supplier && 'Perubahan hanya berlaku untuk pembelian berikutnya'}
        >
          <Select {...register('terminPembayaran')}>
            {Object.entries(TERMIN).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Alamat" error={e.alamat?.message} className="sm:col-span-2">
          <Textarea {...register('alamat')} />
        </Field>
      </form>
    </Modal>
  )
}

function ProdukDialog({ supplier, onTutup }: { supplier: Supplier; onTutup: () => void }) {
  const produk = useProdukSupplier(supplier.id)
  return (
    <Modal judul={`Produk dari ${supplier.nama}`} lebar="lg" onTutup={onTutup}>
      <Muat query={produk}>
        {(data) => (
          <DataTable
            data={data}
            perHalaman={10}
            kunci={(p) => p.produkId}
            kosong={<Kosong judul="Belum ada produk">Terisi otomatis dari pembelian yang dicatat.</Kosong>}
            kolom={[
              { judul: 'Produk', isi: (p) => <span className="font-semibold">{p.produk}</span> },
              { judul: 'Kode supplier', isi: (p) => p.kodeProdukSupplier || '-' },
              {
                judul: 'Harga beli terakhir (satuan dasar)',
                kanan: true,
                isi: (p) => rupiah(p.hargaBeliTerakhir),
              },
            ]}
          />
        )}
      </Muat>
    </Modal>
  )
}
