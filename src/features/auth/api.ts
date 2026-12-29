import { post } from '@/lib/http'
import type { LoginRequest, LoginResponse } from './types'

export const login = (body: LoginRequest) => post<LoginResponse>('/api/auth/login', body)
