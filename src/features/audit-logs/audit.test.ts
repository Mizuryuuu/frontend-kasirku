import { namaAksi } from './types'

test('kode aksi menjadi teks yang terbaca', () => {
  expect(namaAksi('LOGIN')).toBe('Login')
  expect(namaAksi('PRODUK_UBAH_HARGA')).toBe('Produk ubah harga')
  expect(namaAksi('USER_RESET_PASSWORD')).toBe('Pengguna reset password')
})
