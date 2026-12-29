export type StatusOpname = 'MENUNGGU_PERSETUJUAN' | 'DISETUJUI' | 'DITOLAK'

export interface OpnameRequest {
  produkId: number
  stokFisik: number
  alasan: string
}

export interface Opname {
  id: number
  produkId: number
  produk: string
  satuan: string
  stokSistem: number
  stokFisik: number
  selisih: number
  stokSaatIni: number
  alasan: string
  status: StatusOpname
  diajukanOleh: string
  diputuskanOleh: string | null
  catatanKeputusan: string | null
  tanggal: string
}
