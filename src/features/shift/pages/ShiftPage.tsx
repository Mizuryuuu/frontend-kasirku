import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { ArrowDownLeft, ArrowUpRight, LockKeyhole, ShoppingBasket } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Field, Input } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, Page, Peringatan } from '@/components/Page'
import { RupiahInput } from '@/components/RupiahInput'
import { Muat } from '@/components/State'
import { useDitahan } from '@/features/pos/hooks'
import { petakanErrorForm } from '@/lib/errors'
import { bertanda, rupiah, tanggalJam } from '@/lib/format'
import { PengajuanKasSaya } from '@/features/cash/components/PengajuanKasSaya'
import { SUMBER_MODAL } from '@/features/cash/types'
import { useAjukanKas, useBukaShift, useShiftAktif, useTutupShift } from '../hooks'
import { Selisih } from '../components/Selisih'
import type { ArahKas, Shift } from '../types'

export function ShiftPage() {
  const shift = useShiftAktif()
  const [hasil, setHasil] = useState<Shift | null>(null)
  if (hasil) return <Rekonsiliasi shift={hasil} onSelesai={() => setHasil(null)} />
  return (
    <Page judul="Shift" keterangan="Modal, kas laci, dan tutup shift">
      <Muat query={shift}>
        {(s) => (s ? <ShiftBerjalan shift={s} onDitutup={setHasil} /> : <FormBuka />)}
      </Muat>
    </Page>
  )
}

function FormBuka() {
  const buka = useBukaShift()
  const [modal, setModal] = useState<number | null>(null)
  const [error, setError] = useState('')
  function kirim(e: FormEvent) {
    e.preventDefault()
    if (modal == null) return setError('Modal awal wajib diisi, isi 0 jika laci kosong')
    buka.mutate(modal)
  }
  return (
    <Card className="max-w-md p-5">
      <h2 className="font-bold">Buka shift</h2>
      <p className="mt-0.5 mb-4 text-muted">Hitung uang di laci, lalu catat sebagai modal awal.</p>
      <form noValidate onSubmit={kirim} className="space-y-4">
        <Field label="Modal awal" wajib error={error}>
          <RupiahInput
            autoFocus
            value={modal}
            onChange={(v) => {
              setModal(v)
              setError('')
            }}
          />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {[100_000, 200_000, 300_000, 500_000].map((n) => (
            <Button
              key={n}
              ukuran="kecil"
              onClick={() => {
                setModal(n)
                setError('')
              }}
            >
              {rupiah(n)}
            </Button>
          ))}
        </div>
        <Button type="submit" varian="utama" ukuran="besar" className="w-full" loading={buka.isPending}>
          Buka shift
        </Button>
      </form>
    </Card>
  )
}

function Baris({ label, children, kuat }: { label: string; children: ReactNode; kuat?: boolean }) {
  return (
    <div
      className={clsx(
        'flex items-baseline justify-between gap-4 py-2.5',
        kuat ? 'text-base font-extrabold' : 'border-b border-line',
      )}
    >
      <dt className={kuat ? '' : 'text-muted'}>{label}</dt>
      <dd className={clsx('tabular-nums', !kuat && 'font-semibold')}>{children}</dd>
    </div>
  )
}

const RincianKas = ({ shift }: { shift: Shift }) => (
  <>
    {shift.sumberModal && (
      <Baris label="Sumber modal">{SUMBER_MODAL[shift.sumberModal] ?? shift.sumberModal}</Baris>
    )}
    {shift.modalDiharapkan != null && (
      <Baris label="Modal seharusnya">{rupiah(shift.modalDiharapkan)}</Baris>
    )}
    <Baris label="Modal awal dihitung">{rupiah(shift.modalAwal)}</Baris>
    {!!shift.selisihSerahTerima && (
      <Baris label="Selisih modal">
        <Selisih nilai={shift.selisihSerahTerima} />
      </Baris>
    )}
    {shift.totalTunai != null && (
      <Baris label="Penjualan tunai">{bertanda(shift.totalTunai, rupiah)}</Baris>
    )}
    <Baris label="Kas masuk">{bertanda(shift.totalKasMasuk, rupiah)}</Baris>
    <Baris label="Kas keluar">{shift.totalKasKeluar ? rupiah(-shift.totalKasKeluar) : rupiah(0)}</Baris>
  </>
)

function ShiftBerjalan({ shift, onDitutup }: { shift: Shift; onDitutup: (s: Shift) => void }) {
  const [dialog, setDialog] = useState<ArahKas | 'tutup' | null>(null)
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
      <Card className="p-5">
        <Peringatan nada="ok">Shift terbuka sejak {tanggalJam(shift.waktuBuka)}</Peringatan>
        <dl className="mt-3">
          <RincianKas shift={shift} />
        </dl>
        <p className="mt-3 text-xs text-muted">
          Penjualan tunai dan kas seharusnya baru terlihat setelah shift ditutup.
        </p>
      </Card>
      <div className="space-y-2 lg:row-span-2">
        <Link
          to="/pos"
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-caramel text-base font-semibold text-white hover:bg-caramel-dark"
        >
          <ShoppingBasket className="size-5" aria-hidden /> Mulai berjualan
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => setDialog('cash-in')}>
            <ArrowDownLeft className="size-4 text-ok" aria-hidden /> Kas masuk
          </Button>
          <Button onClick={() => setDialog('cash-out')}>
            <ArrowUpRight className="size-4 text-bad" aria-hidden /> Kas keluar
          </Button>
        </div>
        <Button className="w-full text-bad" onClick={() => setDialog('tutup')}>
          <LockKeyhole className="size-4" aria-hidden /> Tutup shift
        </Button>
      </div>
      <PengajuanKasSaya />
      {dialog === 'tutup' && (
        <TutupDialog
          menunggu={shift.pengajuanMenunggu ?? 0}
          onTutup={() => setDialog(null)}
          onDitutup={onDitutup}
        />
      )}
      {(dialog === 'cash-in' || dialog === 'cash-out') && (
        <KasDialog arah={dialog} onTutup={() => setDialog(null)} />
      )}
    </div>
  )
}

