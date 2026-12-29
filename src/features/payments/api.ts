import { get, post } from '@/lib/http'
import type { BayarResponse, Pembayaran, PembayaranItemRequest } from './types'

export const bayar = ({
  transaksiId,
  pembayaran,
}: {
  transaksiId: number
  pembayaran: PembayaranItemRequest[]
}) => post<BayarResponse>(`/api/transactions/${transaksiId}/pay`, { pembayaran })
export const getPembayaran = (transaksiId: number) =>
  get<Pembayaran[]>(`/api/transactions/${transaksiId}/payments`)
