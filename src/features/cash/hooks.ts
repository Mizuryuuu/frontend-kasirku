import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { StatusKas } from './types'

const segarkan = [['cash'], ['shift'], ['dashboard']]

export const useModal = () => useQuery({ queryKey: ['cash', 'modal'], queryFn: api.getModal })
export const useRiwayatModal = () =>
  useQuery({ queryKey: ['cash', 'riwayat-modal'], queryFn: api.getRiwayatModal })
export const useSimpanModal = () =>
  useAksi(api.simpanModal, { sukses: 'Modal harian disimpan', segarkan })

/** Tanpa tanggal berarti hari ini menurut server. */
export const usePratinjau = (tanggal?: string) =>
  useQuery({ queryKey: ['cash', 'pratinjau', tanggal], queryFn: () => api.getPratinjau(tanggal) })
export const useSetoran = () => useQuery({ queryKey: ['cash', 'setoran'], queryFn: api.getSetoran })
export const useSetor = () => useAksi(api.setor, { sukses: 'Setoran dicatat', segarkan })

export const usePengajuanKas = (status?: StatusKas) =>
  useQuery({ queryKey: ['cash', 'pengajuan', status], queryFn: () => api.getPengajuan(status) })
export const usePengajuanSaya = () =>
  useQuery({
    queryKey: ['cash', 'pengajuan-saya'],
    queryFn: api.getPengajuanSaya,
    // Keputusan datang dari Admin di perangkat lain.
    refetchInterval: 30_000,
  })
export const usePutuskanKas = () =>
  useAksi(api.putuskan, { sukses: 'Keputusan kas disimpan', segarkan })
