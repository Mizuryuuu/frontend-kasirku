import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { FilterPembelian } from './types'

const segarkan = [
  ['purchases'],
  ['products'],
  ['debts'],
  ['suppliers'],
  ['dashboard'],
  ['stock-movements'],
]

export const usePembelian = (filter: FilterPembelian) =>
  useQuery({
    queryKey: ['purchases', 'daftar', filter],
    queryFn: () => api.getPembelian(filter),
    placeholderData: keepPreviousData,
  })
export const useDetailPembelian = (id: number) =>
  useQuery({ queryKey: ['purchases', 'detail', id], queryFn: () => api.getDetailPembelian(id) })
export const useCreatePembelian = () =>
  useAksi(api.createPembelian, {
    sukses: 'Pembelian disimpan',
    segarkan,
  })

export const useMenungguVerifikasi = () =>
  useQuery({ queryKey: ['purchases', 'menunggu'], queryFn: api.getMenungguVerifikasi })
export const useVerifikasi = () =>
  useAksi(api.verifikasi, { sukses: 'Keputusan pembelian disimpan', segarkan })
