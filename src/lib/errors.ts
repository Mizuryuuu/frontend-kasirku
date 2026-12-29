import { AxiosError } from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

/** Bentuk error seragam dari backend (GlobalExceptionHandler). */
export interface ApiError {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  errors: Record<string, string> | null
}

export function statusOf(err: unknown): number | undefined {
  return err instanceof AxiosError ? err.response?.status : undefined
}

/** Pesan yang aman ditampilkan ke pengguna. Error 5xx tidak menampilkan detail teknis. */
export function pesanError(err: unknown): string {
  if (!(err instanceof AxiosError)) return 'Terjadi kesalahan. Silakan coba lagi.'
  if (!err.response) return 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.'
  if (err.response.status >= 500) return 'Server sedang bermasalah. Silakan coba lagi nanti.'
  const data = err.response.data as Partial<ApiError> | undefined
  return data?.message || 'Permintaan tidak dapat diproses.'
}

// Validasi bawaan Jakarta Validation berbahasa Inggris, jadi diterjemahkan di sini.
function terjemahkan(pesan: string): string {
  if (/must not be (blank|null|empty)/i.test(pesan)) return 'Wajib diisi'
  const ukuran = pesan.match(/size must be between (\d+) and/i)
  if (ukuran) return `Minimal ${ukuran[1]} karakter`
  const min = pesan.match(/must be greater than or equal to ([\d.]+)/i)
  if (min) return `Minimal ${min[1]}`
  return pesan
}

export function errorKolom(err: unknown): Record<string, string> {
  if (!(err instanceof AxiosError)) return {}
  const errors = (err.response?.data as Partial<ApiError> | undefined)?.errors
  if (!errors) return {}
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, terjemahkan(v)]))
}

/**
 * Memetakan error server ke kolom form. Aturan bisnis (mis. "Username sudah digunakan")
 * tidak membawa nama kolom, jadi dicocokkan lewat `polaPesan`.
 */
export function petakanErrorForm<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  polaPesan: Partial<Record<Path<T>, RegExp>> = {},
) {
  for (const [kolom, message] of Object.entries(errorKolom(err))) {
    setError(kolom as Path<T>, { type: 'server', message })
  }
  if (statusOf(err) !== 400) return
  const pesan = pesanError(err)
  for (const [kolom, pola] of Object.entries(polaPesan) as [Path<T>, RegExp][]) {
    if (pola.test(pesan)) setError(kolom, { type: 'server', message: pesan })
  }
}
