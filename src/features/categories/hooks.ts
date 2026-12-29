import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

export const useKategori = () => useQuery({ queryKey: ['categories'], queryFn: api.getKategori })
export const useCreateKategori = () =>
  useAksi(api.createKategori, { sukses: 'Kategori ditambahkan', segarkan: [['categories']] })
export const useUpdateKategori = () =>
  useAksi(api.updateKategori, {
    sukses: 'Kategori disimpan',
    segarkan: [['categories'], ['products']],
  })
