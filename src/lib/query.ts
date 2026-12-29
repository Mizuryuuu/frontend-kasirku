import {
  MutationCache,
  QueryClient,
  useMutation,
  type QueryKey,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { pesanError, statusOf } from './errors'
import { toast } from './toast'

interface MetaMutasi extends Record<string, unknown> {
  sukses?: string
  segarkan?: QueryKey[]
  /** Error ditampilkan sendiri oleh pemanggil, jadi tidak perlu toast. */
  senyap?: boolean
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: MetaMutasi
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Error 4xx tidak akan berubah bila dicoba ulang.
      retry: (n, err) => n < 1 && (statusOf(err) ?? 500) >= 500,
    },
    mutations: { networkMode: 'always' },
  },
  mutationCache: new MutationCache({
    onSuccess: (_d, _v, _c, m) => {
      const meta = m.meta
      meta?.segarkan?.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))
      if (meta?.sukses) toast.success(meta.sukses)
    },
    onError: (err, _v, _c, m) => tanganiError(err, m.meta?.senyap),
  }),
})

/** Perilaku error yang seragam untuk semua aksi (PRD Bagian 7.3). */
export function tanganiError(err: unknown, senyap = false) {
  const status = statusOf(err)
  if (status === 401) return // sudah ditangani interceptor
  if (!senyap) toast.error(pesanError(err))
  // 409: data berubah oleh pengguna lain, muat ulang semuanya.
  if (status === 409) void queryClient.invalidateQueries()
}

/** Mutation dengan toast sukses, toast error, dan penyegaran cache yang seragam. */
export function useAksi<TData, TVar = void>(
  fn: (v: TVar) => Promise<TData>,
  meta: MetaMutasi = {},
  opsi: Omit<UseMutationOptions<TData, Error, TVar>, 'mutationFn' | 'meta'> = {},
) {
  return useMutation<TData, Error, TVar>({ mutationFn: fn, meta, ...opsi })
}
