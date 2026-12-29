import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { Field, Input, Select } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Peringatan } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Muat } from '@/components/State'
import { useKategori } from '@/features/categories/hooks'
import { useSatuan } from '@/features/units/hooks'
import { petakanErrorForm } from '@/lib/errors'
import { angka } from '@/lib/format'
import {
  useCreateKonversi,
  useCreateProduk,
  useKonversi,
  useUbahHarga,
  useUpdateProduk,
} from '../hooks'
import type { Produk } from '../types'

const harga = z
  .number({ error: 'Harga wajib diisi' })
  .nullable()
  .refine((v) => v != null, 'Harga wajib diisi')
const pilih = (pesan: string) => z.string().min(1, pesan)
const PERINGATAN_HARGA = 'Harga jual lebih kecil dari harga beli. Produk tetap bisa disimpan.'

const skemaProduk = z.object({
  kodeProduk: z.string().trim().min(1, 'Kode wajib diisi'),
  nama: z.string().trim().min(1, 'Nama wajib diisi'),
  barcode: z.string().trim(),
  sku: z.string().trim(),
  hargaBeli: harga,
  hargaJual: harga,
  produkTimbang: z.boolean(),
  kategoriId: pilih('Pilih kategori'),
  satuanDasarId: pilih('Pilih satuan'),
  stokAwal: z.string().regex(/^\d{1,12}$/, 'Isi angka bulat, minimal 0'),
})

const POLA = { kodeProduk: /kode produk/i, barcode: /barcode/i }

export function TambahProdukDialog({ onTutup }: { onTutup: () => void }) {
  const kategori = useKategori()
  const satuan = useSatuan()
  const simpan = useCreateProduk()
  const { register, control, handleSubmit, setError, watch, formState } = useForm({
    resolver: zodResolver(skemaProduk),
    defaultValues: {
      kodeProduk: '',
      nama: '',
      barcode: '',
      sku: '',
      hargaBeli: null,
      hargaJual: null,
      produkTimbang: false,
      kategoriId: '',
      satuanDasarId: '',
      stokAwal: '0',
    },
  })
  const e = formState.errors
  const [beli, jual, timbang] = watch(['hargaBeli', 'hargaJual', 'produkTimbang'])
  const kurangData = kategori.data?.length === 0 || satuan.data?.length === 0

  return (
    <Modal
      judul="Tambah produk"
      lebar="lg"
      onTutup={onTutup}
      terkunci={simpan.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-produk" varian="utama" loading={simpan.isPending}>
            Simpan produk
          </Button>
        </>
      }
    >
      {kurangData && (
        <div className="mb-4">
          <Peringatan>
            Produk butuh kategori dan satuan. Buat dulu di{' '}
            <Link to="/kategori" className="underline">
              Kategori
            </Link>{' '}
            dan{' '}
            <Link to="/satuan" className="underline">
              Satuan
            </Link>
            .
          </Peringatan>
        </div>
      )}
      <form
        id="form-produk"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        // Enter dari scanner di kolom barcode tidak boleh langsung menyimpan form.
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' && (ev.target as HTMLElement).tagName === 'INPUT') ev.preventDefault()
        }}
        onSubmit={handleSubmit((v) =>
          simpan.mutate(
            {
              ...v,
              hargaBeli: v.hargaBeli!,
              hargaJual: v.hargaJual!,
              kategoriId: Number(v.kategoriId),
              satuanDasarId: Number(v.satuanDasarId),
              stokAwal: Number(v.stokAwal),
            },
            { onSuccess: onTutup, onError: (err) => petakanErrorForm(err, setError, POLA) },
          ),
        )}
      >
        <Field label="Kode produk" wajib error={e.kodeProduk?.message}>
          <Input {...register('kodeProduk')} />
        </Field>
        <Field label="Nama produk" wajib error={e.nama?.message}>
          <Input {...register('nama')} />
        </Field>
        <Field label="Barcode" error={e.barcode?.message} bantuan="Klik kolom ini lalu pindai barang">
          <Input autoComplete="off" {...register('barcode')} />
        </Field>
        <Field label="SKU" error={e.sku?.message}>
          <Input autoComplete="off" {...register('sku')} />
        </Field>
        <Field label="Kategori" wajib error={e.kategoriId?.message}>
          <Select {...register('kategoriId')}>
            <option value="">Pilih kategori</option>
            {kategori.data?.map((k) => (
              <option key={k.id} value={k.id}>
                {k.namaKategori}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Satuan dasar"
          wajib
          error={e.satuanDasarId?.message}
          bantuan={timbang ? 'Produk timbang memakai gram' : 'Satuan terkecil yang dijual, misalnya pcs'}
        >
          <Select {...register('satuanDasarId')}>
            <option value="">Pilih satuan</option>
            {satuan.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.namaSatuan}
              </option>
            ))}
          </Select>
        </Field>
        <label className="flex items-center gap-2.5 sm:col-span-2">
          <input type="checkbox" className="size-4 accent-caramel" {...register('produkTimbang')} />
          <span>
            <b className="font-semibold">Produk timbang</b>
            <span className="text-muted"> (stok dan harga dihitung per gram)</span>
          </span>
        </label>
        <Controller
          control={control}
          name="hargaBeli"
          render={({ field }) => (
            <Field label="Harga beli per satuan dasar" wajib error={e.hargaBeli?.message}>
              <RupiahInput {...field} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="hargaJual"
          render={({ field }) => (
            <Field label="Harga jual per satuan dasar" wajib error={e.hargaJual?.message}>
              <RupiahInput {...field} />
            </Field>
          )}
        />
        <Field
          label="Stok awal"
          error={e.stokAwal?.message}
          bantuan="Dalam satuan dasar. Setelah ini stok hanya berubah lewat transaksi."
        >
          <Input inputMode="numeric" {...register('stokAwal')} />
        </Field>
        {beli != null && jual != null && jual < beli && (
          <div className="sm:col-span-2">
            <Peringatan>{PERINGATAN_HARGA}</Peringatan>
          </div>
        )}
      </form>
    </Modal>
  )
}

