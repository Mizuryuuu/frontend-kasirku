import { get, post, put } from '@/lib/http'
import type { JenisKas, ModalHarian, PengajuanKas, PratinjauSetoran, Setoran, SetoranRequest, StatusKas } from './types'

export const getModal = () => get<ModalHarian>('/api/cash/daily-capital')
export const simpanModal = (jumlah: number) => put<ModalHarian>('/api/cash/daily-capital', { jumlah })
export const getRiwayatModal = () => get<ModalHarian[]>('/api/cash/daily-capital/history')
export const getPratinjau = (tanggal?: string) =>
  get<PratinjauSetoran>('/api/cash/deposits/preview', { tanggal })
export const setor = (body: SetoranRequest) => post<Setoran>('/api/cash/deposits', body)
export const getSetoran = () => get<Setoran[]>('/api/cash/deposits')

export const getPengajuan = (status?: StatusKas) => get<PengajuanKas[]>('/api/cash-requests', { status })
export const getPengajuanSaya = () => get<PengajuanKas[]>('/api/shifts/current/cash-requests')
export const putuskan = ({
  id,
  data,
  setuju,
  catatan,
}: {
  id: number
  data: { jenis: JenisKas }
  setuju: boolean
  catatan: string
}) => post<PengajuanKas>(`/api/cash-requests/${data.jenis}/${id}/decision`, { setuju, catatan })
