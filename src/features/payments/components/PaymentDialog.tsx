import clsx from 'clsx'
import { Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/Button'
import { Field, Input } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Peringatan, Pil } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import type { Transaksi } from '@/features/pos/types'
import { pesanError } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import { keRequest, kembalian, masalahBaris, sisaTagihan, type BarisBayar } from '../hitung'
import { useBayar } from '../hooks'
import { JENIS_PEMBAYARAN, type BayarResponse, type JenisPembayaran } from '../types'

const PECAHAN = [10_000, 20_000, 50_000, 100_000]
const JENIS = Object.entries(JENIS_PEMBAYARAN).map(([nilai, teks]) => ({
  nilai: nilai as JenisPembayaran,
  teks,
}))

interface Props {
  transaksi: Transaksi
  onLunas: (r: BayarResponse) => void
  onTutup: () => void
}

export function PaymentDialog({ transaksi, onLunas, onTutup }: Props) {
  const bayar = useBayar()
  const total = transaksi.totalNeto
  const nomor = useRef(1)
  const baru = (jenis: JenisPembayaran, jumlah: number): BarisBayar => ({
    kunci: nomor.current++,
    jenis,
    jumlah,
    uangDiterima: null,
    nomorReferensi: '',
  })
  const [baris, setBaris] = useState<BarisBayar[]>(() => [baru('TUNAI', total)])
  const sisa = sisaTagihan(total, baris)
  const siap = sisa === 0 && baris.every((b) => !masalahBaris(b))
  const totalKembali = baris.reduce((n, b) => n + Math.max(0, kembalian(b) ?? 0), 0)

  const ubah = (kunci: number, p: Partial<BarisBayar>) =>
    setBaris((s) => s.map((b) => (b.kunci === kunci ? { ...b, ...p } : b)))

  function kirim() {
    if (!siap || bayar.isPending) return
    bayar.mutate({ transaksiId: transaksi.id, pembayaran: baris.map(keRequest) }, { onSuccess: onLunas })
  }

  return (
    <Modal
      judul="Pembayaran"
      deskripsi={transaksi.nomorTransaksi}
      onTutup={onTutup}
      terkunci={bayar.isPending}
      kaki={
        <>
          <Button ukuran="besar" onClick={onTutup} disabled={bayar.isPending}>
            Batal
          </Button>
          <Button
            type="submit"
            form="form-bayar"
            varian="utama"
            ukuran="besar"
            className="flex-1"
            disabled={!siap}
            loading={bayar.isPending}
          >
            Bayar {rupiah(total)}
          </Button>
        </>
      }
    >
      <div className="mb-4 grid grid-cols-3 gap-2 text-center" aria-live="polite">
        <Angka label="Total tagihan" nilai={rupiah(total)} />
        <Angka
          label={sisa < 0 ? 'Kelebihan' : 'Sisa tagihan'}
          nilai={rupiah(Math.abs(sisa))}
          warna={sisa === 0 ? 'text-ok' : 'text-bad'}
        />
        <Angka label="Kembalian" nilai={rupiah(totalKembali)} />
      </div>
      {bayar.isError && (
        <div className="mb-4">
          <Peringatan nada="bad">{pesanError(bayar.error)}</Peringatan>
        </div>
      )}
      <form
        id="form-bayar"
        noValidate
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          kirim()
        }}
      >
        {baris.map((b, i) => {
          const kembali = kembalian(b)
          return (
            <fieldset key={b.kunci} className="rounded-xl border border-line p-3.5">
              <legend className="sr-only">Pembayaran {i + 1}</legend>
              <div className="mb-3 flex items-start justify-between gap-2">
                <Pil
                  label="Metode pembayaran"
                  pilihan={JENIS}
                  nilai={b.jenis}
                  onPilih={(jenis) => ubah(b.kunci, { jenis })}
                />
                {baris.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Hapus pembayaran ${i + 1}`}
                    onClick={() => setBaris((s) => s.filter((x) => x.kunci !== b.kunci))}
                    className="rounded-lg p-2 text-bad hover:bg-bad-soft"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Jumlah tagihan yang dibayar">
                  <RupiahInput value={b.jumlah} onChange={(jumlah) => ubah(b.kunci, { jumlah })} />
                </Field>
                {b.jenis === 'TUNAI' ? (
                  <Field
                    label="Uang diterima"
                    error={kembali != null && kembali < 0 ? `Kurang ${rupiah(-kembali)}` : undefined}
                    bantuan={kembali != null ? `Kembalian ${rupiah(kembali)}` : undefined}
                  >
                    <RupiahInput
                      autoFocus={i === baris.length - 1}
                      value={b.uangDiterima}
                      onChange={(uangDiterima) => ubah(b.kunci, { uangDiterima })}
                    />
                  </Field>
                ) : (
                  <Field label="Nomor referensi" wajib>
                    <Input
                      autoFocus
                      autoComplete="off"
                      maxLength={100}
                      value={b.nomorReferensi}
                      onChange={(e) => ubah(b.kunci, { nomorReferensi: e.target.value })}
                    />
                  </Field>
                )}
              </div>
              {b.jenis === 'TUNAI' && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Button ukuran="kecil" onClick={() => ubah(b.kunci, { uangDiterima: b.jumlah })}>
                    Uang pas
                  </Button>
                  {PECAHAN.map((n) => (
                    <Button key={n} ukuran="kecil" onClick={() => ubah(b.kunci, { uangDiterima: n })}>
                      {rupiah(n)}
                    </Button>
                  ))}
                </div>
              )}
            </fieldset>
          )
        })}
        <Button
          className="w-full border-dashed"
          disabled={sisa <= 0}
          onClick={() => setBaris((s) => [...s, baru('QRIS', sisa)])}
        >
          <Plus className="size-4" aria-hidden /> Tambah metode lain
        </Button>
        {sisa <= 0 && baris.length === 1 && (
          <p className="text-center text-xs text-muted">
            Untuk bayar dengan dua metode, kurangi dulu jumlah tagihan di atas.
          </p>
        )}
      </form>
    </Modal>
  )
}

function Angka({ label, nilai, warna }: { label: string; nilai: string; warna?: string }) {
  return (
    <div className="rounded-xl bg-sand px-2 py-2.5">
      <p className="text-xs text-muted">{label}</p>
      <p className={clsx('text-base font-extrabold tabular-nums sm:text-lg', warna)}>{nilai}</p>
    </div>
  )
}
