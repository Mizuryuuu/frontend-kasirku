export const KATEGORI_PENYESUAIAN: Record<string, string> = {
  RUSAK: 'Rusak',
  KEDALUWARSA: 'Kedaluwarsa',
  HILANG: 'Hilang',
  LAINNYA: 'Lainnya',
}

export type StatusPenyesuaian = 'MENUNGGU_PERSETUJUAN' | 'DISETUJUI' | 'DITOLAK'

export interface PenyesuaianRequest {
  produkId: number
  /** Banyaknya barang yang dikeluarkan dari stok, dalam satuan dasar. */
  jumlah: number
  kategori: string
  keterangan: string
}

export interface Penyesuaian extends PenyesuaianRequest {
  id: number
  produk: string
  satuan: string
  stokSaatIni: number
  status: StatusPenyesuaian
  diajukanOleh: string
  diputuskanOleh: string | null
  catatanKeputusan: string | null
  tanggal: string
}
