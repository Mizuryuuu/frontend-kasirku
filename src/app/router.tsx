import { lazy, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { AppLayout } from './AppLayout'
import { ForbiddenPage, KeBeranda, NotFoundPage, RequireAuth, RequireRole } from './guards'

// Halaman dimuat saat dibuka supaya muatan awal kecil.
const malas = <K extends string>(muat: () => Promise<Record<K, ComponentType>>, nama: K) => {
  const Halaman: ComponentType = lazy(() => muat().then((m) => ({ default: m[nama] as ComponentType })))
  return <Halaman />
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <KeBeranda /> },
          { path: '403', element: <ForbiddenPage /> },
          { path: 'profil', element: malas(() => import('@/features/profile/pages/ProfilePage'), 'ProfilePage') },
          { path: 'produk', element: malas(() => import('@/features/products/pages/ProductsPage'), 'ProductsPage') },
          { path: 'pembelian', element: malas(() => import('@/features/purchases/pages/PurchasesPage'), 'PurchasesPage') },
          { path: 'pembelian/baru', element: malas(() => import('@/features/purchases/pages/NewPurchasePage'), 'NewPurchasePage') },
          { path: 'retur', element: malas(() => import('@/features/returns/pages/ReturnsPage'), 'ReturnsPage') },
          { path: 'opname', element: malas(() => import('@/features/stock-opname/pages/StockOpnamePage'), 'StockOpnamePage') },
          { path: 'penyesuaian', element: malas(() => import('@/features/stock-adjustments/pages/StockAdjustmentsPage'), 'StockAdjustmentsPage') },
          {
            element: <RequireRole role="KASIR" />,
            children: [
              { path: 'shift', element: malas(() => import('@/features/shift/pages/ShiftPage'), 'ShiftPage') },
              { path: 'pos', element: malas(() => import('@/features/pos/pages/PosPage'), 'PosPage') },
              { path: 'transaksi', element: malas(() => import('@/features/pos/pages/TransactionsPage'), 'TransactionsPage') },
              { path: 'retur/baru', element: malas(() => import('@/features/returns/pages/NewReturnPage'), 'NewReturnPage') },
            ],
          },
          {
            element: <RequireRole role="ADMIN" />,
            children: [
              { path: 'dashboard', element: malas(() => import('@/features/dashboard/pages/DashboardPage'), 'DashboardPage') },
              { path: 'pengguna', element: malas(() => import('@/features/users/pages/UsersPage'), 'UsersPage') },
              { path: 'kategori', element: malas(() => import('@/features/categories/pages/CategoriesUnitsPage'), 'CategoriesUnitsPage') },
              { path: 'satuan', element: <Navigate to="/kategori" replace /> },
              { path: 'supplier', element: malas(() => import('@/features/suppliers/pages/SuppliersPage'), 'SuppliersPage') },
              { path: 'utang', element: malas(() => import('@/features/debts/pages/DebtsPage'), 'DebtsPage') },
              { path: 'persetujuan', element: malas(() => import('@/features/approvals/pages/ApprovalsPage'), 'ApprovalsPage') },
              { path: 'kas', element: malas(() => import('@/features/cash/pages/CashPage'), 'CashPage') },
              { path: 'mutasi-stok', element: malas(() => import('@/features/stock-movements/pages/StockMovementsPage'), 'StockMovementsPage') },
              { path: 'audit-log', element: malas(() => import('@/features/audit-logs/pages/AuditLogsPage'), 'AuditLogsPage') },
              { path: 'riwayat-shift', element: malas(() => import('@/features/shift/pages/ShiftHistoryPage'), 'ShiftHistoryPage') },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