const skemaUbah = skemaProduk.pick({ nama: true, barcode: true, sku: true, kategoriId: true })

export function UbahProdukDialog({ produk, onTutup }: { produk: Produk; onTutup: () => void }) {
  const kategori = useKategori()
  return (
    <Modal
      judul="Ubah produk"
      deskripsi={`Kode ${produk.kodeProduk}. Stok berubah lewat penjualan, pembelian, retur, atau opname.`}
      onTutup={onTutup}
    >
      {/* Menunggu kategori supaya nilai awal pilihan langsung cocok. */}
      <Muat query={kategori}>
        {(daftar) => <FormUbah produk={produk} kategori={daftar} onTutup={onTutup} />}
      </Muat>
    </Modal>
  )
}

function FormUbah({
  produk,
  kategori,
  onTutup,
}: {
  produk: Produk
  kategori: { id: number; namaKategori: string }[]
  onTutup: () => void
}) {
  const simpan = useUpdateProduk()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skemaUbah),
    defaultValues: {
      nama: produk.nama,
      barcode: produk.barcode ?? '',
      sku: produk.sku ?? '',
      kategoriId: String(produk.kategoriId),
    },
  })
  const e = formState.errors
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit((v) =>
        simpan.mutate(
          { id: produk.id, ...v, kategoriId: Number(v.kategoriId) },
          {
            onSuccess: onTutup,
            onError: (err) => petakanErrorForm(err, setError, { barcode: POLA.barcode }),
          },
        ),
      )}
    >
      <Field label="Nama produk" wajib error={e.nama?.message} className="sm:col-span-2">
        <Input {...register('nama')} />
      </Field>
      <Field label="Barcode" error={e.barcode?.message}>
        <Input autoComplete="off" {...register('barcode')} />
      </Field>
      <Field label="SKU" error={e.sku?.message}>
        <Input autoComplete="off" {...register('sku')} />
      </Field>
      <Field label="Kategori" wajib error={e.kategoriId?.message} className="sm:col-span-2">
        <Select {...register('kategoriId')}>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>
              {k.namaKategori}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button onClick={onTutup} disabled={simpan.isPending}>
          Batal
        </Button>
        <Button type="submit" varian="utama" loading={simpan.isPending}>
          Simpan
        </Button>
      </div>
    </form>
  )
}

