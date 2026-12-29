import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

export const useMenungguVoid = () =>
  useQuery({ queryKey: ['transactions', 'menunggu-void'], queryFn: api.getMenungguVoid })
export const usePutuskanVoid = () =>
  useAksi(api.putuskanVoid, {
    sukses: 'Keputusan void disimpan',
    segarkan: [['transactions'], ['products'], ['dashboard'], ['shift']],
  })
