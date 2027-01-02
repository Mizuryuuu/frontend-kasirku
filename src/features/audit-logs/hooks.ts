import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as api from './api'
import type { FilterAudit } from './types'

export const useAudit = (filter: FilterAudit, halaman: number) =>
  useQuery({
    queryKey: ['audit-logs', 'daftar', filter, halaman],
    queryFn: () => api.getAudit(filter, halaman),
    placeholderData: keepPreviousData,
    // Hampir semua aksi di aplikasi menambah catatan baru.
    staleTime: 0,
  })
export const useAksiAudit = () =>
  useQuery({ queryKey: ['audit-logs', 'aksi'], queryFn: api.getAksi, staleTime: Infinity })
