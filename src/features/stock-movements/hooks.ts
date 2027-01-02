import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as api from './api'
import type { FilterMutasi } from './types'

export const useMutasi = (filter: FilterMutasi, halaman: number) =>
  useQuery({
    queryKey: ['stock-movements', filter, halaman],
    queryFn: () => api.getMutasi(filter, halaman),
    placeholderData: keepPreviousData,
    // Stok berubah dari banyak modul, jadi selalu dimuat ulang saat halaman dibuka.
    staleTime: 0,
  })
