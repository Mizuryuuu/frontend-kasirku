/** "3*8991234" berarti 3 buah dari kode 8991234; tanpa bintang berarti 1. */
export function bacaScan(teks: string): { jumlah: number; kode: string } | null {
  const bersih = teks.trim()
  if (!bersih) return null
  const m = bersih.match(/^(\d{1,4})\s*\*\s*(.+)$/)
  if (m && Number(m[1]) > 0) return { jumlah: Number(m[1]), kode: m[2] }
  return { jumlah: 1, kode: bersih }
}

/** Kolom pencarian boleh berisi "3*indomie"; yang dicari hanya "indomie". */
export const kataCari = (teks: string) => teks.replace(/^\s*\d{1,4}\s*\*\s*/, '').trim()
