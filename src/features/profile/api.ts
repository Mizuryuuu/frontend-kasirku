import type { User } from '@/features/users/types'
import { get, put } from '@/lib/http'
import type { ProfileUpdateRequest } from './types'

export const getProfile = () => get<User>('/api/profile')
export const updateProfile = (body: ProfileUpdateRequest) => put<User>('/api/profile', body)
