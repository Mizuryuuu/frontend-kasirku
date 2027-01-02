import type { UseQueryResult } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Card, Page, Pil, Rincian } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { usePengajuanKas, usePutuskanKas } from '@/features/cash/hooks'
import { useDashboard } from '@/features/dashboard/hooks'
import { DaftarItem } from '@/features/pos/components/DaftarItem'
import { IsiRetur } from '@/features/returns/components/IsiRetur'
import { DetailPembelian } from '@/features/purchases/components/DetailPembelian'
import { useMenungguVerifikasi, useVerifikasi } from '@/features/purchases/hooks'
import { usePutuskanRetur, useSemuaRetur } from '@/features/returns/hooks'
import { PENYELESAIAN } from '@/features/returns/types'
import { usePenyesuaian, usePutuskanPenyesuaian } from '@/features/stock-adjustments/hooks'
import { KATEGORI_PENYESUAIAN } from '@/features/stock-adjustments/types'
import { SelisihStok } from '@/features/stock-opname/components/SelisihStok'
import { useOpname, usePutuskanOpname } from '@/features/stock-opname/hooks'
import { angka, rupiah, tanggalJam } from '@/lib/format'
import { useMenungguVoid, usePutuskanVoid } from '../hooks'
import type { Keputusan, TabPersetujuan } from '../types'

const TAB: TabPersetujuan[] = ['void', 'retur', 'opname', 'penyesuaian', 'pembelian', 'kas']

export function ApprovalsPage() {
  const [params, setParams] = useSearchParams()
  const jumlah = useDashboard().data?.menungguPersetujuan
  const t = params.get('tab')
  const tab = TAB.find((x) => x === t) ?? 'void'
  return (
    <Page judul="Persetujuan" keterangan="Tindakan kasir yang menunggu keputusan Anda">
      <div className="mb-4">
        <Pil
          label="Jenis persetujuan"
          nilai={tab}
          onPilih={(v) => setParams({ tab: v }, { replace: true })}
          pilihan={[
            { nilai: 'void', teks: 'Void', jumlah: jumlah?.voidTransaksi },
            { nilai: 'retur', teks: 'Retur', jumlah: jumlah?.retur },
            { nilai: 'opname', teks: 'Stock opname', jumlah: jumlah?.stockOpname },
            { nilai: 'penyesuaian', teks: 'Penyesuaian', jumlah: jumlah?.penyesuaianStok },
            { nilai: 'pembelian', teks: 'Pembelian', jumlah: jumlah?.pembelian },
            { nilai: 'kas', teks: 'Kas', jumlah: jumlah?.kas },
          ]}
        />
      </div>
      {tab === 'void' && <TabVoid />}
      {tab === 'retur' && <TabRetur />}
      {tab === 'opname' && <TabOpname />}
      {tab === 'penyesuaian' && <TabPenyesuaian />}
      {tab === 'pembelian' && <TabPembelian />}
      {tab === 'kas' && <TabKas />}
    </Page>
  )
}

interface DaftarProps<T> {
  query: UseQueryResult<T[], Error>
  putuskan: {
    isPending: boolean
    mutate: (v: Keputusan & { data: T }, opsi: { onSettled: () => void; onError: () => void }) => void
  }
  judul: (x: T) => string
  waktu: (x: T) => string
  akibat: (x: T) => string
  isi: (x: T) => ReactNode
  /** Diisi bila id saja tidak unik di dalam daftar. */
  kunci?: (x: T) => string
}

