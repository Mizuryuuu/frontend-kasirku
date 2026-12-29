export interface Shift {
  id: number
  kasir: string
  status: 'DIBUKA' | 'DITUTUP'
  waktuBuka: string
  waktuTutup: string | null
  modalAwal: number
  totalTunai: number
  totalKasMasuk: number
  totalKasKeluar: number
  kasSeharusnya: number
  kasAktual: number | null
  selisih: number | null
}

export interface KasRequest {
  jumlah: number
  keterangan: string
}

export interface Kas extends KasRequest {
  id: number
  waktu: string
}

export type ArahKas = 'cash-in' | 'cash-out'
