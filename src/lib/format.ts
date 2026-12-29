const angkaId = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

export const angka = (n: number) => angkaId.format(n)

const sen = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 10500 menjadi "Rp 10.500". */
export function rupiah(n: number | null | undefined): string {
  if (n == null) return '-'
  return `${n < 0 ? '-' : ''}Rp ${(Number.isInteger(n) ? angkaId : sen).format(Math.abs(n))}`
}

/** Selisih selalu memakai tanda supaya tidak hanya dibedakan lewat warna. */
export const bertanda = (n: number, f: (n: number) => string = angka) => (n > 0 ? `+${f(n)}` : f(n))

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

// Tanggal tanpa jam ("2026-12-28") dibaca new Date() sebagai UTC, jadi jamnya ditambahkan.
function parse(iso: string): Date {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso)
}

export function tanggal(iso: string | null | undefined): string {
  if (!iso) return '-'
  const d = parse(iso)
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

export function jam(iso: string): string {
  const d = parse(iso)
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
}

/** "28 Des 2026, 10.15" */
export function tanggalJam(iso: string | null | undefined): string {
  return iso ? `${tanggal(iso)}, ${jam(iso)}` : '-'
}

/** Pembulatan ke 2 desimal, menghindari sisa 0,0000001 pada penjumlahan uang. */
export const bulat2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

/** "10.500,5" menjadi 10500.5, kosong menjadi null. */
export function parseAngka(teks: string): number | null {
  const bersih = teks.replace(/[^\d,]/g, '').replace(',', '.').replace(/,/g, '')
  if (!bersih || bersih === '.') return null
  return bulat2(Number(bersih))
}

/** Memberi pemisah ribuan saat pengguna masih mengetik; koma sebagai desimal. */
export function formatKetikan(teks: string): string {
  const bersih = teks.replace(/[^\d,]/g, '')
  const [utuh, ...sisa] = bersih.split(',')
  const ribuan = utuh.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return sisa.length ? `${ribuan || '0'},${sisa.join('').slice(0, 2)}` : ribuan
}