const skemaKas = z.object({
  jumlah: z
    .number()
    .nullable()
    .refine((v) => v != null && v > 0, 'Jumlah harus lebih dari 0'),
  keterangan: z.string().trim().min(1, 'Keterangan wajib diisi').max(255),
})

function KasDialog({ arah, onTutup }: { arah: ArahKas; onTutup: () => void }) {
  const masuk = arah === 'cash-in'
  const catat = useAjukanKas()
  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skemaKas),
    defaultValues: { jumlah: null, keterangan: '' },
  })
  return (
    <Modal
      judul={masuk ? 'Ajukan kas masuk' : 'Ajukan kas keluar'}
      deskripsi="Kas baru berubah setelah Admin menyetujui"
      lebar="sm"
      onTutup={onTutup}
      terkunci={catat.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={catat.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-kas" varian="utama" loading={catat.isPending}>
            Ajukan
          </Button>
        </>
      }
    >
      <form
        id="form-kas"
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit((v) =>
          catat.mutate(
            { arah, jumlah: v.jumlah!, keterangan: v.keterangan },
            { onSuccess: onTutup, onError: (err) => petakanErrorForm(err, setError) },
          ),
        )}
      >
        <Controller
          control={control}
          name="jumlah"
          render={({ field }) => (
            <Field label="Jumlah" wajib error={formState.errors.jumlah?.message}>
              <RupiahInput {...field} />
            </Field>
          )}
        />
        <Field
          label={masuk ? 'Sumber' : 'Keperluan'}
          wajib
          error={formState.errors.keterangan?.message}
          bantuan={masuk ? 'Contoh: tambahan uang receh' : 'Contoh: beli plastik'}
        >
          <Input {...register('keterangan')} />
        </Field>
      </form>
    </Modal>
  )
}

function TutupDialog({
  menunggu,
  onTutup,
  onDitutup,
}: {
  menunggu: number
  onTutup: () => void
  onDitutup: (s: Shift) => void
}) {
  const tutup = useTutupShift()
  const ditahan = useDitahan().data?.length ?? 0
  const [aktual, setAktual] = useState<number | null>(null)
  const [error, setError] = useState('')
  return (
    <ConfirmDialog
      judul="Tutup shift"
      tombol="Tutup shift"
      loading={tutup.isPending}
      onTutup={onTutup}
      onKonfirmasi={() => {
        if (aktual == null) return setError('Kas aktual wajib diisi')
        tutup.mutate(aktual, { onSuccess: onDitutup })
      }}
    >
      {ditahan > 0 && (
        <Peringatan>
          Ada {ditahan} transaksi yang masih ditahan. Transaksi itu tidak bisa dibayar lagi setelah
          shift ditutup, jadi selesaikan dulu bila pelanggan masih menunggu.
        </Peringatan>
      )}
      {menunggu > 0 && (
        <Peringatan>
          Ada {menunggu} pengajuan kas yang belum diputuskan Admin. Minta keputusannya dulu. Kalau shift
          ditutup sekarang, pengajuan itu kedaluwarsa dan tidak dihitung.
        </Peringatan>
      )}
      <p>Hitung semua uang di laci, lalu isi jumlahnya. Shift yang sudah ditutup tidak bisa dibuka lagi.</p>
      <Field label="Kas aktual" wajib error={error}>
        <RupiahInput
          value={aktual}
          onChange={(v) => {
            setAktual(v)
            setError('')
          }}
        />
      </Field>
    </ConfirmDialog>
  )
}

function Rekonsiliasi({ shift, onSelesai }: { shift: Shift; onSelesai: () => void }) {
  const { selisih } = shift
  return (
    <Page judul="Shift ditutup" keterangan={`${shift.kasir}, ${tanggalJam(shift.waktuTutup)}`}>
      <Card className="max-w-md p-5">
        {selisih != null && (
          <div
            className={clsx(
              'rounded-xl px-4 py-5 text-center',
              selisih === 0 && 'bg-ok-soft text-ok',
              selisih < 0 && 'bg-bad-soft text-bad',
              selisih > 0 && 'bg-warn-soft text-warn',
            )}
          >
            <p className="font-semibold">
              {selisih === 0 ? 'Kas pas' : selisih < 0 ? 'Kas kurang' : 'Kas lebih'}
            </p>
            <p className="text-3xl font-extrabold tabular-nums">{bertanda(selisih, rupiah)}</p>
          </div>
        )}
        <dl className="mt-3">
          <RincianKas shift={shift} />
          {shift.kasSeharusnya != null && (
            <Baris label="Kas seharusnya">{rupiah(shift.kasSeharusnya)}</Baris>
          )}
          <Baris label="Kas aktual" kuat>
            {rupiah(shift.kasAktual)}
          </Baris>
        </dl>
        <Button varian="utama" className="mt-4 w-full" onClick={onSelesai}>
          Selesai
        </Button>
      </Card>
    </Page>
  )
}
