export interface Produk {
  id: number
  kodeProduk: string
  nama: string
  barcode: string | null
  sku: string | null
  hargaBeli: number
  hargaJual: number
  produkTimbang: boolean
  /** Selalu dalam satuan dasar. */
  stok: number
  aktif: boolean
  kategoriId: number
  kategori: string
  satuanDasarId: number
  satuanDasar: string
  peringatan: string | null
}

export interface ProdukRequest {
  kodeProduk: string
  nama: string
  barcode: string
  sku: string
  hargaBeli: number
  hargaJual: number
  produkTimbang: boolean
  kategoriId: number
  satuanDasarId: number
  stokAwal: number
}

export type ProdukUpdateRequest = Pick<ProdukRequest, 'nama' | 'barcode' | 'sku' | 'kategoriId'>
export type HargaRequest = Pick<ProdukRequest, 'hargaBeli' | 'hargaJual'>

export interface Konversi {
  id: number
  satuanId: number
  satuan: string
  faktorKonversi: number
}
