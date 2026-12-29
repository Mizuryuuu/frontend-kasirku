import { get, patch, post, put } from '@/lib/http'
import type { HargaRequest, Konversi, Produk, ProdukRequest, ProdukUpdateRequest } from './types'

export const getProduk = (q: string, aktifSaja: boolean) =>
  get<Produk[]>('/api/products', { q: q || undefined, aktifSaja })
export const getProdukByBarcode = (kode: string) =>
  get<Produk>(`/api/products/barcode/${encodeURIComponent(kode)}`)
export const createProduk = (body: ProdukRequest) => post<Produk>('/api/products', body)
export const updateProduk = ({ id, ...body }: ProdukUpdateRequest & { id: number }) =>
  put<Produk>(`/api/products/${id}`, body)
export const ubahHarga = ({ id, ...body }: HargaRequest & { id: number }) =>
  patch<Produk>(`/api/products/${id}/harga`, body)
export const setAktif = ({ id, aktif }: { id: number; aktif: boolean }) =>
  patch<Produk>(`/api/products/${id}/aktif`, undefined, { value: aktif })
export const getKonversi = (id: number) => get<Konversi[]>(`/api/products/${id}/conversions`)
export const createKonversi = ({
  produkId,
  ...body
}: {
  produkId: number
  satuanId: number
  faktorKonversi: number
}) => post<Konversi>(`/api/products/${produkId}/conversions`, body)