export function HargaDialog({ produk, onTutup }: { produk: Produk; onTutup: () => void }) {
  const simpan = useUbahHarga()
  const { control, handleSubmit, setError, watch, formState } = useForm({
    resolver: zodResolver(skemaProduk.pick({ hargaBeli: true, hargaJual: true })),
    defaultValues: { hargaBeli: produk.hargaBeli, hargaJual: produk.hargaJual },
  })
  const [beli, jual] = watch(['hargaBeli', 'hargaJual'])
  return (
    <Modal
      judul="Ubah harga"
      deskripsi={`${produk.nama}, per ${produk.satuanDasar}. Transaksi lama tidak terpengaruh.`}
      lebar="sm"
      onTutup={onTutup}
      terkunci={simpan.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-harga" varian="utama" loading={simpan.isPending}>
            Simpan harga
          </Button>
        </>
      }
    >
      <form
        id="form-harga"
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit((v) =>
          simpan.mutate(
            { id: produk.id, hargaBeli: v.hargaBeli!, hargaJual: v.hargaJual! },
            { onSuccess: onTutup, onError: (err) => petakanErrorForm(err, setError) },
          ),
        )}
      >
        <Controller
          control={control}
          name="hargaBeli"
          render={({ field }) => (
            <Field label="Harga beli" wajib error={formState.errors.hargaBeli?.message}>
              <RupiahInput {...field} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="hargaJual"
          render={({ field }) => (
            <Field label="Harga jual" wajib error={formState.errors.hargaJual?.message}>
              <RupiahInput {...field} />
            </Field>
          )}
        />
        {beli != null && jual != null && jual < beli && <Peringatan>{PERINGATAN_HARGA}</Peringatan>}
      </form>
    </Modal>
  )
}

const skemaKonversi = z.object({
  satuanId: pilih('Pilih satuan'),
  faktorKonversi: z
    .string()
    .regex(/^\d{1,9}$/, 'Isi angka bulat')
    .refine((v) => Number(v) >= 2, 'Minimal 2'),
})

export function KonversiDialog({ produk, onTutup }: { produk: Produk; onTutup: () => void }) {
  const konversi = useKonversi(produk.id)
  const satuan = useSatuan()
  const tambah = useCreateKonversi()
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(skemaKonversi),
    defaultValues: { satuanId: '', faktorKonversi: '' },
  })
  const terpakai = new Set([produk.satuanDasarId, ...(konversi.data ?? []).map((k) => k.satuanId)])
  return (
    <Modal
      judul="Konversi satuan"
      deskripsi={`${produk.nama}, satuan dasar ${produk.satuanDasar}`}
      onTutup={onTutup}
    >
      <Muat query={konversi}>
        {(data) =>
          data.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {data.map((k) => (
                <li key={k.id} className="flex justify-between px-4 py-2.5">
                  <span className="font-semibold">1 {k.satuan}</span>
                  <span>
                    {angka(k.faktorKonversi)} {produk.satuanDasar}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-sand px-4 py-3 text-muted">
              Belum ada konversi. Produk ini hanya dijual per {produk.satuanDasar}.
            </p>
          )
        }
      </Muat>
      <form
        noValidate
        className="mt-5 grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={handleSubmit((v) =>
          tambah.mutate(
            {
              produkId: produk.id,
              satuanId: Number(v.satuanId),
              faktorKonversi: Number(v.faktorKonversi),
            },
            {
              onSuccess: () => reset(),
              onError: (err) => petakanErrorForm(err, setError, { satuanId: /satuan/i }),
            },
          ),
        )}
      >
        <Field label="Satuan" wajib error={formState.errors.satuanId?.message}>
          <Select {...register('satuanId')}>
            <option value="">Pilih satuan</option>
            {satuan.data
              ?.filter((s) => !terpakai.has(s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.namaSatuan}
                </option>
              ))}
          </Select>
        </Field>
        <Field
          label={`Isi dalam ${produk.satuanDasar}`}
          wajib
          error={formState.errors.faktorKonversi?.message}
          bantuan="Contoh: 1 dus = 24 pcs, isi 24"
        >
          <Input inputMode="numeric" {...register('faktorKonversi')} />
        </Field>
        <Button type="submit" varian="utama" loading={tambah.isPending} className="sm:mt-[22px]">
          Tambah
        </Button>
      </form>
    </Modal>
  )
}
