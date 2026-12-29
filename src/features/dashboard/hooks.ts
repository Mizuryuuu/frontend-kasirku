import { useQuery } from '@tanstack/react-query'
import { getDashboard } from './api'

export const useDashboard = (enabled = true) =>
  useQuery({ queryKey: ['dashboard'], queryFn: getDashboard, enabled, refetchInterval: 60_000 })
