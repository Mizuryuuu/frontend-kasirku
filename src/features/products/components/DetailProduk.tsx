import type { ReactNode } from 'react'
import { Badge, StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Modal } from '@/components/Modal'
import { Peringatan, Rincian } from '@/components/Page'
import { Muat } from '@/components/State'
import { angka, rupiah } from '@/lib/format'
import { useKonversi } from '../hooks'
import type { Produk } from '../types'

export function Stok({ produk: p, batas }: { produk: Produk; batas: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {p.aktif && p.stok <= batas && (
        <Badge nada={p.stok === 0 ? 'bahaya' : 'tunggu'}>{p.stok === 0 ? 'Habis' : 'Menipis'}</Badge>
      )}
      {angka(p.stok)} {p.satuanDasar}
    </span>
  )
}

interface Props {
  produk: Produk
  batas: number
  onTutup: () => void
  /** Hanya diisi untuk Admin; Kasir melihat detail tanpa tombol dan tanpa harga beli. */
  onAksi?: (jenis: 'ubah' | 'harga' | 'konversi' | 'aktif') => void
}

export function DetailProdukDialog({ produk: p, batas, onTutup, onAksi }: Props) {
  const konversi = useKonversi(p.id)
  const rincian: [string, ReactNode][] = [
    ['Harga jual', `${rupiah(p.hargaJual)} / ${p.satuanDasar}`],
    ['Stok', <Stok produk={p} batas={batas} />],
    ['Status', <StatusBadge status={p.aktif ? 'AKTIF' : 'NONAKTIF'} />],
    ['Kode produk', p.kodeProduk],
    ['Barcode', p.barcode ?? '-'],
    ['SKU', p.sku ?? '-'],
  ]
  if (onAksi) rincian.splice(1, 0, ['Harga beli', `${rupiah(p.hargaBeli)} / ${p.satuanDasar}`])

  return (
    <Modal
      judul={p.nama}
      deskripsi={p.produkTimbang ? `${p.kategori}, produk timbang` : p.kategori}
      onTutup={onTutup}
      kaki={
        onAksi && (
          <>
            <Button
              varian="polos"
              className={p.aktif ? 'mr-auto text-bad' : 'mr-auto text-ok'}
              onClick={() => onAksi('aktif')}
            >
              {p.aktif ? 'Nonaktifkan' : 'Aktifkan'}
            </Button>
            <Button onClick={() => onAksi('konversi')}>Konversi</Button>
            <Button onClick={() => onAksi('harga')}>Ubah harga</Button>
            <Button varian="utama" onClick={() => onAksi('ubah')}>
              Ubah data
            </Button>
          </>
        )
      }
    >
      <Rincian data={rincian} />
      {onAksi && p.peringatan && (
        <div className="mt-4">
          <Peringatan>{p.peringatan}</Peringatan>
        </div>
      )}
      <h3 className="mt-5 mb-2 text-xs text-muted">Satuan lain</h3>
      <Muat query={konversi}>
        {(data) =>
          data.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {data.map((k) => (
                <li key={k.id} className="flex justify-between gap-3 px-4 py-2.5">
                  <span>
                    <b className="font-semibold">1 {k.satuan}</b>{' '}
                    <span className="text-muted">
                      = {angka(k.faktorKonversi)} {p.satuanDasar}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{rupiah(p.hargaJual * k.faktorKonversi)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Hanya dijual per {p.satuanDasar}.</p>
          )
        }
      </Muat>
    </Modal>
  )
}
