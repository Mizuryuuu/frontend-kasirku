import { useState } from 'react'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Select } from '@/components/Field'
import { Card, Page } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useProduk } from '@/features/products/hooks'
import { SelisihStok } from '@/features/stock-opname/components/SelisihStok'
import { angka, tanggalJam } from '@/lib/format'
import { useMutasi } from '../hooks'
import { JENIS_MUTASI, type FilterMutasi } from '../types'

export function StockMovementsPage() {
  const [filter, setFilter] = useState<FilterMutasi>({})
  const [halaman, setHalaman] = useState(0)
  const produk = useProduk('', false)
  const mutasi = useMutasi(filter, halaman)
  const terbalik = !!filter.dari && !!filter.sampai && filter.dari > filter.sampai
  const adaFilter = Object.values(filter).some(Boolean)
  const ganti = (f: FilterMutasi) => {
    setFilter(f)
    setHalaman(0)
  }
  const ubah = (p: FilterMutasi) => ganti({ ...filter, ...p })

  return (
    <Page judul="Mutasi stok" keterangan="Riwayat setiap perubahan stok">
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_10rem_10rem_auto] lg:items-end">
          <Field label="Produk">
            <Select
              value={filter.produkId ?? ''}
              onChange={(e) => ubah({ produkId: Number(e.target.value) || undefined })}
            >
              <option value="">Semua produk</option>
              {produk.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Jenis">
            <Select value={filter.jenis ?? ''} onChange={(e) => ubah({ jenis: e.target.value || undefined })}>
              <option value="">Semua jenis</option>
              {Object.entries(JENIS_MUTASI).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Dari tanggal">
            <Input
              type="date"
              value={filter.dari ?? ''}
              onChange={(e) => ubah({ dari: e.target.value || undefined })}
            />
          </Field>
          <Field label="Sampai tanggal">
            <Input
              type="date"
              value={filter.sampai ?? ''}
              onChange={(e) => ubah({ sampai: e.target.value || undefined })}
            />
          </Field>
          <Button disabled={!adaFilter} onClick={() => ganti({})}>
            Hapus filter
          </Button>
          {terbalik && (
            <p className="text-xs font-medium text-bad sm:col-span-full">
              Tanggal awal lebih besar dari tanggal akhir.
            </p>
          )}
        </div>
        <Muat query={mutasi}>
          {(hal) => (
            <DataTable
              data={hal.data}
              server={{ info: hal, onPindah: setHalaman }}
              kunci={(m) => m.id}
              kosong={
                <Kosong judul="Tidak ada mutasi">
                  {adaFilter ? 'Tidak ada yang cocok dengan filter.' : 'Perubahan stok akan muncul di sini.'}
                </Kosong>
              }
              kolom={[
                { judul: 'Waktu', isi: (m) => tanggalJam(m.waktu) },
                { judul: 'Produk', isi: (m) => <span className="font-semibold">{m.produk}</span> },
                {
                  judul: 'Jenis',
                  isi: (m) => (
                    <>
                      {JENIS_MUTASI[m.jenis] ?? m.jenis}
                      <span className="block text-xs text-muted">{m.keterangan}</span>
                    </>
                  ),
                },
                {
                  judul: 'Perubahan',
                  kanan: true,
                  isi: (m) => <SelisihStok nilai={m.perubahan} satuan={m.satuan} />,
                },
                { judul: 'Sebelum', kanan: true, isi: (m) => angka(m.stokSebelum) },
                { judul: 'Sesudah', kanan: true, isi: (m) => <b>{angka(m.stokSesudah)}</b> },
                {
                  judul: 'Referensi',
                  isi: (m) => (
                    <>
                      {m.referensi ?? '-'}
                      <span className="block text-xs text-muted">{m.dicatatOleh}</span>
                    </>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
    </Page>
  )
}
