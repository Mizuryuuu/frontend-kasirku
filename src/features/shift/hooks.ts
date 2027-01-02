import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'
import type { ArahKas } from './types'

const segarkan = [['shift'], ['transactions']]

export const useShiftAktif = () =>
  useQuery({ queryKey: ['shift', 'aktif'], queryFn: api.getShiftAktif })
export const useBukaShift = () => useAksi(api.bukaShift, { sukses: 'Shift dibuka', segarkan })
export const useTutupShift = () => useAksi(api.tutupShift, { sukses: 'Shift ditutup', segarkan })
export const useAjukanKas = () =>
  useAksi(api.ajukanKas, {
    sukses: 'Pengajuan kas dikirim, menunggu persetujuan Admin',
    segarkan: [['shift'], ['cash']],
  })

export const useRiwayatShift = () =>
  useQuery({ queryKey: ['shift', 'riwayat'], queryFn: api.getRiwayatShift })
export const useShift = (id: number) =>
  useQuery({ queryKey: ['shift', 'detail', id], queryFn: () => api.getShift(id) })
export const useKas = (id: number, arah: ArahKas) =>
  useQuery({ queryKey: ['shift', 'kas', id, arah], queryFn: () => api.getKas(id, arah) })
