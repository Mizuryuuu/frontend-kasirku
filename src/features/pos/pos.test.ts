import type { Produk } from '@/features/products/types'
import { bacaJumlah, susunOpsi } from './components/ItemDialog'
import { bacaScan, kataCari } from './input'

test('membaca scan dan awalan jumlah', () => {
  expect(bacaScan(' 8991234 ')).toEqual({ jumlah: 1, kode: '8991234' })
  expect(bacaScan('3*8991234')).toEqual({ jumlah: 3, kode: '8991234' })
  expect(bacaScan('0*899')).toEqual({ jumlah: 1, kode: '0*899' })
  expect(bacaScan('  ')).toBeNull()
  expect(kataCari('3*indomie')).toBe('indomie')
})

const beras = { satuanDasar: 'gram', satuanDasarId: 5 } as Produk

test('berat kg dikirim sebagai gram bulat', () => {
  const opsi = susunOpsi(beras, [{ id: 1, satuanId: 9, satuan: 'kg', faktorKonversi: 1000 }])
  expect(opsi.map((o) => o.nama)).toEqual(['gram', 'kg'])
  const kg = opsi[1]
  expect(kg.satuanId).toBe(5)
  expect(bacaJumlah('0,25', kg)).toBe(250)
  expect(bacaJumlah('1.5', kg)).toBe(1500)
  expect(bacaJumlah('0,2505', kg)).toBeNull()
  expect(bacaJumlah('0', kg)).toBeNull()
})

test('satuan biasa hanya menerima bilangan bulat', () => {
  const opsi = susunOpsi({ satuanDasar: 'pcs', satuanDasarId: 1 } as Produk, [
    { id: 1, satuanId: 2, satuan: 'dus', faktorKonversi: 24 },
  ])
  expect(opsi).toHaveLength(2)
  expect(bacaJumlah('2', opsi[1])).toBe(2)
  expect(bacaJumlah('1,5', opsi[1])).toBeNull()
})
