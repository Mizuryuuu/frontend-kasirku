import type { Role } from '@/lib/session'

export interface User {
  id: number
  nama: string
  username: string
  noWhatsApp: string | null
  aktif: boolean
  role: Role
}

export interface UserRequest {
  nama: string
  username: string
  password: string
  noWhatsApp: string
  role: Role
}

export type UserUpdateRequest = Pick<User, 'nama' | 'noWhatsApp' | 'aktif'>
