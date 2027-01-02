export const JENIS_MUTASI: Record<string, string> = {
  STOK_AWAL: 'Stok awal',
  PEMBELIAN: 'Pembelian',
  PENJUALAN: 'Penjualan',
  VOID_PENJUALAN: 'Void penjualan',
  RETUR_PENJUALAN: 'Retur penjualan',
  OPNAME: 'Stock opname',
  BARANG_RUSAK: 'Barang rusak',
  BARANG_KEDALUWARSA: 'Barang kedaluwarsa',
  BARANG_HILANG: 'Barang hilang',
  PENYESUAIAN_LAINNYA: 'Penyesuaian lainnya',
}

export interface Mutasi {
  id: number
  waktu: string
  produkId: number
  produk: string
  satuan: string
  jenis: string
  perubahan: number
  stokSebelum: number
  stokSesudah: number
  referensi: string | null
  keterangan: string | null
  dicatatOleh: string
}

export interface FilterMutasi {
  produkId?: number
  jenis?: string
  dari?: string
  sampai?: string
}
