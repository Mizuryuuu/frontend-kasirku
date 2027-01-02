import { get, post } from '@/lib/http'
import type { Penyesuaian, PenyesuaianRequest, StatusPenyesuaian } from './types'

export const ajukan = (body: PenyesuaianRequest) => post<Penyesuaian>('/api/stock-adjustments', body)
export const getPenyesuaian = (status?: StatusPenyesuaian) =>
  get<Penyesuaian[]>('/api/stock-adjustments', { status })
export const getKategori = () => get<string[]>('/api/stock-adjustments/categories')
export const putuskan = ({ id, setuju, catatan }: { id: number; setuju: boolean; catatan: string }) =>
  post<Penyesuaian>(`/api/stock-adjustments/${id}/decision`, { setuju, catatan })
