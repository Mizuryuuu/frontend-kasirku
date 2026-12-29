import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

export const useSatuan = () => useQuery({ queryKey: ['units'], queryFn: api.getSatuan })
export const useCreateSatuan = () =>
  useAksi(api.createSatuan, { sukses: 'Satuan ditambahkan', segarkan: [['units']] })
