import type { Termin } from '@/features/suppliers/types'

export type StatusPembelian = 'LUNAS' | 'BELUM_LUNAS'

export type StatusVerifikasi = 'DICATAT' | 'DIVERIFIKASI' | 'DITOLAK'

export interface ItemPembelianRequest {
  produkId: number
  satuanId: number
  jumlah: number
  /** Per satuan yang dipilih, bukan per satuan dasar. */
  hargaBeli: number
  kodeProdukSupplier?: string
}

export interface PembelianRequest {
  supplierId: number
  nomorFaktur: string
  items: ItemPembelianRequest[]
}

export interface ItemPembelian {
  id: number
  produkId: number
  produk: string
  satuan: string
  jumlah: number
  qtySatuanDasar: number
  hargaBeli: number
  subtotal: number
}

export interface Pembelian {
  id: number
  nomorFaktur: string
  supplierId: number
  supplier: string
  tanggal: string
  termin: Termin
  jatuhTempo: string | null
  total: number
  /** Kosong selama pembelian belum diverifikasi atau ditolak. */
  totalDibayar: number | null
  sisaUtang: number | null
  statusPembayaran: StatusPembelian | null
  statusVerifikasi: StatusVerifikasi
  diverifikasiOleh: string | null
  catatanVerifikasi: string | null
  dibuatOleh: string
  items: ItemPembelian[]
  peringatan: string[]
}

export interface FilterPembelian {
  supplierId?: number
  status?: StatusPembelian
  verifikasi?: StatusVerifikasi
  dari?: string
  sampai?: string
}
