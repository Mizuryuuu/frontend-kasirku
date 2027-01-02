import { useState, type FormEvent } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable } from '@/components/DataTable'
import { Field, Input } from '@/components/Field'
import { Card, CardHeader, Page, Peringatan, Rincian } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Muat } from '@/components/State'
import { Selisih } from '@/features/shift/components/Selisih'
import { rupiah, tanggal } from '@/lib/format'
import { useModal, usePratinjau, useRiwayatModal, useSetor, useSetoran, useSimpanModal } from '../hooks'
import type { ModalHarian, PratinjauSetoran } from '../types'

const kosong = (teks: string) => <p className="px-4 py-6 text-center text-muted">{teks}</p>

export function CashPage() {
  const modal = useModal()
  const hariIni = usePratinjau()
  const [tglSetoran, setTglSetoran] = useState<string>()
  const pratinjau = usePratinjau(tglSetoran)
  const riwayatModal = useRiwayatModal()
  const setoran = useSetoran()
  return (
    <Page judul="Kas harian" keterangan="Modal untuk kasir dan setoran di akhir hari">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader judul="Modal hari ini" keterangan="Uang awal di laci untuk shift pertama" />
          <Muat query={modal}>
            {(m) => (
              <FormModal
                key={`${m.tanggal}-${m.jumlah}`}
                m={m}
                terkunci={!!hariIni.data?.shift.length}
              />
            )}
          </Muat>
        </Card>
        <Card>
          <CardHeader judul="Setoran" keterangan="Uang kas yang diterima dari kasir di akhir hari" />
          <div className="px-4 pt-4">
            <Field label="Tanggal" bantuan="Pilih tanggal lain bila ada hari yang belum disetor">
              <Input
                type="date"
                max={hariIni.data?.tanggal}
                value={tglSetoran ?? hariIni.data?.tanggal ?? ''}
                onChange={(e) => setTglSetoran(e.target.value || undefined)}
              />
            </Field>
          </div>
          <Muat query={pratinjau}>{(p) => <FormSetoran key={p.tanggal} p={p} />}</Muat>
        </Card>
        <Card>
          <CardHeader judul="Riwayat modal" />
          <Muat query={riwayatModal}>
            {(data) => (
              <DataTable
                data={data}
                perHalaman={7}
                kunci={(m) => m.tanggal}
                kosong={kosong('Belum ada modal yang dicatat.')}
                kolom={[
                  { judul: 'Tanggal', isi: (m) => tanggal(m.tanggal) },
                  { judul: 'Dicatat oleh', isi: (m) => m.dicatatOleh ?? '-' },
                  { judul: 'Modal', kanan: true, isi: (m) => <b>{rupiah(m.jumlah)}</b> },
                ]}
              />
            )}
          </Muat>
        </Card>
        <Card>
          <CardHeader judul="Riwayat setoran" />
          <Muat query={setoran}>
            {(data) => (
              <DataTable
                data={data}
                perHalaman={7}
                kunci={(s) => s.id}
                kosong={kosong('Belum ada setoran.')}
                kolom={[
                  {
                    judul: 'Tanggal',
                    isi: (s) => (
                      <>
                        {tanggal(s.tanggal)}
                        <span className="block text-xs text-muted">
                          {[s.diterimaOleh, s.catatan].filter(Boolean).join(', ')}
                        </span>
                      </>
                    ),
                  },
                  { judul: 'Seharusnya', kanan: true, isi: (s) => rupiah(s.jumlahSeharusnya) },
                  { judul: 'Diterima', kanan: true, isi: (s) => <b>{rupiah(s.jumlahDiterima)}</b> },
                  { judul: 'Selisih', kanan: true, isi: (s) => <Selisih nilai={s.selisih} /> },
                ]}
              />
            )}
          </Muat>
        </Card>
      </div>
    </Page>
  )
}

