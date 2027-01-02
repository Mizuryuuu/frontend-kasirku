import {
  ArrowLeftRight,
  Banknote,
  Building2,
  ClipboardCheck,
  Clock,
  History,
  LayoutDashboard,
  Package,
  PackageMinus,
  PackagePlus,
  Receipt,
  ScrollText,
  ShieldCheck,
  ShoppingBasket,
  Tags,
  Undo2,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface ItemMenu {
  ke: string
  teks: string
  ikon: LucideIcon
}

export const MENU_KASIR: ItemMenu[] = [
  { ke: '/pos', teks: 'Kasir', ikon: ShoppingBasket },
  { ke: '/shift', teks: 'Shift', ikon: Clock },
  { ke: '/transaksi', teks: 'Transaksi', ikon: Receipt },
  { ke: '/retur', teks: 'Retur', ikon: Undo2 },
  { ke: '/pembelian', teks: 'Pembelian', ikon: PackagePlus },
  { ke: '/opname', teks: 'Opname', ikon: ClipboardCheck },
  { ke: '/penyesuaian', teks: 'Penyesuaian', ikon: PackageMinus },
  { ke: '/produk', teks: 'Produk', ikon: Package },
]

export const MENU_ADMIN: { judul: string; isi: ItemMenu[] }[] = [
  {
    judul: 'Pantauan',
    isi: [
      { ke: '/dashboard', teks: 'Dashboard', ikon: LayoutDashboard },
      { ke: '/persetujuan', teks: 'Persetujuan', ikon: ShieldCheck },
      { ke: '/kas', teks: 'Kas harian', ikon: Banknote },
      { ke: '/riwayat-shift', teks: 'Riwayat shift', ikon: History },
      { ke: '/retur', teks: 'Retur', ikon: Undo2 },
    ],
  },
  {
    judul: 'Barang',
    isi: [
      { ke: '/produk', teks: 'Produk', ikon: Package },
      { ke: '/kategori', teks: 'Kategori & satuan', ikon: Tags },
      { ke: '/opname', teks: 'Stock opname', ikon: ClipboardCheck },
      { ke: '/penyesuaian', teks: 'Penyesuaian stok', ikon: PackageMinus },
      { ke: '/mutasi-stok', teks: 'Mutasi stok', ikon: ArrowLeftRight },
    ],
  },
  {
    judul: 'Pembelian',
    isi: [
      { ke: '/pembelian', teks: 'Pembelian', ikon: PackagePlus },
      { ke: '/supplier', teks: 'Supplier', ikon: Building2 },
      { ke: '/utang', teks: 'Utang', ikon: Wallet },
    ],
  },
  {
    judul: 'Pengaturan',
    isi: [
      { ke: '/pengguna', teks: 'Pengguna', ikon: Users },
      { ke: '/audit-log', teks: 'Audit log', ikon: ScrollText },
    ],
  },
]
