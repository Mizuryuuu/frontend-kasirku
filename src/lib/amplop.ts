export interface InfoHalaman {
  /** Dimulai dari 0. */
  halaman: number
  ukuran: number
  totalData: number
  totalHalaman: number
}

export interface Halaman<T> extends InfoHalaman {
  data: T[]
}

/**
 * Membuka format respons usulan PRD revisi 4.1: { success, message, data, pagination }.
 * Respons lama (data langsung) dikembalikan apa adanya, jadi keduanya bisa dipakai
 * selama backend beralih bertahap.
 */
export function bukaAmplop(isi: unknown): unknown {
  if (typeof isi !== 'object' || isi === null) return isi
  const a = isi as { success?: unknown; data?: unknown; pagination?: object | null }
  if (a.success !== true || !('data' in a)) return isi
  return a.pagination ? { data: a.data, ...a.pagination } : a.data
}
