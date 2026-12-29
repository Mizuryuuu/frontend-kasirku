import { get, patch, post, put } from '@/lib/http'
import type { User, UserRequest, UserUpdateRequest } from './types'

export const getUsers = () => get<User[]>('/api/users')
export const createUser = (body: UserRequest) => post<User>('/api/users', body)
export const updateUser = ({ id, ...body }: UserUpdateRequest & { id: number }) =>
  put<User>(`/api/users/${id}`, body)
export const resetPassword = ({ id, passwordBaru }: { id: number; passwordBaru: string }) =>
  patch<void>(`/api/users/${id}/reset-password`, { passwordBaru })
