import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import { toast } from '@/lib/toast'
import * as api from './api'
import type { Produk } from './types'

const segarkan = [['products'], ['dashboard']]
// "Harga jual lebih kecil dari harga beli" dikirim server di dalam respons sukses.
const tampilkanPeringatan = (p: Produk) => {
  if (p.peringatan) toast.warning(p.peringatan)
}

export const useProduk = (q = '', aktifSaja = true) =>
  useQuery({
    queryKey: ['products', 'daftar', q, aktifSaja],
    queryFn: () => api.getProduk(q, aktifSaja),
    placeholderData: keepPreviousData,
    select: urutNama,
  })
const urutNama = (data: Produk[]) => [...data].sort((a, b) => a.nama.localeCompare(b.nama, 'id'))

export const useKonversi = (produkId: number | null) =>
  useQuery({
    queryKey: ['products', 'konversi', produkId],
    queryFn: () => api.getKonversi(produkId!),
    enabled: produkId != null,
  })

export const useCreateProduk = () =>
  useAksi(api.createProduk, { sukses: 'Produk ditambahkan', segarkan }, { onSuccess: tampilkanPeringatan })
export const useUpdateProduk = () => useAksi(api.updateProduk, { sukses: 'Produk disimpan', segarkan })
export const useUbahHarga = () =>
  useAksi(api.ubahHarga, { sukses: 'Harga diperbarui', segarkan }, { onSuccess: tampilkanPeringatan })
export const useSetAktifProduk = () =>
  useAksi(api.setAktif, { sukses: 'Status produk diperbarui', segarkan })
export const useCreateKonversi = () =>
  useAksi(api.createKonversi, { sukses: 'Konversi ditambahkan', segarkan: [['products', 'konversi']] })
