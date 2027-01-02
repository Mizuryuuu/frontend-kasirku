import { Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/Button'
import { Field, Input, Select } from '@/components/Field'
import { Card, Page, Peringatan } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Kosong } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { PilihProduk } from '@/features/products/components/PilihProduk'
import { useKonversi } from '@/features/products/hooks'
import type { Produk } from '@/features/products/types'
import { useSupplier } from '@/features/suppliers/hooks'
import { TERMIN } from '@/features/suppliers/types'
import { pesanError, statusOf } from '@/lib/errors'
import { angka, bulat2, rupiah } from '@/lib/format'
import { DetailPembelian } from '../components/DetailPembelian'
import { useCreatePembelian } from '../hooks'

interface Baris {
  kunci: number
  produk: Produk
  satuanId: number
  jumlah: string
  hargaBeli: number | null
  kodeProdukSupplier: string
}

const jumlahSah = (s: string) => /^\d{1,9}$/.test(s) && Number(s) > 0
const subtotal = (b: Baris) => (jumlahSah(b.jumlah) ? Number(b.jumlah) * (b.hargaBeli ?? 0) : 0)

export function NewPurchasePage() {
  const admin = useSesi().role === 'ADMIN'
  const supplier = useSupplier()
  const simpan = useCreatePembelian()
  const nomor = useRef(1)
  const [supplierId, setSupplierId] = useState(0)
  const [faktur, setFaktur] = useState('')
  const [baris, setBaris] = useState<Baris[]>([])
  const [dicoba, setDicoba] = useState(false)

  const dipilih = supplier.data?.find((s) => s.id === supplierId)
  const total = bulat2(baris.reduce((n, b) => n + subtotal(b), 0))
  const errorFaktur =
    dicoba && !faktur.trim()
      ? 'Nomor faktur wajib diisi'
      : simpan.isError && /faktur/i.test(pesanError(simpan.error))
        ? pesanError(simpan.error)
        : undefined

  const ubah = (kunci: number, p: Partial<Baris>) =>
    setBaris((s) => s.map((b) => (b.kunci === kunci ? { ...b, ...p } : b)))

  function kirim(e: FormEvent) {
    e.preventDefault()
    setDicoba(true)
    const lengkap = baris.length > 0 && baris.every((b) => jumlahSah(b.jumlah) && b.hargaBeli)
    if (!supplierId || !faktur.trim() || !lengkap || simpan.isPending) return
    simpan.mutate({
      supplierId,
      nomorFaktur: faktur.trim(),
      items: baris.map((b) => ({
        produkId: b.produk.id,
        satuanId: b.satuanId,
        jumlah: Number(b.jumlah),
        hargaBeli: b.hargaBeli!,
        kodeProdukSupplier: b.kodeProdukSupplier.trim() || undefined,
      })),
    })
  }

  function ulang() {
    simpan.reset()
    setSupplierId(0)
    setFaktur('')
    setBaris([])
    setDicoba(false)
  }

  if (simpan.data)
    return (
      <Page
        judul="Pembelian tersimpan"
        aksi={
          <>
            <Link
              to="/pembelian"
              className="inline-flex h-10 items-center rounded-xl border border-line bg-surface px-4 font-semibold hover:bg-sand"
            >
              Riwayat pembelian
            </Link>
            <Button varian="utama" onClick={ulang}>
              Catat lagi
            </Button>
          </>
        }
      >
        <Card className="space-y-4 p-5">
          {simpan.data.peringatan.map((p) => (
            <Peringatan key={p}>{p}</Peringatan>
          ))}
          <DetailPembelian p={simpan.data} />
        </Card>
      </Page>
    )

  return (
    <Page judul="Catat pembelian" keterangan={
        admin
          ? 'Langsung terverifikasi dan stok bertambah. Tidak dapat diubah setelah disimpan'
          : 'Stok bertambah setelah Admin memverifikasi. Tidak dapat diubah setelah disimpan'
      }>
      <form noValidate onSubmit={kirim} className="space-y-4">
        <Card className="grid gap-4 p-4 sm:grid-cols-2">
          <Field
            label="Supplier"
            wajib
            error={
              dicoba && !supplierId ? 'Pilih supplier' : supplier.isError ? pesanError(supplier.error) : undefined
            }
            bantuan={
              dipilih &&
              (dipilih.terminPembayaran === 'TUNAI'
                ? 'Termin tunai, pembelian langsung lunas'
                : `Termin ${TERMIN[dipilih.terminPembayaran]}, tercatat sebagai utang`)
            }
          >
            <Select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))}>
              <option value={0}>Pilih supplier</option>
              {supplier.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Nomor faktur" wajib error={errorFaktur} bantuan="Sesuai nota dari supplier">
            <Input
              autoComplete="off"
              maxLength={255}
              value={faktur}
              onChange={(e) => {
                setFaktur(e.target.value)
                if (simpan.isError) simpan.reset()
              }}
              // Enter dari scanner tidak boleh langsung menyimpan pembelian.
              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            />
          </Field>
        </Card>

        <Card>
          <div className="border-b border-line p-4">
            <PilihProduk
              label="Pindai atau cari produk untuk ditambahkan"
              onPilih={(produk) =>
                setBaris((s) => [
                  ...s,
                  {
                    kunci: nomor.current++,
                    produk,
                    satuanId: produk.satuanDasarId,
                    jumlah: '1',
                    hargaBeli: produk.hargaBeli || null,
                    kodeProdukSupplier: '',
                  },
                ])
              }
            />
          </div>
          {baris.length === 0 ? (
            <Kosong judul="Belum ada barang">
              {dicoba ? (
                <span className="font-medium text-bad">Tambahkan minimal satu barang.</span>
              ) : (
                'Cari produk di atas untuk menambah baris.'
              )}
            </Kosong>
          ) : (
            <ul className="divide-y divide-line">
              {baris.map((b) => (
                <BarisItem
                  key={b.kunci}
                  b={b}
                  dicoba={dicoba}
                  onUbah={(p) => ubah(b.kunci, p)}
                  onHapus={() => setBaris((s) => s.filter((x) => x.kunci !== b.kunci))}
                />
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
            <p>
              <span className="text-muted">Total berjalan </span>
              <span className="text-xl font-extrabold tabular-nums">{rupiah(total)}</span>
            </p>
            <div className="flex gap-2">
              <Link
                to="/pembelian"
                className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold hover:bg-sand"
              >
                Batal
              </Link>
              <Button type="submit" varian="utama" loading={simpan.isPending}>
                Simpan pembelian
              </Button>
            </div>
          </div>
          {simpan.isError && statusOf(simpan.error) !== 401 && !errorFaktur && (
            <div className="px-4 pb-4">
              <Peringatan nada="bad">{pesanError(simpan.error)}</Peringatan>
            </div>
          )}
        </Card>
      </form>
    </Page>
  )
}

function BarisItem({
  b,
  dicoba,
  onUbah,
  onHapus,
}: {
  b: Baris
  dicoba: boolean
  onUbah: (p: Partial<Baris>) => void
  onHapus: () => void
}) {
  const konversi = useKonversi(b.produk.id)
  const faktor = (id: number) => konversi.data?.find((k) => k.satuanId === id)?.faktorKonversi ?? 1
  const satuan = konversi.data?.find((k) => k.satuanId === b.satuanId)
  const perDasar = satuan && b.hargaBeli ? bulat2(b.hargaBeli / satuan.faktorKonversi) : null
  const tahanEnter = (e: React.KeyboardEvent) => e.key === 'Enter' && e.preventDefault()

  return (
    <li className="p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">{b.produk.nama}</p>
          <p className="text-xs text-muted">
            Stok {angka(b.produk.stok)} {b.produk.satuanDasar}, harga jual {rupiah(b.produk.hargaJual)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-bold tabular-nums">{rupiah(bulat2(subtotal(b)))}</span>
          <button
            type="button"
            onClick={onHapus}
            aria-label={`Hapus ${b.produk.nama}`}
            className="rounded-lg p-2 text-bad hover:bg-bad-soft"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" onKeyDown={tahanEnter}>
        <Field
          label="Satuan"
          error={konversi.isError ? 'Gagal memuat konversi satuan' : undefined}
          bantuan={satuan && `1 ${satuan.satuan} = ${angka(satuan.faktorKonversi)} ${b.produk.satuanDasar}`}
        >
          <Select
            value={b.satuanId}
            onChange={(e) => {
              const id = Number(e.target.value)
              // Harga ikut disesuaikan dengan isi satuan yang baru dipilih.
              const harga = b.hargaBeli && bulat2((b.hargaBeli / faktor(b.satuanId)) * faktor(id))
              onUbah({ satuanId: id, hargaBeli: harga })
            }}
          >
            <option value={b.produk.satuanDasarId}>{b.produk.satuanDasar}</option>
            {konversi.data?.map((k) => (
              <option key={k.id} value={k.satuanId}>
                {k.satuan}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Jumlah" error={dicoba && !jumlahSah(b.jumlah) ? 'Isi angka bulat, minimal 1' : undefined}>
          <Input
            inputMode="numeric"
            value={b.jumlah}
            onFocus={(e) => e.target.select()}
            onChange={(e) => onUbah({ jumlah: e.target.value.trim() })}
          />
        </Field>
        <Field
          label={`Harga beli per ${satuan?.satuan ?? b.produk.satuanDasar}`}
          error={dicoba && !b.hargaBeli ? 'Harga harus lebih dari 0' : undefined}
          bantuan={perDasar ? `${rupiah(perDasar)} per ${b.produk.satuanDasar}` : undefined}
        >
          <RupiahInput value={b.hargaBeli} onChange={(hargaBeli) => onUbah({ hargaBeli })} />
        </Field>
        <Field label="Kode di supplier (opsional)">
          <Input
            autoComplete="off"
            maxLength={255}
            value={b.kodeProdukSupplier}
            onChange={(e) => onUbah({ kodeProdukSupplier: e.target.value })}
          />
        </Field>
      </div>
    </li>
  )
}
