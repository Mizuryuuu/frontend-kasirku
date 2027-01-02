import { statusOf } from '@/lib/errors'
import { get, post } from '@/lib/http'
import type { ArahKas, Kas, KasRequest, Shift } from './types'

/** Server membalas 400 atau 404 bila tidak ada shift terbuka; di sini itu keadaan normal, bukan error. */
export const getShiftAktif = (): Promise<Shift | null> =>
  get<Shift>('/api/shifts/current').then((s) => s || null).catch((err) => {
    if ([400, 404].includes(statusOf(err) ?? 0)) return null
    throw err
  })
export const bukaShift = (modalDihitung: number) =>
  post<Shift>('/api/shifts/open', { modalDihitung })
export const tutupShift = (kasAktual: number) => post<Shift>('/api/shifts/close', { kasAktual })
/** Dicatat sebagai pengajuan; kas baru berubah setelah Admin menyetujui. */
export const ajukanKas = ({ arah, ...body }: KasRequest & { arah: ArahKas }) =>
  post<Kas>(`/api/shifts/${arah}`, body)
export const getRiwayatShift = () => get<Shift[]>('/api/shifts')
export const getShift = (id: number) => get<Shift>(`/api/shifts/${id}`)
export const getKas = (id: number, arah: ArahKas) => get<Kas[]>(`/api/shifts/${id}/${arah}`)
