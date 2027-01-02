import { http, post } from '@/lib/http'
import type { LoginRequest, LoginResponse } from './types'

export const login = (body: LoginRequest) => post<LoginResponse>('/api/auth/login', body)
/** Token dikirim langsung karena sesi lokal dihapus tanpa menunggu balasan server. */
export const logout = (token: string) =>
  http.post('/api/auth/logout', undefined, { headers: { Authorization: `Bearer ${token}` } })
