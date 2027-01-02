import type { Transaksi } from '@/features/pos/types'
import { get, post } from '@/lib/http'
import type { Keputusan } from './types'

export const getMenungguVoid = () => get<Transaksi[]>('/api/transactions/void-requests')
export const putuskanVoid = ({ id, setuju, catatan }: Keputusan) =>
  post<Transaksi>(`/api/transactions/${id}/void-decision`, { setuju, catatan })
