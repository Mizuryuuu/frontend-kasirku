import { bukaAmplop } from './amplop'

test('respons lama tidak diubah', () => {
  const halaman = { data: [1], halaman: 0, ukuran: 20, totalData: 1, totalHalaman: 1 }
  expect(bukaAmplop(halaman)).toBe(halaman)
  expect(bukaAmplop('')).toBe('')
  expect(bukaAmplop(null)).toBeNull()
  expect(bukaAmplop([1])).toEqual([1])
})

test('format baru dibuka menjadi isi data', () => {
  expect(bukaAmplop({ success: true, message: 'ok', data: { id: 1 } })).toEqual({ id: 1 })
  expect(bukaAmplop({ success: true, message: 'ok', data: null })).toBeNull()
})

test('format baru berhalaman menjadi bentuk Halaman', () => {
  const info = { halaman: 0, ukuran: 20, totalData: 1, totalHalaman: 1 }
  expect(bukaAmplop({ success: true, message: 'ok', data: [1], pagination: info })).toEqual({ data: [1], ...info })
})
