import { del, get, patch, post } from '@/lib/http'
import type { ItemRequest, Transaksi } from './types'

const URL = '/api/transactions'

export const getTransaksi = (id: number) => get<Transaksi>(`${URL}/${id}`)
export const getRiwayat = () => get<Transaksi[]>(URL)
export const getDitahan = () => get<Transaksi[]>(`${URL}/held`)
export const buatTransaksi = () => post<Transaksi>(URL)

/**
 * Baris yang baru ditambah bisa datang tanpa id (server menyusun respons sebelum menyimpannya),
 * padahal id dibutuhkan untuk menghapus baris. Bila begitu, detail dibaca ulang.
 */
export const tambahItem = async (id: number, body: ItemRequest) => {
  const t = await post<Transaksi>(`${URL}/${id}/items`, body)
  return t.items.some((i) => i.id == null) ? getTransaksi(id) : t
}
export const hapusItem = (id: number, detailId: number) =>
  del<Transaksi>(`${URL}/${id}/items/${detailId}`)
export const ubahDiskon = (id: number, diskon: number) =>
  patch<Transaksi>(`${URL}/${id}/discount`, { diskon })
export const tahan = (id: number) => post<Transaksi>(`${URL}/${id}/hold`)
export const panggil = (id: number) => post<Transaksi>(`${URL}/${id}/recall`)
export const ajukanVoid = ({ id, alasan }: { id: number; alasan: string }) =>
  post<Transaksi>(`${URL}/${id}/void-request`, { alasan })
