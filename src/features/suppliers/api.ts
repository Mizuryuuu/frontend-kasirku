import { get, patch, post, put } from '@/lib/http'
import type { ProdukSupplier, Supplier, SupplierRequest } from './types'

export const getSupplier = (aktifSaja: boolean) => get<Supplier[]>('/api/suppliers', { aktifSaja })
export const createSupplier = (body: SupplierRequest) => post<Supplier>('/api/suppliers', body)
export const updateSupplier = ({ id, ...body }: SupplierRequest & { id: number }) =>
  put<Supplier>(`/api/suppliers/${id}`, body)
export const setAktif = ({ id, aktif }: { id: number; aktif: boolean }) =>
  patch<Supplier>(`/api/suppliers/${id}/aktif`, undefined, { value: aktif })
export const getProdukSupplier = (id: number) =>
  get<ProdukSupplier[]>(`/api/suppliers/${id}/products`)
