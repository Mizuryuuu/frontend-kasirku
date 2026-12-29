import { useDashboard } from '@/features/dashboard/hooks'
import { useSesi } from '@/features/auth/hooks'

/** Nilai bawaan `dashboard.stok-minimum` di backend; Kasir tidak punya akses ke /api/dashboard. */
export const BATAS_STOK_BAWAAN = 10

export function useBatasStok(): number {
  const admin = useSesi().role === 'ADMIN'
  return useDashboard(admin).data?.batasStokMenipis ?? BATAS_STOK_BAWAAN
}

/** Satuan dasar gram dapat diketik dalam kg, tetapi selalu dikirim sebagai gram bulat. */
export const satuanGram = (nama: string) => /^(g|gr|gram)$/i.test(nama.trim())
