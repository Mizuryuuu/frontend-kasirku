import * as Dialog from '@radix-ui/react-dialog'
import clsx from 'clsx'
import { CircleUserRound, Menu, Store, X } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Loading } from '@/components/State'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { beranda, useSesi } from '@/features/auth/hooks'
import { useDashboard } from '@/features/dashboard/hooks'
import { ErrorBoundary } from './ErrorBoundary'
import { MENU_ADMIN, MENU_KASIR } from './menu'

export function AppLayout() {
  return useSesi().role === 'ADMIN' ? <LayoutAdmin /> : <LayoutKasir />
}

function Isi() {
  // Key per rute: error di satu halaman hilang saat pindah halaman.
  const { pathname } = useLocation()
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  )
}

function Merek() {
  return (
    <Link to={beranda(useSesi().role)} className="flex items-center gap-2.5 rounded-xl">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-caramel-soft">
        <Store className="size-5" aria-hidden />
      </span>
      <span className="text-base font-extrabold tracking-tight">KasirKu</span>
    </Link>
  )
}

function TautanProfil({ className }: { className?: string }) {
  const { nama, role } = useSesi()
  return (
    <Link
      to="/profil"
      aria-label={`Profil ${nama}`}
      className={clsx('flex min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-sand', className)}
    >
      <CircleUserRound className="size-5 shrink-0 text-muted" aria-hidden />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-xs font-bold">{nama}</span>
        <span className="block text-xs text-muted">{role === 'ADMIN' ? 'Admin' : 'Kasir'}</span>
      </span>
    </Link>
  )
}

/** Menu di atas seperti referensi desain, supaya lebar layar terpakai untuk produk dan keranjang. */
function LayoutKasir() {
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b lg:gap-x-2 xl:gap-x-4 border-line bg-surface px-4 py-2.5">
        <Merek />
        <nav
          aria-label="Menu utama"
          className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:gap-0 xl:gap-1 lg:w-auto lg:flex-1 lg:justify-center"
        >
          {MENU_KASIR.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              className={({ isActive }) =>
                clsx(
                  'flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold lg:gap-1 lg:px-2 xl:gap-1.5 xl:px-3 xl:text-sm',
                  isActive ? 'bg-ink text-white' : 'hover:bg-sand',
                )
              }
            >
              <m.ikon className="size-4" aria-hidden />
              {m.teks}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <TautanProfil className="max-w-40 lg:max-w-32 xl:max-w-44" />
          <LogoutButton />
        </div>
      </header>
      <main className="min-h-0 flex-1 lg:overflow-y-auto">
        <Isi />
      </main>
    </div>
  )
}

function MenuAdmin({ onPilih }: { onPilih?: () => void }) {
  const m = useDashboard().data?.menungguPersetujuan
  const menunggu = m
    ? m.voidTransaksi + m.retur + m.stockOpname + m.penyesuaianStok + m.pembelian + m.kas
    : 0
  return (
    <nav aria-label="Menu utama" className="flex-1 space-y-3 overflow-y-auto px-3 py-1">
      {MENU_ADMIN.map((g) => (
        <div key={g.judul}>
          <p className="px-3 pb-1 text-xs text-muted">{g.judul}</p>
          {g.isi.map((i) => (
            <NavLink
              key={i.ke}
              to={i.ke}
              onClick={onPilih}
              className={({ isActive }) =>
                clsx(
                  'flex h-10 items-center gap-2.5 rounded-xl px-3 font-semibold lg:h-9',
                  isActive ? 'bg-ink text-white' : 'hover:bg-sand',
                )
              }
            >
              <i.ikon className="size-4" aria-hidden />
              <span className="flex-1">{i.teks}</span>
              {i.ke === '/persetujuan' && menunggu > 0 && (
                <span className="rounded-full bg-caramel px-2 py-0.5 text-xs text-white">
                  {menunggu}
                  <span className="sr-only"> menunggu</span>
                </span>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}

const KakiAdmin = () => (
  <div className="space-y-2 border-t border-line p-3">
    <TautanProfil />
    <LogoutButton className="w-full" />
  </div>
)

function LayoutAdmin() {
  const [buka, setBuka] = useState(false)
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
        <div className="px-5 py-4">
          <Merek />
        </div>
        <MenuAdmin />
        <KakiAdmin />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-2.5 lg:hidden">
        <Merek />
        <Dialog.Root open={buka} onOpenChange={setBuka}>
          <Dialog.Trigger className="rounded-xl p-2 hover:bg-sand" aria-label="Buka menu">
            <Menu className="size-5" />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col bg-surface focus:outline-none"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <Dialog.Title className="text-base font-bold">Menu</Dialog.Title>
                <Dialog.Close className="rounded-lg p-1.5 hover:bg-sand" aria-label="Tutup menu">
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              <MenuAdmin onPilih={() => setBuka(false)} />
              <div onClick={(e) => (e.target as HTMLElement).closest('a') && setBuka(false)}>
                <KakiAdmin />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>
      <main className="min-w-0">
        <Isi />
      </main>
    </div>
  )
}
