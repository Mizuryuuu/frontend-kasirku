import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { StatusRetur } from './types'

export const useLookup = () => useAksi(api.lookup, { senyap: true })
export const useCreateRetur = () =>
  useAksi(api.createRetur, { sukses: 'Retur diajukan ke Admin', segarkan: [['returns']] })
export const useReturSaya = () =>
  useQuery({ queryKey: ['returns', 'saya'], queryFn: api.getReturSaya })
export const useSelesaikanRetur = () =>
  useAksi(api.selesaikan, {
    sukses: 'Retur selesai',
    segarkan: [['returns'], ['shift'], ['products']],
  })
export const useSemuaRetur = (status?: StatusRetur) =>
  useQuery({ queryKey: ['returns', 'semua', status], queryFn: () => api.getRetur(status) })
export const useDetailRetur = (id: number) =>
  useQuery({ queryKey: ['returns', 'detail', id], queryFn: () => api.getDetailRetur(id) })
export const usePutuskanRetur = () =>
  useAksi(api.putuskan, {
    sukses: 'Keputusan retur disimpan',
    segarkan: [['returns'], ['dashboard']],
  })
