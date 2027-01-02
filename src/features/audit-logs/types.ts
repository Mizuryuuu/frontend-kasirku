export interface AuditLog {
  id: number
  waktu: string
  pengguna: string
  /** ADMIN, KASIR, atau SISTEM. */
  peran: string
  aksi: string
  entitas: string
  entitasId: string | null
  keterangan: string | null
}

export interface FilterAudit {
  pengguna?: string
  aksi?: string
  dari?: string
  sampai?: string
}

const SINGKATAN: Record<string, string> = { USER: 'pengguna' }

/** "PRODUK_UBAH_HARGA" menjadi "Produk ubah harga", jadi aksi baru dari server langsung terbaca. */
export function namaAksi(aksi: string): string {
  const teks = aksi
    .split('_')
    .map((k) => SINGKATAN[k] ?? k.toLowerCase())
    .join(' ')
  return teks.charAt(0).toUpperCase() + teks.slice(1)
}
