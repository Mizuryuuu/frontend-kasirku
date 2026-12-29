import { bulat2 } from '@/lib/format'
import type { JenisPembayaran, PembayaranItemRequest } from './types'

export interface BarisBayar {
  kunci: number
  jenis: JenisPembayaran
  jumlah: number | null
  uangDiterima: number | null
  nomorReferensi: string
}

/** Positif berarti masih kurang, negatif berarti melebihi tagihan. */
export const sisaTagihan = (total: number, baris: BarisBayar[]) =>
  bulat2(total - baris.reduce((n, b) => n + (b.jumlah ?? 0), 0))

export function kembalian(b: BarisBayar): number | null {
  if (b.jenis !== 'TUNAI' || b.uangDiterima == null) return null
  return bulat2(b.uangDiterima - (b.jumlah ?? 0))
}

export function masalahBaris(b: BarisBayar): string | null {
  if (!b.jumlah || b.jumlah <= 0) return 'Jumlah harus lebih dari 0'
  if (b.jenis === 'TUNAI') {
    if (b.uangDiterima == null) return 'Isi uang diterima'
    return kembalian(b)! < 0 ? 'Uang diterima kurang' : null
  }
  return b.nomorReferensi.trim() ? null : 'Nomor referensi wajib diisi'
}

export const keRequest = (b: BarisBayar): PembayaranItemRequest =>
  b.jenis === 'TUNAI'
    ? { jenis: b.jenis, jumlah: b.jumlah!, uangDiterima: b.uangDiterima! }
    : { jenis: b.jenis, jumlah: b.jumlah!, nomorReferensi: b.nomorReferensi.trim() }
