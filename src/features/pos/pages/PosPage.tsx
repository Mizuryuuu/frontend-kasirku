import { Clock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Cari, Pil } from '@/components/Page'
import { Gagal, Kosong, Muat } from '@/components/State'
import { PaymentDialog } from '@/features/payments/components/PaymentDialog'
import { StrukDialog } from '@/features/payments/components/Struk'
import type { BayarResponse } from '@/features/payments/types'
import { getProduk, getProdukByBarcode } from '@/features/products/api'
import { useProduk } from '@/features/products/hooks'
import { useBatasStok } from '@/features/products/stok'
import type { Produk } from '@/features/products/types'
import { useShiftAktif } from '@/features/shift/hooks'
import type { Shift } from '@/features/shift/types'
import { statusOf } from '@/lib/errors'
import { rupiah } from '@/lib/format'
import { tanganiError } from '@/lib/query'
import { toast } from '@/lib/toast'
import { useDebounce } from '@/lib/useDebounce'
import { CartPanel } from '../components/CartPanel'
import { ItemDialog } from '../components/ItemDialog'
import { DiskonDialog, DitahanDialog } from '../components/PosDialogs'
import { ProductGrid } from '../components/ProductGrid'
import { useDitahan, useDraftTersisa, useKeranjang } from '../hooks'
import { bacaScan, kataCari } from '../input'
import type { ItemTransaksi } from '../types'

export function PosPage() {
  const shift = useShiftAktif()
  return (
    <Muat query={shift}>
      {(s) =>
        s ? (
          <DenganShift key={s.id} shift={s} />
        ) : (
          <Kosong judul="Buka shift dulu sebelum berjualan" ikon={Clock}>
            <p className="mb-4">Transaksi hanya bisa dibuat saat shift Anda terbuka.</p>
            <Link
              to="/shift"
              className="inline-flex h-10 items-center rounded-xl bg-caramel px-4 text-sm font-semibold text-white hover:bg-caramel-dark"
            >
              Ke halaman Shift
            </Link>
          </Kosong>
        )
      }
    </Muat>
  )
}

function DenganShift({ shift }: { shift: Shift }) {
  const draft = useDraftTersisa(shift.id)
  return <Muat query={draft}>{(id) => <Kasir shift={shift} idAwal={id} />}</Muat>
}

type Dialog =
  | { jenis: 'item'; produk: Produk; item?: ItemTransaksi; jumlah?: number }
  | { jenis: 'diskon' | 'ditahan' | 'bayar' | 'kosongkan' }
  | { jenis: 'struk'; hasil: BayarResponse }

