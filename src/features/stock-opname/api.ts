import { get, post } from '@/lib/http'
import type { Opname, OpnameRequest, StatusOpname } from './types'

export const ajukan = (body: OpnameRequest) => post<Opname>('/api/stock-opnames', body)
export const getOpname = (status?: StatusOpname) => get<Opname[]>('/api/stock-opnames', { status })
export const putuskan = ({ id, setuju, catatan }: { id: number; setuju: boolean; catatan: string }) =>
  post<Opname>(`/api/stock-opnames/${id}/decision`, { setuju, catatan })
