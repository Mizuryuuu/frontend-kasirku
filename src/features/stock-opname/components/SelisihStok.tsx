import clsx from 'clsx'
import { bertanda } from '@/lib/format'

export function SelisihStok({ nilai, satuan }: { nilai: number; satuan: string }) {
  return (
    <span className={clsx('font-bold tabular-nums', nilai < 0 ? 'text-bad' : nilai > 0 && 'text-ok')}>
      {bertanda(nilai)} {satuan}
    </span>
  )
}
