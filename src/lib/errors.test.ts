import { AxiosError, type AxiosResponse } from 'axios'
import { petakanErrorForm, pesanError } from './errors'

const err = (status: number, data: object) =>
  new AxiosError('x', undefined, undefined, undefined, { status, data } as AxiosResponse)

test('pesan error aman untuk pengguna', () => {
  expect(pesanError(err(400, { message: 'Shift sudah ditutup' }))).toBe('Shift sudah ditutup')
  expect(pesanError(err(500, { message: 'NullPointerException' }))).not.toMatch(/Null/)
  expect(pesanError(new AxiosError('Network Error'))).toMatch(/terhubung/)
})

test('error server dipetakan ke kolom', () => {
  const setError = vi.fn()
  petakanErrorForm(err(400, { message: 'Data tidak valid', errors: { nama: 'must not be blank' } }), setError)
  expect(setError).toHaveBeenCalledWith('nama', { type: 'server', message: 'Wajib diisi' })

  setError.mockClear()
  petakanErrorForm(err(400, { message: 'Password lama salah', errors: null }), setError, {
    passwordLama: /password lama/i,
  })
  expect(setError).toHaveBeenCalledWith('passwordLama', {
    type: 'server',
    message: 'Password lama salah',
  })
})
