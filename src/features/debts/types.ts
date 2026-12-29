export interface Utang {
  pembelianId: number
  nomorFaktur: string
  supplierId: number
  supplier: string
  tanggal: string
  jatuhTempo: string | null
  total: number
  totalDibayar: number
  sisaUtang: number
  terlambat: boolean
  hariTerlambat: number
}

export interface UtangSupplier {
  supplierId: number
  supplier: string
  jumlahTagihan: number
  totalUtang: number
  totalJatuhTempo: number
}

export interface Pelunasan {
  id: number
  jumlah: number
  tanggal: string
  dicatatOleh: string
  catatan: string | null
}
