import { Badge } from '@/components/Badge'
import { bertanda, rupiah } from '@/lib/format'

/** Hijau bila pas, merah bila kurang, kuning bila lebih (FE-23). */
export function Selisih({ nilai }: { nilai: number | null }) {
  if (nilai == null) return <span className="text-muted">-</span>
  if (nilai === 0) return <Badge nada="ok">Pas</Badge>
  return (
    <Badge nada={nilai < 0 ? 'bahaya' : 'tunggu'}>
      {nilai < 0 ? 'Kurang' : 'Lebih'} {bertanda(nilai, rupiah)}
    </Badge>
  )
}
