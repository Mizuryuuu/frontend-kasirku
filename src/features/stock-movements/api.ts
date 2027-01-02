import type { Halaman } from '@/lib/amplop'
import { get } from '@/lib/http'
import type { FilterMutasi, Mutasi } from './types'

export const getMutasi = (filter: FilterMutasi, halaman: number) =>
  get<Halaman<Mutasi>>('/api/stock-movements', { ...filter, halaman, ukuran: 20 })
