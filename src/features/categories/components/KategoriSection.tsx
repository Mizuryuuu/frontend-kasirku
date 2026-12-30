import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { Card, CardHeader } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { petakanErrorForm } from '@/lib/errors'
import { useCreateKategori, useKategori, useUpdateKategori } from '../hooks'
import type { Kategori } from '../types'

export function KategoriSection() {
  const kategori = useKategori()
  const [dialog, setDialog] = useState<Kategori | 'baru' | null>(null)
  return (
    <>
      <Card>
        <CardHeader
          judul="Kategori"
          keterangan="Filter produk di layar kasir"
          aksi={
            <Button ukuran="kecil" varian="utama" onClick={() => setDialog('baru')}>
              <Plus className="size-3.5" aria-hidden /> Tambah kategori
            </Button>
          }
        />
        <Muat query={kategori}>
          {(data) => (
            <DataTable
              data={data}
              kunci={(k) => k.id}
              kosong={<Kosong judul="Belum ada kategori">Tambahkan kategori sebelum membuat produk.</Kosong>}
              kolom={[
                { judul: 'Kode', isi: (k) => k.kodeKategori },
                { judul: 'Nama', isi: (k) => <span className="font-semibold">{k.namaKategori}</span> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (k) => (
                    <Button ukuran="kecil" onClick={() => setDialog(k)}>
                      <Pencil className="size-3.5" aria-hidden /> Ubah
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>
      {dialog && (
        <KategoriDialog
          kategori={dialog === 'baru' ? undefined : dialog}
          onTutup={() => setDialog(null)}
        />
      )}
    </>
  )
}

const skema = z.object({
  kodeKategori: z.string().trim().min(1, 'Kode wajib diisi'),
  namaKategori: z.string().trim().min(1, 'Nama wajib diisi'),
})

function KategoriDialog({ kategori, onTutup }: { kategori?: Kategori; onTutup: () => void }) {
  const tambah = useCreateKategori()
  const ubah = useUpdateKategori()
  const proses = tambah.isPending || ubah.isPending
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: {
      kodeKategori: kategori?.kodeKategori ?? '',
      namaKategori: kategori?.namaKategori ?? '',
    },
  })
  return (
    <Modal
      judul={kategori ? 'Ubah kategori' : 'Tambah kategori'}
      lebar="sm"
      onTutup={onTutup}
      terkunci={proses}
      kaki={
        <>
          <Button onClick={onTutup} disabled={proses}>
            Batal
          </Button>
          <Button type="submit" form="form-kategori" varian="utama" loading={proses}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="form-kategori"
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit((v) => {
          const opsi = {
            onSuccess: onTutup,
            onError: (err: Error) => petakanErrorForm(err, setError, { kodeKategori: /kode kategori/i }),
          }
          if (kategori) ubah.mutate({ id: kategori.id, namaKategori: v.namaKategori }, opsi)
          else tambah.mutate(v, opsi)
        })}
      >
        <Field
          label="Kode kategori"
          wajib
          error={formState.errors.kodeKategori?.message}
          bantuan={kategori ? 'Kode tidak dapat diubah' : 'Contoh: MNM. Tidak dapat diubah setelah disimpan'}
        >
          <Input readOnly={!!kategori} className="read-only:bg-sand" {...register('kodeKategori')} />
        </Field>
        <Field label="Nama kategori" wajib error={formState.errors.namaKategori?.message}>
          <Input {...register('namaKategori')} />
        </Field>
      </form>
    </Modal>
  )
}
