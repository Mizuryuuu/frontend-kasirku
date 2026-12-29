import { get, post, put } from '@/lib/http'
import type { Kategori } from './types'

export const getKategori = () => get<Kategori[]>('/api/categories')
export const createKategori = (body: Omit<Kategori, 'id'>) => post<Kategori>('/api/categories', body)
export const updateKategori = ({ id, namaKategori }: Pick<Kategori, 'id' | 'namaKategori'>) =>
  put<Kategori>(`/api/categories/${id}`, { namaKategori })
