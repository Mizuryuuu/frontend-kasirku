import { get, post } from '@/lib/http'
import type { FilterPembelian, Pembelian, PembelianRequest } from './types'

export const createPembelian = (body: PembelianRequest) => post<Pembelian>('/api/purchases', body)
export const getPembelian = (f: FilterPembelian) => get<Pembelian[]>('/api/purchases', f)
export const getDetailPembelian = (id: number) => get<Pembelian>(`/api/purchases/${id}`)
