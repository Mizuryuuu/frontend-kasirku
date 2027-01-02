import { get, post } from '@/lib/http'
import type { Retur, ReturRequest, StatusRetur, TransaksiRetur } from './types'

export const lookup = (nomor: string) => get<TransaksiRetur>('/api/returns/lookup', { nomor })
export const createRetur = (body: ReturRequest) => post<Retur>('/api/returns', body)
export const getReturSaya = () => get<Retur[]>('/api/returns/mine')
export const selesaikan = (id: number) => post<Retur>(`/api/returns/${id}/complete`)
export const getRetur = (status?: StatusRetur) => get<Retur[]>('/api/returns', { status })
export const getDetailRetur = (id: number) => get<Retur>(`/api/returns/${id}`)
export const putuskan = ({ id, setuju, catatan }: { id: number; setuju: boolean; catatan: string }) =>
  post<Retur>(`/api/returns/${id}/decision`, { setuju, catatan })
