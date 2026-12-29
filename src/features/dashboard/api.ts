import { get } from '@/lib/http'
import type { Dashboard } from './types'

export const getDashboard = () => get<Dashboard>('/api/dashboard')
