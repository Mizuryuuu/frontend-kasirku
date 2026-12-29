export type StatusTransaksi = 'DRAFT' | 'DITAHAN' | 'SELESAI' | 'MENUNGGU_VOID' | 'VOID'

export interface ItemTransaksi {
  id: number
  produkId: number
  produk: string
  satuan: string
  jumlah: number
  qtySatuanDasar: number
  hargaSaatTransaksi: number
  diskon: number
  subtotal: number
}

export interface Transaksi {
  id: number
  nomorTransaksi: string
  tanggal: string
  status: StatusTransaksi
  kasir: string
  shiftId: number
  totalBruto: number
  diskon: number
  totalNeto: number
  alasanVoid: string | null
  catatanVoid: string | null
  items: ItemTransaksi[]
}

export interface ItemRequest {
  produkId: number
  satuanId: number
  jumlah: number
  diskon: number
}
