import { Printer } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/Button'
import { Modal } from '@/components/Modal'
import type { Transaksi } from '@/features/pos/types'
import { angka, rupiah, tanggalJam } from '@/lib/format'
import { JENIS_PEMBAYARAN, type BayarResponse, type Pembayaran } from '../types'

interface StrukProps {
  transaksi: Transaksi
  pembayaran: Pembayaran[]
  totalKembalian: number
}

export function Struk({ transaksi: t, pembayaran, totalKembalian }: StrukProps) {
  const adaDiskonItem = t.items.some((i) => i.diskon > 0)
  return (
    <div className="font-mono text-xs leading-relaxed text-black">
      <p className="text-center text-sm font-bold">KasirKu</p>
      <div className="my-2 border-y border-dashed border-black/50 py-2">
        <Baris k="No" v={t.nomorTransaksi} />
        <Baris k="Tanggal" v={tanggalJam(t.tanggal)} />
        <Baris k="Kasir" v={t.kasir} />
      </div>
      {t.items.map((i) => (
        <div key={i.id} className="mb-1">
          <p>{i.produk}</p>
          <Baris
            k={`${angka(i.jumlah)} ${i.satuan} x ${angka(i.hargaSaatTransaksi)}`}
            v={angka(i.subtotal + i.diskon)}
          />
          {i.diskon > 0 && <Baris k="  Diskon" v={`-${angka(i.diskon)}`} />}
        </div>
      ))}
      <div className="mt-2 border-t border-dashed border-black/50 pt-2">
        {(t.diskon > 0 || adaDiskonItem) && <Baris k="Subtotal" v={rupiah(t.totalBruto)} />}
        {t.diskon > 0 && <Baris k="Diskon" v={rupiah(-t.diskon)} />}
        <div className="text-sm font-bold">
          <Baris k="TOTAL" v={rupiah(t.totalNeto)} />
        </div>
        {pembayaran.map((p) => (
          <div key={p.id}>
            <Baris k={JENIS_PEMBAYARAN[p.jenis] ?? p.jenis} v={rupiah(p.uangDiterima ?? p.jumlahBayar)} />
            {p.nomorReferensi && <Baris k="  Ref" v={p.nomorReferensi} />}
          </div>
        ))}
        <Baris k="Kembalian" v={rupiah(totalKembalian)} />
      </div>
      <p className="mt-3 text-center">Terima kasih</p>
    </div>
  )
}

const Baris = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-3">
    <span className="whitespace-pre-wrap">{k}</span>
    <span className="text-right break-all">{v}</span>
  </div>
)

/** Salinan struk di luar #root yang hanya terlihat saat dicetak. */
export const StrukCetak = (p: StrukProps) =>
  createPortal(
    <div className="area-cetak" aria-hidden>
      <Struk {...p} />
    </div>,
    document.body,
  )

export function StrukDialog({ hasil, onBaru }: { hasil: BayarResponse; onBaru: () => void }) {
  const tombol = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Setelah lunas, Enter langsung memulai transaksi berikutnya.
    const t = setTimeout(() => tombol.current?.focus(), 50)
    return () => clearTimeout(t)
  }, [])
  return (
    <Modal
      judul="Pembayaran berhasil"
      lebar="sm"
      onTutup={onBaru}
      kaki={
        <>
          <Button ukuran="besar" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden /> Cetak
          </Button>
          <Button ref={tombol} varian="utama" ukuran="besar" className="flex-1" onClick={onBaru}>
            Transaksi baru
          </Button>
        </>
      }
    >
      <div className="mb-4 rounded-xl bg-ok-soft px-4 py-3 text-center text-ok">
        <p className="font-semibold">Kembalian</p>
        <p className="text-3xl font-extrabold tabular-nums">{rupiah(hasil.totalKembalian)}</p>
      </div>
      <div className="rounded-xl border border-line bg-white p-4">
        <Struk {...hasil} />
      </div>
      <StrukCetak {...hasil} />
    </Modal>
  )
}
