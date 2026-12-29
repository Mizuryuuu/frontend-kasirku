import { bertanda, formatKetikan, parseAngka, rupiah, tanggal, tanggalJam } from './format'

test('format rupiah', () => {
  expect(rupiah(10500)).toBe('Rp 10.500')
  expect(rupiah(2583.33)).toBe('Rp 2.583,33')
  expect(rupiah(5000.5)).toBe('Rp 5.000,50')
  expect(rupiah(-5000)).toBe('-Rp 5.000')
  expect(rupiah(null)).toBe('-')
  expect(bertanda(500, rupiah)).toBe('+Rp 500')
})

test('tanggal lokal tidak bergeser hari', () => {
  expect(tanggalJam('2026-12-28T10:15:00.123456')).toBe('28 Des 2026, 10.15')
  expect(tanggal('2026-12-28')).toBe('28 Des 2026')
})

test('ketikan uang dan hasil bacanya', () => {
  expect(formatKetikan('10500')).toBe('10.500')
  expect(formatKetikan('Rp 1.250.000')).toBe('1.250.000')
  expect(formatKetikan('007')).toBe('7')
  expect(formatKetikan('2583,337')).toBe('2.583,33')
  expect(parseAngka('2.583,33')).toBe(2583.33)
  expect(parseAngka('')).toBeNull()
  expect(parseAngka('0')).toBe(0)
})
