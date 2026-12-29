import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/Button'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { Card, Page, Peringatan, Pil } from '@/components/Page'
import { pesanError, statusOf } from '@/lib/errors'
import { angka, bulat2, rupiah, tanggal, tanggalJam } from '@/lib/format'
import { useCreateRetur, useLookup } from '../hooks'
import { KONDISI, PENYELESAIAN, type Kondisi, type Penyelesaian, type TransaksiRetur } from '../types'

export function NewReturnPage() {
  const lookup = useLookup()
  const [nomor, setNomor] = useState('')
  const [error, setError] = useState('')

  function cari(e: FormEvent) {
    e.preventDefault()
    if (!nomor.trim()) return setError('Nomor struk wajib diisi')
    lookup.mutate(nomor.trim().toUpperCase())
  }

  return (
    <Page judul="Buat retur" keterangan="Cari transaksi asal dari nomor di struk">
      <div className="max-w-3xl space-y-4">
        <Card className="p-4">
          <form noValidate onSubmit={cari} className="flex items-start gap-2">
            <Field
              label="Nomor struk"
              className="flex-1"
              error={error || (lookup.isError ? pesanError(lookup.error) : undefined)}
              bantuan="Contoh: TRX20261228-0001"
            >
              <Input
                autoFocus
                autoComplete="off"
                value={nomor}
                onChange={(e) => {
                  setNomor(e.target.value)
                  setError('')
                  if (lookup.isError) lookup.reset()
                }}
              />
            </Field>
            <Button type="submit" varian="gelap" loading={lookup.isPending} className="mt-[22px]">
              Cari
            </Button>
          </form>
        </Card>
        {lookup.data && <FormRetur key={`${lookup.data.transaksiId}-${lookup.submittedAt}`} trx={lookup.data} />}
      </div>
    </Page>
  )
}

/** Alasan retur ditolak, disusun dari data karena server hanya mengirim boolean. */
function alasanTidakBisa(t: TransaksiRetur): string | null {
  if (!t.masihBisaDiretur) {
    if (t.status === 'SELESAI') return `Batas retur sudah lewat pada ${tanggal(t.batasRetur)}.`
    if (t.status === 'MENUNGGU_VOID') return 'Transaksi ini sedang menunggu persetujuan void.'
    if (t.status === 'VOID') return 'Transaksi ini sudah di-void.'
    return 'Transaksi ini belum selesai dibayar.'
  }
  return t.items.every((i) => i.sisa <= 0) ? 'Semua barang di transaksi ini sudah diretur.' : null
}

