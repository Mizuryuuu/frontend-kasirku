import type { Pembelian } from '@/features/purchases/types'
import { get, post } from '@/lib/http'
import type { Pelunasan, Utang, UtangSupplier } from './types'

export const getUtang = (jatuhTempoSaja: boolean) => get<Utang[]>('/api/debts', { jatuhTempoSaja })
export const getRingkasan = () => get<UtangSupplier[]>('/api/debts/summary')
export const getPelunasan = (id: number) => get<Pelunasan[]>(`/api/debts/${id}/payments`)
export const lunasi = ({
  pembelianId,
  ...body
}: {
  pembelianId: number
  jumlah: number
  catatan: string
}) => post<Pembelian>(`/api/debts/${pembelianId}/payments`, body)
