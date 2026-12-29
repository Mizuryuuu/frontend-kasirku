export const TERMIN = { TUNAI: 'Tunai', HARI_14: '14 hari', HARI_30: '30 hari' }
export type Termin = keyof typeof TERMIN

export interface SupplierRequest {
  nama: string
  kontak: string
  alamat: string
  terminPembayaran: Termin
}

export interface Supplier {
  id: number
  nama: string
  kontak: string | null
  alamat: string | null
  terminPembayaran: Termin
  aktif: boolean
}

export interface ProdukSupplier {
  produkId: number
  produk: string
  hargaBeliTerakhir: number
  kodeProdukSupplier: string | null
}
