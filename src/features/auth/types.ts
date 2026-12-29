import type { Role } from '@/lib/session'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  tokenType: string
  username: string
  nama: string
  role: Role
  menu: string[]
}
