import { SearchX, ShieldX } from 'lucide-react'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { Kosong } from '@/components/State'
import { beranda, useSesi, useSesiOpsional } from '@/features/auth/hooks'
import type { Role } from '@/lib/session'

export function RequireAuth() {
  return useSesiOpsional() ? <Outlet /> : <Navigate to="/login" replace />
}

export function RequireRole({ role }: { role: Role }) {
  return useSesi().role === role ? <Outlet /> : <Navigate to="/403" replace />
}

export const KeBeranda = () => <Navigate to={beranda(useSesi().role)} replace />

const Kembali = () => (
  <Link
    to={beranda(useSesi().role)}
    className="mt-4 inline-flex h-10 items-center rounded-xl bg-caramel px-4 text-sm font-semibold text-white hover:bg-caramel-dark"
  >
    Kembali ke beranda
  </Link>
)

export const ForbiddenPage = () => (
  <Kosong judul="403: Anda tidak memiliki akses" ikon={ShieldX}>
    <p>Halaman ini hanya untuk peran lain. Hubungi Admin bila Anda membutuhkannya.</p>
    <Kembali />
  </Kosong>
)

export const NotFoundPage = () => (
  <Kosong judul="Halaman tidak ditemukan" ikon={SearchX}>
    <p>Periksa kembali alamatnya.</p>
    <Kembali />
  </Kosong>
)
