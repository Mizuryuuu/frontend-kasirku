import type { Halaman } from '@/lib/amplop'
import { get } from '@/lib/http'
import type { AuditLog, FilterAudit } from './types'

export const getAudit = (filter: FilterAudit, halaman: number) =>
  get<Halaman<AuditLog>>('/api/audit-logs', { ...filter, halaman, ukuran: 20 })
export const getAksi = () => get<string[]>('/api/audit-logs/actions')
