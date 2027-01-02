export type TabPersetujuan = 'void' | 'retur' | 'opname' | 'penyesuaian' | 'pembelian' | 'kas'

export interface Keputusan {
  id: number
  setuju: boolean
  catatan: string
}