function FormModal({ m, terkunci }: { m: ModalHarian; terkunci: boolean }) {
  const simpan = useSimpanModal()
  const [jumlah, setJumlah] = useState(m.jumlah ?? m.saranJumlah)
  const [error, setError] = useState('')
  function kirim(e: FormEvent) {
    e.preventDefault()
    if (jumlah == null) return setError('Modal wajib diisi')
    simpan.mutate(jumlah)
  }
  return (
    <form noValidate onSubmit={kirim} className="space-y-4 p-4">
      {m.sudahDicatat ? (
        <Peringatan nada="ok">
          Sudah dicatat {rupiah(m.jumlah)} oleh {m.dicatatOleh}
        </Peringatan>
      ) : (
        <Peringatan>Modal hari ini belum dicatat.</Peringatan>
      )}
      <Field
        label="Jumlah modal"
        wajib
        error={error}
        bantuan={terkunci ? 'Shift hari ini sudah dibuka, jadi modal tidak bisa diubah' : undefined}
      >
        <RupiahInput
          disabled={terkunci}
          value={jumlah}
          onChange={(v) => {
            setJumlah(v)
            setError('')
          }}
        />
      </Field>
      <Button
        type="submit"
        varian="utama"
        loading={simpan.isPending}
        disabled={terkunci || (m.sudahDicatat && jumlah === m.jumlah)}
      >
        {m.sudahDicatat ? 'Ubah modal' : 'Simpan modal'}
      </Button>
    </form>
  )
}

function FormSetoran({ p }: { p: PratinjauSetoran }) {
  const setor = useSetor()
  const [diterima, setDiterima] = useState<number | null>(null)
  const [catatan, setCatatan] = useState('')
  const [error, setError] = useState('')
  const [yakin, setYakin] = useState(false)
  return (
    <div className="space-y-4 p-4">
      {p.siapDisetor ? (
        <Rincian data={[['Jumlah seharusnya', rupiah(p.jumlahSeharusnya)]]} />
      ) : (
        <Peringatan>{p.alasanBelumSiap ?? 'Setoran belum bisa dicatat.'}</Peringatan>
      )}
      {p.shift.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {p.shift.map((s) => (
            <li key={s.shiftId} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <span className="min-w-0">
                <span className="font-semibold break-words">{s.kasir}</span>
                <span className="block text-xs text-muted">
                  Kas aktual {rupiah(s.kasAktual)}
                  {s.selisih != null && (
                    <>
                      , selisih <Selisih nilai={s.selisih} />
                    </>
                  )}
                </span>
              </span>
              <StatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      )}
      {p.siapDisetor && (
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (diterima == null) return setError('Jumlah diterima wajib diisi')
            setYakin(true)
          }}
        >
          <Field label="Jumlah diterima" wajib error={error} bantuan="Hitung uang yang diserahkan kasir">
            <RupiahInput
              value={diterima}
              onChange={(v) => {
                setDiterima(v)
                setError('')
              }}
            />
          </Field>
          <Field label="Catatan">
            <Input maxLength={255} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </Field>
          <Button type="submit" varian="utama">
            Catat setoran
          </Button>
        </form>
      )}
      {yakin && diterima != null && (
        <ConfirmDialog
          judul="Catat setoran?"
          tombol="Catat setoran"
          varian="utama"
          loading={setor.isPending}
          onTutup={() => setYakin(false)}
          onKonfirmasi={() => 
            setor.mutate(
              { tanggal: p.tanggal, jumlahDiterima: diterima, catatan: catatan.trim() || undefined },
              { onSettled: () => setYakin(false) },
            )
          }
        >
          <p>
            Uang diterima <b>{rupiah(diterima)}</b>, seharusnya <b>{rupiah(p.jumlahSeharusnya)}</b>. Semua shift pada {tanggal(p.tanggal)} menjadi
            terverifikasi, dan shift baru untuk tanggal itu tidak bisa dibuka lagi.
          </p>
        </ConfirmDialog>
      )}
    </div>
  )
}
