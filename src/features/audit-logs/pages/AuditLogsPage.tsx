import { useState } from 'react'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input, Select } from '@/components/Field'
import { Card, Page } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { useUsers } from '@/features/users/hooks'
import { tanggalJam } from '@/lib/format'
import { useAksiAudit, useAudit } from '../hooks'
import { namaAksi, type FilterAudit } from '../types'

export function AuditLogsPage() {
  const [filter, setFilter] = useState<FilterAudit>({})
  const [halaman, setHalaman] = useState(0)
  const pengguna = useUsers()
  const aksi = useAksiAudit()
  const audit = useAudit(filter, halaman)
  const terbalik = !!filter.dari && !!filter.sampai && filter.dari > filter.sampai
  const adaFilter = Object.values(filter).some(Boolean)
  const ganti = (f: FilterAudit) => {
    setFilter(f)
    setHalaman(0)
  }
  const ubah = (p: FilterAudit) => ganti({ ...filter, ...p })

  return (
    <Page judul="Audit log" keterangan="Aktivitas pengguna, terbaru di atas">
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_10rem_10rem_auto] lg:items-end">
          <Field label="Pengguna">
            <Select
              value={filter.pengguna ?? ''}
              onChange={(e) => ubah({ pengguna: e.target.value || undefined })}
            >
              <option value="">Semua pengguna</option>
              {pengguna.data?.map((u) => (
                <option key={u.id} value={u.username}>
                  {u.nama} ({u.username})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Aktivitas">
            <Select value={filter.aksi ?? ''} onChange={(e) => ubah({ aksi: e.target.value || undefined })}>
              <option value="">Semua aktivitas</option>
              {aksi.data?.map((a) => (
                <option key={a} value={a}>
                  {namaAksi(a)}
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
        <Muat query={audit}>
          {(hal) => (
            <DataTable
              data={hal.data}
              server={{ info: hal, onPindah: setHalaman }}
              kunci={(a) => a.id}
              kosong={<Kosong judul="Tidak ada aktivitas">Coba ubah filternya.</Kosong>}
              kolom={[
                { judul: 'Waktu', isi: (a) => tanggalJam(a.waktu) },
                { judul: 'Pengguna', isi: (a) => <span className="font-semibold">{a.pengguna}</span> },
                {
                  judul: 'Role',
                  isi: (a) => (
                    <Badge nada={a.peran === 'ADMIN' ? 'aksen' : 'netral'}>
                      {a.peran.charAt(0) + a.peran.slice(1).toLowerCase()}
                    </Badge>
                  ),
                },
                { judul: 'Aktivitas', isi: (a) => namaAksi(a.aksi) },
                { judul: 'Keterangan', isi: (a) => a.keterangan ?? '-' },
              ]}
            />
          )}
        </Muat>
      </Card>
    </Page>
  )
}
