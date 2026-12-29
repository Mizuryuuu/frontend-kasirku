import { useState } from 'react'
import { Button } from '@/components/Button'
import { Field, Input, Select } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { RupiahInput } from '@/components/RupiahInput'
import { Muat } from '@/components/State'
import { useKonversi } from '@/features/products/hooks'
import { satuanGram } from '@/features/products/stok'
import type { Konversi, Produk } from '@/features/products/types'
import { angka, bulat2, rupiah } from '@/lib/format'
import type { ItemRequest, ItemTransaksi } from '../types'

interface Props {
  produk: Produk
  /** Terisi bila mengubah baris yang sudah ada di keranjang. */
  item?: ItemTransaksi
  jumlahAwal?: number
  onSimpan: (baru: ItemRequest, lama?: ItemRequest) => void
  onTutup: () => void
}

export function ItemDialog(props: Props) {
  const { produk, item, onTutup } = props
  const konversi = useKonversi(produk.id)
  return (
    <Modal
      judul={produk.nama}
      deskripsi={`${rupiah(produk.hargaJual)} per ${produk.satuanDasar}, stok ${angka(produk.stok)} ${produk.satuanDasar}`}
      lebar="sm"
      onTutup={onTutup}
      kaki={
        <>
          <Button ukuran="besar" onClick={onTutup}>
            Batal
          </Button>
          <Button
            type="submit"
            form="form-item"
            varian="utama"
            ukuran="besar"
            className="flex-1"
            disabled={!konversi.data}
          >
            {item ? 'Simpan perubahan' : 'Tambah ke keranjang'}
          </Button>
        </>
      }
    >
      <Muat query={konversi}>{(data) => <FormItem {...props} konversi={data} />}</Muat>
    </Modal>
  )
}

interface Opsi {
  kunci: string
  nama: string
  satuanId: number
  /** Isi dalam satuan dasar. */
  faktor: number
  /** Kilogram untuk produk bergram: boleh desimal, dikirim sebagai gram. */
  desimal?: boolean
}

export function susunOpsi(produk: Produk, konversi: Konversi[]): Opsi[] {
  const dasar: Opsi = {
    kunci: 'dasar',
    nama: produk.satuanDasar,
    satuanId: produk.satuanDasarId,
    faktor: 1,
  }
  const gram = satuanGram(produk.satuanDasar)
  const lain = konversi
    .filter((k) => !(gram && k.faktorKonversi === 1000))
    .map((k) => ({
      kunci: String(k.satuanId),
      nama: k.satuan,
      satuanId: k.satuanId,
      faktor: k.faktorKonversi,
    }))
  const kg: Opsi[] = gram
    ? [{ kunci: 'kg', nama: 'kg', satuanId: produk.satuanDasarId, faktor: 1000, desimal: true }]
    : []
  return [dasar, ...kg, ...lain]
}

/** Jumlah yang dikirim ke server selalu bulat; null bila tidak valid. */
export function bacaJumlah(teks: string, opsi: Opsi): number | null {
  const bersih = teks.trim().replace(',', '.')
  if (opsi.desimal) {
    if (!/^\d{1,6}(\.\d{1,3})?$/.test(bersih)) return null
    return Math.round(Number(bersih) * 1000) || null
  }
  return /^\d{1,9}$/.test(bersih) ? Number(bersih) || null : null
}

function FormItem({ produk, item, jumlahAwal = 1, onSimpan, konversi }: Props & { konversi: Konversi[] }) {
  const opsi = susunOpsi(produk, konversi)
  // Baris yang ditambahkan memakai konversi "kg" server dinormalkan ke pilihan kg.
  const awal =
    opsi.find((o) => !o.desimal && o.nama === item?.satuan) ??
    (item ? opsi.find((o) => o.nama === item.satuan) : undefined) ??
    (produk.produkTimbang ? opsi.find((o) => o.desimal) : undefined) ??
    opsi[0]
  const [kunci, setKunci] = useState(awal.kunci)
  const [teks, setTeks] = useState(
    item ? String(item.jumlah) : awal.desimal ? '' : String(jumlahAwal),
  )
  const [diskon, setDiskon] = useState<number | null>(item?.diskon || null)
  const [kirim, setKirim] = useState(false)

  const pilihan = opsi.find((o) => o.kunci === kunci)!
  const jumlah = bacaJumlah(teks, pilihan)
  // Untuk pilihan kg, `jumlah` sudah dalam gram.
  const perkiraan =
    jumlah == null ? null : bulat2(produk.hargaJual * jumlah * (pilihan.desimal ? 1 : pilihan.faktor))
  const errorJumlah =
    jumlah == null
      ? pilihan.desimal
        ? 'Isi berat, contoh 0,25'
        : 'Isi angka bulat, minimal 1'
      : undefined
  const errorDiskon =
    perkiraan != null && (diskon ?? 0) > perkiraan ? 'Diskon melebihi harga item' : undefined

  return (
    <form
      id="form-item"
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        setKirim(true)
        if (jumlah == null || errorDiskon) return
        const lama = item && {
          produkId: produk.id,
          satuanId: item.satuan === awal.nama ? awal.satuanId : produk.satuanDasarId,
          jumlah: item.satuan === awal.nama && !awal.desimal ? item.jumlah : item.qtySatuanDasar,
          diskon: item.diskon,
        }
        onSimpan(
          { produkId: produk.id, satuanId: pilihan.satuanId, jumlah, diskon: diskon ?? 0 },
          lama,
        )
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Jumlah" error={kirim ? errorJumlah : undefined}>
          <Input
            autoFocus
            inputMode={pilihan.desimal ? 'decimal' : 'numeric'}
            autoComplete="off"
            value={teks}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setTeks(e.target.value)}
          />
        </Field>
        <Field
          label="Satuan"
          bantuan={
            pilihan.faktor > 1 ? `1 ${pilihan.nama} = ${angka(pilihan.faktor)} ${produk.satuanDasar}` : undefined
          }
        >
          <Select value={kunci} disabled={opsi.length === 1} onChange={(e) => setKunci(e.target.value)}>
            {opsi.map((o) => (
              <option key={o.kunci} value={o.kunci}>
                {o.nama}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Diskon item (opsional)" error={errorDiskon} bantuan="Potongan untuk seluruh baris ini">
        <RupiahInput value={diskon} onChange={setDiskon} />
      </Field>
      <div className="flex items-baseline justify-between rounded-xl bg-sand px-4 py-3">
        <span className="text-muted">Perkiraan subtotal</span>
        <span className="text-lg font-extrabold tabular-nums">
          {perkiraan == null ? '-' : rupiah(bulat2(perkiraan - (diskon ?? 0)))}
        </span>
      </div>
    </form>
  )
}
