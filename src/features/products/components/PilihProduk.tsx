import clsx from 'clsx'
import { useState } from 'react'
import { Cari } from '@/components/Page'
import { angka } from '@/lib/format'
import { toast } from '@/lib/toast'
import { useDebounce } from '@/lib/useDebounce'
import { getProdukByBarcode } from '../api'
import { useProduk } from '../hooks'
import type { Produk } from '../types'

/** Pencarian produk aktif dengan daftar saran; Enter memakai barcode bila cocok. */
export function PilihProduk({ label, onPilih }: { label: string; onPilih: (p: Produk) => void }) {
  const [teks, setTeks] = useState('')
  const [sorot, setSorot] = useState(0)
  const q = useDebounce(teks.trim())
  const hasil = useProduk(q)
  const saran = q && teks.trim() ? (hasil.data ?? []).slice(0, 8) : []

  function pilih(p: Produk) {
    onPilih(p)
    setTeks('')
    setSorot(0)
  }

  async function enter() {
    const kode = teks.trim()
    if (!kode) return
    // Saran untuk teks yang sama sudah tampil: pakai yang disorot.
    if (q === kode && !hasil.isPlaceholderData && saran[sorot]) return pilih(saran[sorot])
    try {
      pilih(await getProdukByBarcode(kode))
    } catch {
      toast.error(`Produk "${kode}" tidak ditemukan`)
    }
  }

  return (
    <div className="relative">
      <Cari
        label={label}
        className="sm:!max-w-none"
        value={teks}
        onUbah={(v) => {
          setTeks(v)
          setSorot(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            void enter()
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            setSorot(Math.min(sorot + 1, saran.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setSorot(Math.max(sorot - 1, 0))
          }
        }}
      />
      {q && teks.trim() && !hasil.isPending && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-lg">
          {saran.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => pilih(p)}
                className={clsx(
                  'flex w-full justify-between gap-3 rounded-lg px-3 py-2 text-left',
                  i === sorot ? 'bg-caramel-soft' : 'hover:bg-sand',
                )}
              >
                <span className="min-w-0">
                  <span className="font-semibold">{p.nama}</span>
                  <span className="block text-xs text-muted">{p.barcode ?? p.kodeProduk}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">
                  Stok {angka(p.stok)} {p.satuanDasar}
                </span>
              </button>
            </li>
          ))}
          {!saran.length && <li className="px-3 py-3 text-muted">Produk tidak ditemukan</li>}
        </ul>
      )}
    </div>
  )
}
