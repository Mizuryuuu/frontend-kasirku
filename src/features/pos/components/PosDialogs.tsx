import { useState, type FormEvent } from 'react'
import { Button } from '@/components/Button'
import { Field } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Peringatan } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Kosong, Muat } from '@/components/State'
import { jam, rupiah, tanggalJam } from '@/lib/format'
import { useDitahan } from '../hooks'
import type { Transaksi } from '../types'

export function DiskonDialog({
  transaksi,
  onSimpan,
  onTutup,
}: {
  transaksi: Transaksi
  onSimpan: (n: number) => void
  onTutup: () => void
}) {
  const [nilai, setNilai] = useState<number | null>(transaksi.diskon || null)
  const lebih = (nilai ?? 0) > transaksi.totalBruto
  return (
    <Modal
      judul="Diskon transaksi"
      deskripsi={`Subtotal ${rupiah(transaksi.totalBruto)}`}
      lebar="sm"
      onTutup={onTutup}
      kaki={
        <>
          {transaksi.diskon > 0 && <Button onClick={() => onSimpan(0)}>Hapus diskon</Button>}
          <Button type="submit" form="form-diskon" varian="utama" disabled={lebih}>
            Terapkan
          </Button>
        </>
      }
    >
      <form
        id="form-diskon"
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          if (!lebih) onSimpan(nilai ?? 0)
        }}
      >
        <Field label="Potongan harga" error={lebih ? 'Diskon melebihi total belanja' : undefined}>
          <RupiahInput autoFocus value={nilai} onChange={setNilai} />
        </Field>
      </form>
    </Modal>
  )
}

interface DitahanProps {
  shiftId: number
  keranjangTerisi: boolean
  onPilih: (id: number) => void
  onTutup: () => void
}

export function DitahanDialog({ shiftId, keranjangTerisi, onPilih, onTutup }: DitahanProps) {
  const ditahan = useDitahan()
  return (
    <Modal judul="Transaksi ditahan" onTutup={onTutup}>
      {keranjangTerisi && (
        <div className="mb-3">
          <Peringatan>
            Keranjang masih berisi barang. Tahan atau selesaikan dulu sebelum melanjutkan transaksi lain.
          </Peringatan>
        </div>
      )}
      <Muat query={ditahan}>
        {(data) =>
          data.length ? (
            <ul className="space-y-2">
              {data.map((t) => {
                // Transaksi dari shift yang sudah ditutup ditolak server saat dibayar.
                const lama = t.shiftId !== shiftId
                return (
                  <li key={t.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">
                        {rupiah(t.totalNeto)}
                        <span className="ml-2 text-xs font-medium text-muted">
                          {lama ? tanggalJam(t.tanggal) : jam(t.tanggal)}, {t.nomorTransaksi}
                        </span>
                      </p>
                      <p className="truncate text-xs text-muted">
                        {t.items.map((i) => i.produk).join(', ')}
                      </p>
                      {lama && (
                        <p className="mt-1 text-xs font-medium text-warn">
                          Dari shift yang sudah ditutup, tidak bisa dibayar lagi. Buat transaksi baru.
                        </p>
                      )}
                    </div>
                    <Button
                      varian="gelap"
                      ukuran="kecil"
                      disabled={lama || keranjangTerisi}
                      onClick={() => onPilih(t.id)}
                    >
                      Lanjutkan
                    </Button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Kosong judul="Tidak ada transaksi ditahan">
              Tekan Tahan (F8) bila pelanggan perlu mengambil barang lain dulu.
            </Kosong>
          )
        }
      </Muat>
    </Modal>
  )
}