function FormRetur({ trx }: { trx: TransaksiRetur }) {
  const navigate = useNavigate()
  const kirim = useCreateRetur()
  const [jumlah, setJumlah] = useState<Record<number, string>>({})
  const [kondisi, setKondisi] = useState<Record<number, Kondisi>>({})
  const [penyelesaian, setPenyelesaian] = useState<Penyelesaian>('REFUND')
  const [alasan, setAlasan] = useState('')
  const [dicoba, setDicoba] = useState(false)

  const ditolak = alasanTidakBisa(trx)
  const errorJumlah = (id: number, sisa: number) => {
    const s = jumlah[id]?.trim()
    if (!s || s === '0') return undefined
    if (!/^\d+$/.test(s)) return 'Isi angka bulat'
    return Number(s) > sisa ? `Maksimal ${sisa}` : undefined
  }
  const dipilih = trx.items.filter((i) => Number(jumlah[i.detailTransaksiId]) > 0)
  const adaError = trx.items.some((i) => errorJumlah(i.detailTransaksiId, i.sisa))
  const nilai = adaError
    ? null
    : bulat2(dipilih.reduce((n, i) => n + Number(jumlah[i.detailTransaksiId]) * i.hargaSaatTransaksi, 0))

  function simpan(e: FormEvent) {
    e.preventDefault()
    setDicoba(true)
    if (adaError || !dipilih.length || !alasan.trim() || kirim.isPending) return
    kirim.mutate(
      {
        transaksiId: trx.transaksiId,
        alasan: alasan.trim(),
        penyelesaian,
        items: dipilih.map((i) => ({
          detailTransaksiId: i.detailTransaksiId,
          jumlahRetur: Number(jumlah[i.detailTransaksiId]),
          kondisiBarang: kondisi[i.detailTransaksiId] ?? 'LAYAK_JUAL',
        })),
      },
      { onSuccess: () => navigate('/retur') },
    )
  }

  return (
    <Card>
      <div className="border-b border-line px-4 py-3">
        <h2 className="font-bold">{trx.nomorTransaksi}</h2>
        <p className="text-xs text-muted">
          {tanggalJam(trx.tanggal)}, batas retur {tanggal(trx.batasRetur)}
        </p>
      </div>
      {ditolak && (
        <div className="px-4 pt-4">
          <Peringatan nada="bad">Tidak bisa diretur. {ditolak}</Peringatan>
        </div>
      )}
      <form noValidate onSubmit={simpan}>
        <fieldset disabled={!!ditolak} className="disabled:opacity-60">
          <legend className="sr-only">Barang yang diretur</legend>
          <ul className="divide-y divide-line">
            {trx.items.map((i) => (
              <li
                key={i.detailTransaksiId}
                className="grid items-start gap-3 px-4 py-3 sm:grid-cols-[1fr_7rem_10rem]"
              >
                <div>
                  <p className="font-semibold">{i.produk}</p>
                  <p className="text-xs text-muted">
                    Dibeli {angka(i.jumlah)} {i.satuan}, sudah diretur {angka(i.sudahDiretur)}, sisa{' '}
                    <b>{angka(i.sisa)}</b>
                  </p>
                  <p className="text-xs text-muted">
                    {rupiah(i.hargaSaatTransaksi)} per {i.satuan}
                  </p>
                </div>
                <Field label="Jumlah retur" error={errorJumlah(i.detailTransaksiId, i.sisa)}>
                  <Input
                    inputMode="numeric"
                    placeholder="0"
                    disabled={i.sisa <= 0}
                    value={jumlah[i.detailTransaksiId] ?? ''}
                    onChange={(e) => setJumlah({ ...jumlah, [i.detailTransaksiId]: e.target.value })}
                  />
                </Field>
                <Field label="Kondisi barang">
                  <Select
                    disabled={i.sisa <= 0}
                    value={kondisi[i.detailTransaksiId] ?? 'LAYAK_JUAL'}
                    onChange={(e) =>
                      setKondisi({ ...kondisi, [i.detailTransaksiId]: e.target.value as Kondisi })
                    }
                  >
                    {Object.entries(KONDISI).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </Select>
                </Field>
              </li>
            ))}
          </ul>
          <div className="space-y-4 border-t border-line p-4">
            {dicoba && !dipilih.length && !ditolak && (
              <Peringatan nada="bad">Isi jumlah retur minimal untuk satu barang.</Peringatan>
            )}
            <div>
              <p className="mb-1.5 text-xs font-semibold">Penyelesaian</p>
              <Pil
                label="Penyelesaian"
                nilai={penyelesaian}
                onPilih={setPenyelesaian}
                pilihan={Object.entries(PENYELESAIAN).map(([k, v]) => ({ nilai: k as Penyelesaian, teks: v }))}
              />
              {penyelesaian === 'REFUND' && (
                <p className="mt-1.5 text-xs text-muted">
                  Setelah disetujui dan diselesaikan, refund tercatat sebagai kas keluar di shift Anda.
                </p>
              )}
            </div>
            <Field label="Alasan" wajib error={dicoba && !alasan.trim() ? 'Alasan wajib diisi' : undefined}>
              <Textarea
                maxLength={255}
                placeholder="Contoh: kemasan sobek"
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
              />
            </Field>
            {kirim.isError && statusOf(kirim.error) === 400 && (
              <Peringatan nada="bad">{pesanError(kirim.error)}</Peringatan>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                <span className="text-muted">Perkiraan nilai retur </span>
                <span className="text-lg font-extrabold tabular-nums">{nilai == null ? '-' : rupiah(nilai)}</span>
              </p>
              <Button type="submit" varian="utama" loading={kirim.isPending}>
                Ajukan retur
              </Button>
            </div>
          </div>
        </fieldset>
      </form>
    </Card>
  )
}
