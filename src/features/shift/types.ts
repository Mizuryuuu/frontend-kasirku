export interface Shift {
  id: number
  kasir: string
  /** DIVERIFIKASI setelah Admin mencatat setoran hari itu. */
  status: 'DIBUKA' | 'DITUTUP' | 'DIVERIFIKASI'
  waktuBuka: string
  waktuTutup: string | null
  /** Asal modal: modal harian atau serah terima dari shift sebelumnya. */
  sumberModal?: string | null
  modalDiharapkan?: number | null
  modalAwal: number
  selisihSerahTerima?: number | null
  /** Kosong untuk Kasir selama shift terbuka, begitu juga kasSeharusnya dan selisih. */
  totalTunai: number | null
  totalKasMasuk: number
  totalKasKeluar: number
  kasSeharusnya: number | null
  kasAktual: number | null
  selisih: number | null
  pengajuanMenunggu?: number
  pengajuanKedaluwarsa?: number
}

export interface KasRequest {
  jumlah: number
  keterangan: string
}

export interface Kas extends KasRequest {
  id: number
  waktu: string
  status?: string | null
}

export type ArahKas = 'cash-in' | 'cash-out'
