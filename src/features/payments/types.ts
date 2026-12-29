import type { Transaksi } from '@/features/pos/types'

export const JENIS_PEMBAYARAN = { TUNAI: 'Tunai', QRIS: 'QRIS', DEBIT: 'Debit', TRANSFER: 'Transfer' }
export type JenisPembayaran = keyof typeof JENIS_PEMBAYARAN

export interface PembayaranItemRequest {
  jenis: JenisPembayaran
  /** Porsi tagihan yang dilunasi, bukan uang yang diserahkan pelanggan. */
  jumlah: number
  uangDiterima?: number
  nomorReferensi?: string
}

export interface Pembayaran {
  id: number
  jenis: JenisPembayaran
  jumlahBayar: number
  uangDiterima: number | null
  kembalian: number | null
  nomorReferensi: string | null
  status: 'BERHASIL' | 'DIBATALKAN'
  tanggal: string
}

export interface BayarResponse {
  transaksi: Transaksi
  pembayaran: Pembayaran[]
  totalDibayar: number
  totalKembalian: number
}
