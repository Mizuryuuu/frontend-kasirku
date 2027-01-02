import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { StatusPenyesuaian } from './types'

export const usePenyesuaian = (status?: StatusPenyesuaian) =>
  useQuery({ queryKey: ['adjustments', 'daftar', status], queryFn: () => api.getPenyesuaian(status) })
export const useKategoriPenyesuaian = () =>
  useQuery({ queryKey: ['adjustments', 'kategori'], queryFn: api.getKategori, staleTime: Infinity })
export const useAjukanPenyesuaian = () =>
  useAksi(api.ajukan, {
    sukses: 'Penyesuaian diajukan, menunggu persetujuan',
    segarkan: [['adjustments'], ['dashboard']],
  })
export const usePutuskanPenyesuaian = () =>
  useAksi(api.putuskan, {
    sukses: 'Keputusan penyesuaian disimpan',
    segarkan: [['adjustments'], ['products'], ['dashboard'], ['stock-movements']],
  })
