export type StatusRetur = 'MENUNGGU_PERSETUJUAN' | 'DISETUJUI' | 'DITOLAK' | 'SELESAI'
export const KONDISI = { LAYAK_JUAL: 'Layak jual', RUSAK: 'Rusak' }
export type Kondisi = keyof typeof KONDISI
export const PENYELESAIAN = { REFUND: 'Refund tunai', TUKAR_BARANG: 'Tukar barang' }
export type Penyelesaian = keyof typeof PENYELESAIAN

export interface TransaksiRetur {
  transaksiId: number
  nomorTransaksi: string
  tanggal: string
  status: string
  batasRetur: string
  masihBisaDiretur: boolean
  items: {
    detailTransaksiId: number
    produk: string
    satuan: string
    jumlah: number
    sudahDiretur: number
    sisa: number
    hargaSaatTransaksi: number
  }[]
}

export interface ReturRequest {
  transaksiId: number
  alasan: string
  penyelesaian: Penyelesaian
  items: { detailTransaksiId: number; jumlahRetur: number; kondisiBarang: Kondisi }[]
}

export interface Retur {
  id: number
  nomorRetur: string
  tanggal: string
  transaksiId: number
  nomorTransaksi: string
  kasir: string
  alasan: string
  penyelesaian: Penyelesaian
  status: StatusRetur
  totalNilai: number
  diputuskanOleh: string | null
  catatanKeputusan: string | null
  items: {
    id: number
    detailTransaksiId: number
    produk: string
    satuan: string
    jumlahRetur: number
    kondisiBarang: Kondisi
    hargaSaatTransaksi: number
    nilaiRetur: number
  }[]
}
