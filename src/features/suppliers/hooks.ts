import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

const segarkan = [['suppliers']]

export const useSupplier = (aktifSaja = true) =>
  useQuery({
    queryKey: ['suppliers', 'daftar', aktifSaja],
    queryFn: () => api.getSupplier(aktifSaja),
    placeholderData: keepPreviousData,
  })
export const useProdukSupplier = (id: number) =>
  useQuery({ queryKey: ['suppliers', 'produk', id], queryFn: () => api.getProdukSupplier(id) })
export const useCreateSupplier = () =>
  useAksi(api.createSupplier, { sukses: 'Supplier ditambahkan', segarkan })
export const useUpdateSupplier = () =>
  useAksi(api.updateSupplier, { sukses: 'Supplier disimpan', segarkan })
export const useSetAktifSupplier = () =>
  useAksi(api.setAktif, { sukses: 'Status supplier diperbarui', segarkan })