function Kasir({ shift, idAwal }: { shift: Shift; idAwal: number | null }) {
  const k = useKeranjang(idAwal)
  const t = k.transaksi
  const ditahan = useDitahan()
  const batasStok = useBatasStok()
  const cariRef = useRef<HTMLInputElement>(null)
  const [teks, setTeks] = useState('')
  const [kategoriId, setKategoriId] = useState(0)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const tutup = () => setDialog(null)

  const q = useDebounce(kataCari(teks))
  const semua = useProduk()
  const hasil = useProduk(q)

  const adaDialog = dialog !== null
  const terisi = t?.status === 'DRAFT' && t.items.length > 0
  const bisaAksi = terisi && !k.sibuk

  // Kolom scan kembali terfokus setiap kali dialog ditutup.
  useEffect(() => {
    if (adaDialog) return
    const id = setTimeout(() => cariRef.current?.focus(), 30)
    return () => clearTimeout(id)
  }, [adaDialog])

  useEffect(() => {
    function tekan(e: KeyboardEvent) {
      if (['F2', 'F4', 'F8'].includes(e.key)) e.preventDefault()
      if (adaDialog) return
      if (e.key === 'F2') {
        cariRef.current?.focus()
        cariRef.current?.select()
      } else if (e.key === 'F4' && bisaAksi && t!.totalNeto > 0) setDialog({ jenis: 'bayar' })
      else if (e.key === 'F8' && bisaAksi) void k.tahan()
      // Scanner mengetik seperti keyboard: arahkan ke kolom scan walau fokus sedang di tempat lain.
      else if (
        e.key.length === 1 &&
        e.key !== ' ' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement)
      )
        cariRef.current?.focus()
    }
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  })

  function pilih(produk: Produk, jumlah = 1) {
    setDialog({ jenis: 'item', produk, jumlah })
  }

  async function scan() {
    const input = bacaScan(teks)
    if (!input) return
    const asli = teks
    setTeks('') // langsung siap untuk scan berikutnya
    try {
      const produk = await cariProduk(input.kode)
      if (produk === 'banyak') {
        setKategoriId(0)
        setTeks((kini) => kini || asli)
        toast.warning('Ada beberapa produk yang cocok. Pilih salah satu.')
      } else if (!produk) {
        toast.error(`Produk "${input.kode}" tidak ditemukan`)
      } else if (produk.produkTimbang) {
        pilih(produk) // beratnya harus diisi
      } else {
        await k.tambah({
          produkId: produk.id,
          satuanId: produk.satuanDasarId,
          jumlah: input.jumlah,
          diskon: 0,
        })
      }
    } catch (err) {
      tanganiError(err)
      setTeks((kini) => kini || asli)
    }
    cariRef.current?.focus()
  }

  const daftar = hasil.data?.filter((p) => !kategoriId || p.kategoriId === kategoriId)
  const kategori = new Map<number, { nilai: number; teks: string; jumlah: number }>()
  for (const p of semua.data ?? []) {
    const ada = kategori.get(p.kategoriId)
    if (ada) ada.jumlah++
    else kategori.set(p.kategoriId, { nilai: p.kategoriId, teks: p.kategori, jumlah: 1 })
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-ok-soft px-4 py-2 text-xs text-ok">
          <p className="flex items-center gap-2">
            <Clock className="size-3.5" aria-hidden />
            <span>
              Shift aktif, modal awal <b>{rupiah(shift.modalAwal)}</b>, perkiraan kas laci{' '}
              <b>{rupiah(shift.kasSeharusnya)}</b>
            </span>
          </p>
          <Link to="/shift" className="font-semibold underline underline-offset-2">
            Kelola atau tutup shift
          </Link>
        </div>
        <div className="space-y-3 border-b border-line px-4 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void scan()
            }}
          >
            <Cari
              ref={cariRef}
              label="Pindai barcode atau cari produk (F2)"
              className="sm:!max-w-md"
              value={teks}
              onUbah={setTeks}
            />
          </form>
          <Pil
            label="Kategori"
            nilai={kategoriId}
            onPilih={setKategoriId}
            pilihan={[
              { nilai: 0, teks: 'Semua', jumlah: semua.data?.length },
              ...[...kategori.values()].sort((a, b) => a.teks.localeCompare(b.teks, 'id')),
            ]}
          />
        </div>
        <div className="max-h-[60dvh] min-h-0 flex-1 overflow-y-auto p-4 lg:max-h-none">
          <Muat query={hasil}>
            {() =>
              daftar?.length ? (
                <ProductGrid
                  key={`${q}-${kategoriId}`}
                  produk={daftar}
                  batasStok={batasStok}
                  onPilih={(p) => pilih(p)}
                />
              ) : (
                <Kosong judul="Produk tidak ditemukan">
                  {q ? `Tidak ada produk untuk "${q}".` : 'Belum ada produk aktif di kategori ini.'}
                </Kosong>
              )
            }
          </Muat>
        </div>
      </div>

      {k.query.isError && !t ? (
        <Gagal error={k.query.error} onUlang={() => void k.query.refetch()} />
      ) : (
        <CartPanel
          transaksi={t}
          sibuk={k.sibuk}
          jumlahDitahan={ditahan.data?.length ?? 0}
          onBaru={() => {
            if (t) k.lepas()
            else void k.buat()
          }}
          onUbah={(item) => {
            const produk = semua.data?.find((p) => p.id === item.produkId)
            if (produk) setDialog({ jenis: 'item', produk, item })
            else toast.error('Produk ini sudah tidak aktif. Hapus dari keranjang.')
          }}
          onHapus={(i) => void k.hapus(i.id)}
          onDiskon={() => setDialog({ jenis: 'diskon' })}
          onKosongkan={() => setDialog({ jenis: 'kosongkan' })}
          onTahan={() => void k.tahan()}
          onDitahan={() => setDialog({ jenis: 'ditahan' })}
          onBayar={() => setDialog({ jenis: 'bayar' })}
        />
      )}

      {dialog?.jenis === 'item' && (
        <ItemDialog
          produk={dialog.produk}
          item={dialog.item}
          jumlahAwal={dialog.jumlah}
          onTutup={tutup}
          onSimpan={(baru, lama) => {
            if (dialog.item && lama) void k.ganti(dialog.item, lama, baru)
            else {
              void k.tambah(baru)
              setTeks('')
            }
            tutup()
          }}
        />
      )}
      {dialog?.jenis === 'diskon' && t && (
        <DiskonDialog
          transaksi={t}
          onTutup={tutup}
          onSimpan={(n) => {
            void k.diskon(n)
            tutup()
          }}
        />
      )}
      {dialog?.jenis === 'ditahan' && (
        <DitahanDialog
          shiftId={shift.id}
          keranjangTerisi={terisi}
          onTutup={tutup}
          onPilih={(id) => {
            void k.panggil(id)
            tutup()
          }}
        />
      )}
      {dialog?.jenis === 'kosongkan' && (
        <ConfirmDialog
          judul="Kosongkan keranjang?"
          tombol="Kosongkan"
          onTutup={tutup}
          onKonfirmasi={() => {
            void k.kosongkan()
            tutup()
          }}
        >
          Semua barang dan diskon di transaksi ini akan dihapus.
        </ConfirmDialog>
      )}
      {dialog?.jenis === 'bayar' && t?.status === 'DRAFT' && (
        <PaymentDialog
          transaksi={t}
          onTutup={tutup}
          onLunas={(r) => setDialog({ jenis: 'struk', hasil: r })}
        />
      )}
      {dialog?.jenis === 'struk' && (
        <StrukDialog
          hasil={dialog.hasil}
          onBaru={() => {
            k.lepas()
            tutup()
          }}
        />
      )}
    </div>
  )
}

/** Barcode atau SKU lebih dulu, lalu pencarian nama dan kode produk. */
async function cariProduk(kode: string): Promise<Produk | 'banyak' | null> {
  try {
    return await getProdukByBarcode(kode)
  } catch (err) {
    if (statusOf(err) !== 404) throw err
  }
  const cocok = await getProduk(kode, true)
  if (cocok.length <= 1) return cocok[0] ?? null
  const persis = cocok.filter((p) => p.kodeProduk === kode || p.nama.toLowerCase() === kode.toLowerCase())
  return persis.length === 1 ? persis[0] : 'banyak'
}
