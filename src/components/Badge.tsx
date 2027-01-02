import clsx from 'clsx'
import { Ban, CircleCheck, CircleDashed, CircleX, Clock } from 'lucide-react'
import type { ReactNode } from 'react'

export type Nada = 'ok' | 'tunggu' | 'bahaya' | 'netral' | 'aksen'

const NADA: Record<Nada, string> = {
  ok: 'bg-ok-soft text-ok',
  tunggu: 'bg-warn-soft text-warn',
  bahaya: 'bg-bad-soft text-bad',
  netral: 'bg-sand text-muted',
  aksen: 'bg-caramel-soft text-caramel-dark',
}

export function Badge({ nada = 'netral', children }: { nada?: Nada; children: ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        NADA[nada],
      )}
    >
      {children}
    </span>
  )
}

// Semua status dari enum backend. Ikon menyertai warna (PRD Bagian 9, aksesibilitas).
const STATUS: Record<string, [string, Nada, typeof Clock]> = {
  DRAFT: ['Draft', 'netral', CircleDashed],
  DITAHAN: ['Ditahan', 'netral', CircleDashed],
  SELESAI: ['Selesai', 'ok', CircleCheck],
  MENUNGGU_VOID: ['Menunggu void', 'tunggu', Clock],
  VOID: ['Void', 'bahaya', Ban],
  MENUNGGU_PERSETUJUAN: ['Menunggu persetujuan', 'tunggu', Clock],
  DISETUJUI: ['Disetujui', 'ok', CircleCheck],
  DITOLAK: ['Ditolak', 'bahaya', CircleX],
  MENUNGGU: ['Menunggu', 'tunggu', Clock],
  KEDALUWARSA: ['Kedaluwarsa', 'netral', Ban],
  DICATAT: ['Menunggu verifikasi', 'tunggu', Clock],
  DIVERIFIKASI: ['Diverifikasi', 'ok', CircleCheck],
  LUNAS: ['Lunas', 'ok', CircleCheck],
  BELUM_LUNAS: ['Belum lunas', 'tunggu', Clock],
  BERHASIL: ['Berhasil', 'ok', CircleCheck],
  DIBATALKAN: ['Dibatalkan', 'bahaya', CircleX],
  DIBUKA: ['Terbuka', 'ok', CircleDashed],
  DITUTUP: ['Ditutup', 'netral', CircleCheck],
  TERLAMBAT: ['Terlambat', 'bahaya', Clock],
  AKTIF: ['Aktif', 'ok', CircleCheck],
  NONAKTIF: ['Nonaktif', 'netral', Ban],
}

/** Status menunggu punya beberapa nama di backend, jadi dikenali dari awalannya. */
export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="text-muted">-</span>
  const [label, nada, Ikon] = STATUS[status] ??
    (status.startsWith('MENUNGGU') ? STATUS.MENUNGGU : undefined) ?? [status, 'netral', CircleDashed]
  return (
    <Badge nada={nada}>
      <Ikon className="size-3" aria-hidden />
      {label}
    </Badge>
  )
}
