import { get, post } from '@/lib/http'
import type { Satuan } from './types'

export const getSatuan = () => get<Satuan[]>('/api/units')
export const createSatuan = (body: { namaSatuan: string }) => post<Satuan>('/api/units', body)
