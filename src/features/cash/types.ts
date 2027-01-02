export const SUMBER_MODAL: Record<string, string> = {
  MODAL_HARIAN: 'Modal harian',
  SHIFT_SEBELUMNYA: 'Serah terima shift sebelumnya',
}

export interface ModalHarian {
  tanggal: string
  jumlah: number | null
  dicatatOleh: string | null
  sudahDicatat: boolean
  saranJumlah: number | null
}

export interface ShiftSetoran {
  shiftId: number
  kasir: string
  status: string
  waktuBuka: string
  waktuTutup: string | null
  kasSeharusnya: number | null
  kasAktual: number | null
  selisih: number | null
}

export interface PratinjauSetoran {
  tanggal: string
  siapDisetor: boolean
  alasanBelumSiap: string | null
  jumlahSeharusnya: number | null
  shift: ShiftSetoran[]
}

export interface Setoran {
  id: number
  tanggal: string
  jumlahSeharusnya: number
  jumlahDiterima: number
  selisih: number
  diterimaOleh: string
  catatan: string | null
  waktu: string
  shift: ShiftSetoran[]
}

export interface SetoranRequest {
  tanggal: string
  jumlahDiterima: number
  catatan?: string
}

export type JenisKas = 'MASUK' | 'KELUAR'
export type StatusKas = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK' | 'KEDALUWARSA'

export interface PengajuanKas {
  id: number
  jenis: JenisKas
  jumlah: number
  keterangan: string
  waktu: string
  status: StatusKas
  shiftId: number
  kasir: string
  diputuskanOleh: string | null
  catatanKeputusan: string | null
}
