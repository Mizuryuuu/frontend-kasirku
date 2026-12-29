import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

export const useUtang = (jatuhTempoSaja: boolean) =>
  useQuery({
    queryKey: ['debts', 'daftar', jatuhTempoSaja],
    queryFn: () => api.getUtang(jatuhTempoSaja),
    placeholderData: keepPreviousData,
  })
export const useRingkasanUtang = () =>
  useQuery({ queryKey: ['debts', 'ringkasan'], queryFn: api.getRingkasan })
export const usePelunasan = (id: number) =>
  useQuery({ queryKey: ['debts', 'pelunasan', id], queryFn: () => api.getPelunasan(id) })
export const useLunasi = () =>
  useAksi(api.lunasi, {
    sukses: 'Pelunasan dicatat',
    segarkan: [['debts'], ['purchases'], ['dashboard']],
  })
