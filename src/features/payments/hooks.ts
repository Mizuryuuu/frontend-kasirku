import { useQuery, useQueryClient } from '@tanstack/react-query'
import { statusOf } from '@/lib/errors'
import { useAksi } from '@/lib/query'
import * as api from './api'

/** Error tampil di dalam dialog, jadi tidak memakai toast (PRD Bagian 8.5). */
export function useBayar() {
  const qc = useQueryClient()
  return useAksi(
    api.bayar,
    { senyap: true, segarkan: [['transactions'], ['products'], ['shift']] },
    {
      onError: (err, { transaksiId }) => {
        // Koneksi putus: pembayaran mungkin sudah tercatat, jadi status dibaca ulang.
        if (statusOf(err) === undefined)
          void qc.invalidateQueries({ queryKey: ['transactions', 'detail', transaksiId] })
      },
    },
  )
}

export const usePembayaran = (transaksiId: number, enabled: boolean) =>
  useQuery({
    queryKey: ['transactions', 'pembayaran', transaksiId],
    queryFn: () => api.getPembayaran(transaksiId),
    enabled,
  })
