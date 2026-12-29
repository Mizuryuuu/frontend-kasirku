import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Page, Pil, Rincian, Toolbar } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Kosong, Muat } from '@/components/State'
import { errorKolom, pesanError, statusOf } from '@/lib/errors'
import { rupiah, tanggal, tanggalJam } from '@/lib/format'
import { useLunasi, usePelunasan, useRingkasanUtang, useUtang } from '../hooks'
import type { Utang } from '../types'

export function DebtsPage() {
  const [params, setParams] = useSearchParams()
  const jatuhTempo = params.get('filter') === 'jatuh-tempo'
  const utang = useUtang(jatuhTempo)
  const ringkasan = useRingkasanUtang()
  const [dipilih, setDipilih] = useState<Utang | null>(null)

  return (
    <Page judul="Utang supplier" keterangan="Tagihan pembelian yang belum lunas">
      <div className="space-y-4">
        <Card>
          <h2 className="border-b border-line px-4 py-3 font-bold">Ringkasan per supplier</h2>
          <Muat query={ringkasan}>
            {(data) => (
              <DataTable
                data={data}
                perHalaman={5}
                kunci={(r) => r.supplierId}
                kosong={<p className="px-4 py-6 text-center text-muted">Tidak ada utang.</p>}
                kolom={[
                  { judul: 'Supplier', isi: (r) => <span className="font-semibold">{r.supplier}</span> },
                  { judul: 'Tagihan', kanan: true, isi: (r) => r.jumlahTagihan },
                  {
                    judul: 'Lewat jatuh tempo',
                    kanan: true,
                    isi: (r) => (
                      <span className={r.totalJatuhTempo > 0 ? 'font-semibold text-bad' : ''}>
                        {rupiah(r.totalJatuhTempo)}
                      </span>
                    ),
                  },
                  { judul: 'Total utang', kanan: true, isi: (r) => <b>{rupiah(r.totalUtang)}</b> },
                ]}
              />
            )}
          </Muat>
        </Card>
        <Card>
          <Toolbar>
            <Pil
              label="Filter tagihan"
              nilai={jatuhTempo ? 'jatuh-tempo' : ''}
              pilihan={[
                { nilai: '', teks: 'Semua tagihan' },
                { nilai: 'jatuh-tempo', teks: 'Lewat jatuh tempo' },
              ]}
              onPilih={(v) => setParams(v ? { filter: v } : {}, { replace: true })}
            />
          </Toolbar>
          <Muat query={utang}>
            {(data) => (
              <DataTable
                data={data}
                kunci={(u) => u.pembelianId}
                sorot={(u) => u.terlambat}
                kosong={
                  <Kosong judul={jatuhTempo ? 'Tidak ada yang terlambat' : 'Semua tagihan lunas'}>
                    Pembelian bertermin 14 atau 30 hari akan muncul di sini.
                  </Kosong>
                }
                kolom={[
                  {
                    judul: 'Faktur',
                    isi: (u) => (
                      <>
                        <span className="font-semibold">{u.nomorFaktur}</span>
                        <span className="block text-xs text-muted">{u.supplier}</span>
                      </>
                    ),
                  },
                  {
                    judul: 'Jatuh tempo',
                    isi: (u) => (
                      <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {tanggal(u.jatuhTempo)}
                        {u.terlambat && <Badge nada="bahaya">Terlambat {u.hariTerlambat} hari</Badge>}
                      </span>
                    ),
                  },
                  { judul: 'Total', kanan: true, isi: (u) => rupiah(u.total) },
                  { judul: 'Dibayar', kanan: true, isi: (u) => rupiah(u.totalDibayar) },
                  { judul: 'Sisa', kanan: true, isi: (u) => <b>{rupiah(u.sisaUtang)}</b> },
                  {
                    judul: 'Tindakan',
                    aksi: true,
                    isi: (u) => (
                      <Button ukuran="kecil" onClick={() => setDipilih(u)}>
                        Catat pelunasan
                      </Button>
                    ),
                  },
                ]}
              />
            )}
          </Muat>
        </Card>
      </div>
      {dipilih && <PelunasanDialog utang={dipilih} onTutup={() => setDipilih(null)} />}
    </Page>
  )
}

function PelunasanDialog({ utang, onTutup }: { utang: Utang; onTutup: () => void }) {
  const lunasi = useLunasi()
  const riwayat = usePelunasan(utang.pembelianId)
  const [jumlah, setJumlah] = useState<number | null>(null)
  const [catatan, setCatatan] = useState('')
  const [dicoba, setDicoba] = useState(false)

  const lebih = (jumlah ?? 0) > utang.sisaUtang
  const error = lebih
    ? `Melebihi sisa utang ${rupiah(utang.sisaUtang)}`
    : dicoba && !jumlah
      ? 'Jumlah harus lebih dari 0'
      : lunasi.isError && statusOf(lunasi.error) === 400
        ? (errorKolom(lunasi.error).jumlah ?? pesanError(lunasi.error))
        : undefined

  function kirim(e: FormEvent) {
    e.preventDefault()
    setDicoba(true)
    if (!jumlah || lebih || lunasi.isPending) return
    lunasi.mutate(
      { pembelianId: utang.pembelianId, jumlah, catatan: catatan.trim() },
      { onSuccess: onTutup },
    )
  }

  return (
    <Modal
      judul="Catat pelunasan"
      deskripsi={`${utang.nomorFaktur}, ${utang.supplier}`}
      onTutup={onTutup}
      terkunci={lunasi.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={lunasi.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-lunas" varian="utama" loading={lunasi.isPending}>
            Simpan pelunasan
          </Button>
        </>
      }
    >
      <Rincian
        data={[
          ['Total', rupiah(utang.total)],
          ['Sudah dibayar', rupiah(utang.totalDibayar)],
          ['Sisa utang', rupiah(utang.sisaUtang)],
        ]}
      />
      <form id="form-lunas" noValidate onSubmit={kirim} className="mt-5 space-y-4">
        <Field
          label="Jumlah dibayar"
          wajib
          error={error}
          bantuan="Tidak otomatis mengurangi kas laci. Bila memakai uang laci, Kasir mencatat kas keluar."
        >
          <RupiahInput
            autoFocus
            value={jumlah}
            onChange={(v) => {
              setJumlah(v)
              if (lunasi.isError) lunasi.reset()
            }}
          />
        </Field>
        <Button ukuran="kecil" onClick={() => setJumlah(utang.sisaUtang)}>
          Lunasi semua
        </Button>
        <Field label="Catatan (opsional)">
          <Input maxLength={255} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </Field>
      </form>
      <h3 className="mt-6 mb-2 font-bold">Riwayat pelunasan</h3>
      <Muat query={riwayat}>
        {(data) =>
          data.length ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {data.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="min-w-0">
                    {tanggalJam(p.tanggal)}
                    <span className="block text-xs break-words text-muted">
                      {[p.dicatatOleh, p.catatan].filter(Boolean).join(', ')}
                    </span>
                  </span>
                  <b className="shrink-0 tabular-nums">{rupiah(p.jumlah)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-sand px-4 py-3 text-muted">Belum ada pelunasan.</p>
          )
        }
      </Muat>
    </Modal>
  )
}