function DaftarPersetujuan<T extends { id: number }>(p: DaftarProps<T>) {
  const [pilih, setPilih] = useState<{ data: T; setuju: boolean } | null>(null)
  const tutup = () => setPilih(null)
  return (
    <>
      <Muat query={p.query}>
        {(data) =>
          data.length ? (
            <ul className="grid items-start gap-4 lg:grid-cols-2">
              {data.map((x) => (
                <li key={p.kunci?.(x) ?? x.id}>
                  <Card>
                    <div className="border-b border-line px-4 py-3">
                      <h2 className="font-bold">{p.judul(x)}</h2>
                      <p className="text-xs text-muted">{tanggalJam(p.waktu(x))}</p>
                    </div>
                    <div className="space-y-4 p-4">{p.isi(x)}</div>
                    <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
                      <Button className="text-bad" onClick={() => setPilih({ data: x, setuju: false })}>
                        Tolak
                      </Button>
                      <Button varian="sukses" onClick={() => setPilih({ data: x, setuju: true })}>
                        Setujui
                      </Button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <Card>
              <Kosong judul="Tidak ada yang menunggu" ikon={CircleCheck}>
                Pengajuan baru dari kasir akan muncul di sini.
              </Kosong>
            </Card>
          )
        }
      </Muat>
      {pilih && (
        <ConfirmDialog
          judul={pilih.setuju ? 'Setujui pengajuan?' : 'Tolak pengajuan?'}
          tombol={pilih.setuju ? 'Setujui' : 'Tolak'}
          varian={pilih.setuju ? 'sukses' : 'bahaya'}
          loading={p.putuskan.isPending}
          catatan={{ label: 'Catatan', placeholder: 'Opsional, dibaca oleh kasir' }}
          onTutup={tutup}
          onKonfirmasi={(catatan) =>
            p.putuskan.mutate(
              { id: pilih.data.id, setuju: pilih.setuju, catatan, data: pilih.data },
              // Bila gagal, mungkin sudah diputuskan Admin lain: muat ulang daftarnya.
              { onSettled: tutup, onError: () => void p.query.refetch() },
            )
          }
        >
          <p className="font-semibold">{p.judul(pilih.data)}</p>
          <p>{pilih.setuju ? p.akibat(pilih.data) : 'Tidak ada perubahan pada stok maupun kas.'}</p>
        </ConfirmDialog>
      )}
    </>
  )
}

const Alasan = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl bg-warn-soft px-3.5 py-2.5 text-warn">
    <span className="text-xs">Alasan</span>
    <span className="block font-semibold break-words">{children}</span>
  </p>
)

function TabVoid() {
  return (
    <DaftarPersetujuan
      query={useMenungguVoid()}
      putuskan={usePutuskanVoid()}
      judul={(t) => t.nomorTransaksi}
      waktu={(t) => t.tanggal}
      akibat={(t) => `Transaksi ${rupiah(t.totalNeto)} dibatalkan, stok kembali, dan pembayarannya dibatalkan.`}
      isi={(t) => (
        <>
          <Rincian
            data={[
              ['Kasir', t.kasir],
              ['Total', rupiah(t.totalNeto)],
            ]}
          />
          <Alasan>{t.alasanVoid}</Alasan>
          <DaftarItem transaksi={t} />
        </>
      )}
    />
  )
}

function TabRetur() {
  return (
    <DaftarPersetujuan
      query={useSemuaRetur('MENUNGGU_PERSETUJUAN')}
      putuskan={usePutuskanRetur()}
      judul={(r) => r.nomorRetur}
      waktu={(r) => r.tanggal}
      akibat={(r) =>
        `Kasir dapat menyelesaikan retur senilai ${rupiah(r.totalNilai)}. Stok dan kas berubah saat retur diselesaikan.`
      }
      isi={(r) => (
        <>
          <Rincian
            data={[
              ['Kasir', r.kasir],
              ['Transaksi asal', r.nomorTransaksi],
              ['Penyelesaian', PENYELESAIAN[r.penyelesaian]],
            ]}
          />
          <Alasan>{r.alasan}</Alasan>
          <IsiRetur retur={r} />
        </>
      )}
    />
  )
}

function TabOpname() {
  return (
    <DaftarPersetujuan
      query={useOpname('MENUNGGU_PERSETUJUAN')}
      putuskan={usePutuskanOpname()}
      judul={(o) => o.produk}
      waktu={(o) => o.tanggal}
      akibat={(o) =>
        `Stok berubah dari ${angka(o.stokSaatIni)} menjadi ${angka(o.stokSaatIni + o.selisih)} ${o.satuan}.`
      }
      isi={(o) => (
        <>
          <Rincian
            data={[
              ['Diajukan oleh', o.diajukanOleh],
              ['Stok sistem', `${angka(o.stokSistem)} ${o.satuan}`],
              ['Stok fisik', `${angka(o.stokFisik)} ${o.satuan}`],
              ['Selisih', <SelisihStok key="s" nilai={o.selisih} satuan={o.satuan} />],
              ['Stok saat ini', `${angka(o.stokSaatIni)} ${o.satuan}`],
            ]}
          />
          <Alasan>{o.alasan}</Alasan>
        </>
      )}
    />
  )
}

function TabPenyesuaian() {
  return (
    <DaftarPersetujuan
      query={usePenyesuaian('MENUNGGU_PERSETUJUAN')}
      putuskan={usePutuskanPenyesuaian()}
      judul={(p) => p.produk}
      waktu={(p) => p.tanggal}
      akibat={(p) =>
        `Stok berkurang dari ${angka(p.stokSaatIni)} menjadi ${angka(p.stokSaatIni - p.jumlah)} ${p.satuan}.`
      }
      isi={(p) => (
        <>
          <Rincian
            data={[
              ['Diajukan oleh', p.diajukanOleh],
              ['Kategori', KATEGORI_PENYESUAIAN[p.kategori] ?? p.kategori],
              ['Jumlah', <SelisihStok key="j" nilai={-p.jumlah} satuan={p.satuan} />],
              ['Stok saat ini', `${angka(p.stokSaatIni)} ${p.satuan}`],
            ]}
          />
          <Alasan>{p.keterangan}</Alasan>
        </>
      )}
    />
  )
}

function TabPembelian() {
  return (
    <DaftarPersetujuan
      query={useMenungguVerifikasi()}
      putuskan={useVerifikasi()}
      judul={(p) => `Faktur ${p.nomorFaktur}`}
      waktu={(p) => p.tanggal}
      akibat={(p) =>
        `Stok bertambah sesuai daftar barang. ${
          p.termin === 'TUNAI' ? 'Pembelian tercatat lunas.' : `Utang ke ${p.supplier} bertambah ${rupiah(p.total)}.`
        }`
      }
      isi={(p) => <DetailPembelian p={p} />}
    />
  )
}

function TabKas() {
  return (
    <DaftarPersetujuan
      query={usePengajuanKas('MENUNGGU')}
      putuskan={usePutuskanKas()}
      kunci={(k) => `${k.jenis}-${k.id}`}
      judul={(k) => `${k.jenis === 'MASUK' ? 'Kas masuk' : 'Kas keluar'} ${rupiah(k.jumlah)}`}
      waktu={(k) => k.waktu}
      akibat={(k) => `Kas laci shift ${k.jenis === 'MASUK' ? 'bertambah' : 'berkurang'} ${rupiah(k.jumlah)}.`}
      isi={(k) => (
        <>
          {k.kasir && <Rincian data={[['Kasir', k.kasir]]} />}
          <Alasan>{k.keterangan}</Alasan>
        </>
      )}
    />
  )
}
