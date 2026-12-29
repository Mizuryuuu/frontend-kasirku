import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import * as api from './api'

const segarkan = [['users'], ['profile']]

export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: api.getUsers })
export const useCreateUser = () =>
  useAksi(api.createUser, { sukses: 'Pengguna ditambahkan', segarkan })
export const useUpdateUser = () =>
  useAksi(api.updateUser, { sukses: 'Data pengguna disimpan', segarkan })
export const useResetPassword = () =>
  useAksi(api.resetPassword, { sukses: 'Password berhasil direset' })
