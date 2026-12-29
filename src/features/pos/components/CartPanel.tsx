import { Pause, Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Kosong } from '@/components/State'
import { angka, rupiah } from '@/lib/format'
import type { ItemTransaksi, Transaksi } from '../types'

interface Props {
  transaksi: Transaksi | null | undefined
  sibuk: boolean
  jumlahDitahan: number
  onBaru: () => void
  onUbah: (i: ItemTransaksi) => void
  onHapus: (i: ItemTransaksi) => void
  onDiskon: () => void
  onKosongkan: () => void
  onTahan: () => void
  onDitahan: () => void
  onBayar: () => void
}

export function CartPanel({
  transaksi: t,
  sibuk,
  jumlahDitahan,
  onBaru,
  onUbah,
  onHapus,
  onDiskon,
  onKosongkan,
  onTahan,
  onDitahan,
  onBayar,
}: Props) {
  const items = [...(t?.items ?? [])].sort((a, b) => a.id - b.id)
  const draft = !t || t.status === 'DRAFT'
  const bisaAksi = draft && items.length > 0 && !sibuk

  return (
    <aside
      aria-label="Keranjang"
      className="flex min-h-0 flex-col border-t border-line bg-surface lg:border-t-0 lg:border-l"
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-caramel-soft text-caramel-dark">
          <ShoppingBasket className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Keranjang</h2>
          <p className="truncate text-xs text-muted">{t ? t.nomorTransaksi : 'Belum ada transaksi'}</p>
        </div>
        {!t && (
          <Button ukuran="kecil" onClick={onBaru} disabled={sibuk} aria-label="Transaksi baru">
            Baru
          </Button>
        )}
        <Button ukuran="kecil" onClick={onDitahan}>
          Ditahan
          {jumlahDitahan > 0 && (
            <span className="rounded-full bg-caramel px-1.5 text-white">{jumlahDitahan}</span>
          )}
        </Button>
      </div>

      <div className="min-h-32 flex-1 overflow-y-auto">
        {!draft ? (
          <Kosong judul="Transaksi ini tidak bisa diubah">
            <p className="mb-3">
              Statusnya sudah <StatusBadge status={t.status} />. Lihat rinciannya di halaman Transaksi.
            </p>
            <Button varian="utama" onClick={onBaru}>
              Mulai transaksi baru
            </Button>
          </Kosong>
        ) : items.length === 0 ? (
          <Kosong judul="Keranjang masih kosong" ikon={ShoppingBasket}>
            Pindai barcode atau ketuk produk. Untuk beberapa barang sekaligus, ketik jumlah dan
            bintang sebelum kode, contoh 3*kode.
          </Kosong>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((i) => (
              <li key={i.id} className="flex items-start gap-1 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{i.produk}</p>
                  <p className="text-xs text-muted tabular-nums">
                    {angka(i.jumlah)} {i.satuan} x {rupiah(i.hargaSaatTransaksi)}
                  </p>
                  {i.diskon > 0 && (
                    <p className="text-xs font-medium text-ok">Diskon {rupiah(i.diskon)}</p>
                  )}
                </div>
                <span className="pt-0.5 pr-1 font-bold tabular-nums">{rupiah(i.subtotal)}</span>
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() => onUbah(i)}
                  aria-label={`Ubah ${i.produk}`}
                  className="rounded-lg p-2 text-muted hover:bg-sand hover:text-ink disabled:opacity-40"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() => onHapus(i)}
                  aria-label={`Hapus ${i.produk}`}
                  className="-mr-2 rounded-lg p-2 text-bad hover:bg-bad-soft disabled:opacity-40"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {draft && (
        <div className="space-y-3 border-t border-line p-4">
          <dl className="space-y-1.5">
            <div className="flex justify-between text-muted">
              <dt>Subtotal ({items.length} item)</dt>
              <dd className="tabular-nums">{rupiah(t?.totalBruto ?? 0)}</dd>
            </div>
            <div className="flex items-center justify-between text-muted">
              <dt>Diskon transaksi</dt>
              <dd>
                <button
                  type="button"
                  disabled={!bisaAksi}
                  onClick={onDiskon}
                  className="font-semibold text-caramel-dark tabular-nums underline underline-offset-2 disabled:no-underline disabled:opacity-50"
                >
                  {t?.diskon ? rupiah(-t.diskon) : 'Tambah'}
                </button>
              </dd>
            </div>
            <div className="flex items-baseline justify-between">
              <dt className="font-bold">Total</dt>
              <dd className="text-2xl font-extrabold tabular-nums" aria-live="polite">
                {rupiah(t?.totalNeto ?? 0)}
              </dd>
            </div>
          </dl>
          <div className="flex gap-2">
            <Button onClick={onKosongkan} disabled={!bisaAksi} aria-label="Kosongkan keranjang" className="h-12">
              <Trash2 className="size-4" aria-hidden />
            </Button>
            <Button onClick={onTahan} disabled={!bisaAksi} className="h-12">
              <Pause className="size-4" aria-hidden /> Tahan <Tombol>F8</Tombol>
            </Button>
            <Button
              varian="utama"
              ukuran="besar"
              className="flex-1"
              // Server menolak pembayaran bernilai 0.
              disabled={!bisaAksi || !t?.totalNeto}
              onClick={onBayar}
            >
              Bayar <Tombol>F4</Tombol>
            </Button>
          </div>
        </div>
      )}
    </aside>
  )
}

const Tombol = ({ children }: { children: string }) => (
  <kbd className="hidden rounded border border-current/40 px-1 font-sans text-[11px] font-medium opacity-80 lg:inline">
    {children}
  </kbd>
)
