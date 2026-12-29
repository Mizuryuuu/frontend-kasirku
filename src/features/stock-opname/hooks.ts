import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { StatusOpname } from './types'

export const useOpname = (status?: StatusOpname) =>
  useQuery({ queryKey: ['opnames', status], queryFn: () => api.getOpname(status) })
export const useAjukanOpname = () =>
  useAksi(api.ajukan, {
    sukses: 'Opname diajukan, menunggu persetujuan',
    segarkan: [['opnames'], ['dashboard']],
  })
export const usePutuskanOpname = () =>
  useAksi(api.putuskan, {
    sukses: 'Keputusan opname disimpan',
    segarkan: [['opnames'], ['products'], ['dashboard']],
  })
