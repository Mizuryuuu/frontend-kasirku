import clsx from 'clsx'
import { ChevronRight, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Card, Page } from '@/components/Page'
import { Muat } from '@/components/State'
import { angka, jam, rupiah, tanggal, tanggalJam } from '@/lib/format'
import { useDashboard } from '../hooks'
import type { Dashboard } from '../types'

export function DashboardPage() {
  const dashboard = useDashboard()
  return (
    <Page
      judul="Dashboard"
      keterangan={
        dashboard.data
          ? `${tanggal(dashboard.data.tanggal)}, diperbarui ${jam(new Date(dashboard.dataUpdatedAt).toISOString())}`
          : undefined
      }
      aksi={
        <Button loading={dashboard.isFetching} onClick={() => void dashboard.refetch()}>
          {!dashboard.isFetching && <RefreshCw className="size-4" aria-hidden />} Segarkan
        </Button>
      }
    >
      <Muat query={dashboard}>{(d) => <Isi d={d} />}</Muat>
    </Page>
  )
}

function Isi({ d }: { d: Dashboard }) {
  const m = d.menungguPersetujuan
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="flex flex-col justify-between rounded-2xl bg-ink p-5 text-white lg:col-span-2">
        <h2 className="font-semibold text-white/80">Penjualan hari ini</h2>
        <p className="mt-3 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
          {rupiah(d.totalPenjualanHariIni)}
        </p>
        <p className="mt-3 text-white/80">dari {angka(d.jumlahTransaksiHariIni)} transaksi</p>
      </section>

      <Card>
        <Judul>Menunggu persetujuan</Judul>
        <ul className="p-2">
          <Antrean ke="/persetujuan?tab=void" teks="Void transaksi" n={m.voidTransaksi} />
          <Antrean ke="/persetujuan?tab=retur" teks="Retur" n={m.retur} />
          <Antrean ke="/persetujuan?tab=opname" teks="Stock opname" n={m.stockOpname} />
          <Antrean ke="/persetujuan?tab=penyesuaian" teks="Penyesuaian stok" n={m.penyesuaianStok} />
          <Antrean ke="/persetujuan?tab=pembelian" teks="Pembelian" n={m.pembelian} />
          <Antrean ke="/persetujuan?tab=kas" teks="Kas masuk & keluar" n={m.kas} />
          <Antrean ke="/kas" teks="Shift belum disetor" n={m.shiftBelumDiverifikasi} />
        </ul>
      </Card>

      <Card>
        <Judul>Shift aktif</Judul>
        {d.shiftAktif.length ? (
          <ul className="divide-y divide-line px-4">
            {d.shiftAktif.map((s) => (
              <li key={s.shiftId} className="py-3">
                <p className="font-semibold">{s.kasir}</p>
                <p className="text-xs text-muted">
                  Sejak {tanggalJam(s.waktuBuka)}, modal {rupiah(s.modalAwal)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-muted">Tidak ada kasir yang sedang bertugas.</p>
        )}
      </Card>

      <Card>
        <Judul ke="/produk">Stok menipis</Judul>
        {d.stokMenipis.length ? (
          <ul className="max-h-80 divide-y divide-line overflow-y-auto px-4">
            {d.stokMenipis.map((p) => (
              <li key={p.produkId} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 font-semibold break-words">{p.nama}</span>
                <Badge nada={p.stok === 0 ? 'bahaya' : 'tunggu'}>
                  {p.stok === 0 ? 'Habis' : `Sisa ${angka(p.stok)} ${p.satuan}`}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-muted">Semua produk di atas {angka(d.batasStokMenipis)}.</p>
        )}
      </Card>

      <Card>
        <Judul ke="/utang">Utang supplier</Judul>
        <dl className="space-y-3 p-4">
          <div>
            <dt className="text-xs text-muted">Total utang</dt>
            <dd className="text-xl font-extrabold tabular-nums">{rupiah(d.utang.totalUtang)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Lewat jatuh tempo</dt>
            <dd
              className={clsx(
                'text-xl font-extrabold tabular-nums',
                d.utang.jumlahJatuhTempo > 0 && 'text-bad',
              )}
            >
              {rupiah(d.utang.totalJatuhTempo)}
            </dd>
            {d.utang.jumlahJatuhTempo > 0 && (
              <Link to="/utang?filter=jatuh-tempo" className="text-xs font-semibold text-bad underline">
                {d.utang.jumlahJatuhTempo} tagihan perlu dibayar
              </Link>
            )}
          </div>
        </dl>
      </Card>
    </div>
  )
}

function Judul({ children, ke }: { children: ReactNode; ke?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line px-4 py-3">
      <h2 className="font-bold">{children}</h2>
      {ke && (
        <Link to={ke} className="text-xs font-semibold text-caramel-dark underline underline-offset-2">
          Lihat semua
        </Link>
      )}
    </div>
  )
}

function Antrean({ ke, teks, n }: { ke: string; teks: string; n: number }) {
  return (
    <li>
      <Link to={ke} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-sand">
        <span className="flex-1 font-semibold">{teks}</span>
        <Badge nada={n ? 'tunggu' : 'netral'}>{n}</Badge>
        <ChevronRight className="size-4 text-muted" aria-hidden />
      </Link>
    </li>
  )
}
