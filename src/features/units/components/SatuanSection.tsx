import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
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
import { useCreateSatuan, useSatuan } from '../hooks'

export function SatuanSection() {
  const satuan = useSatuan()
  const [tambah, setTambah] = useState(false)
  return (
    <>
      <Card>
        <CardHeader
          judul="Satuan"
          keterangan="Satuan jual dan beli produk"
          aksi={
            <Button ukuran="kecil" varian="utama" onClick={() => setTambah(true)}>
              <Plus className="size-3.5" aria-hidden /> Tambah satuan
            </Button>
          }
        />
        <Muat query={satuan}>
          {(data) => (
            <DataTable
              data={data}
              kunci={(s) => s.id}
              kosong={<Kosong judul="Belum ada satuan">Tambahkan satuan terkecil dulu, misalnya pcs.</Kosong>}
              kolom={[
                { judul: 'Nama', isi: (s) => <span className="font-semibold">{s.namaSatuan}</span> },
              ]}
            />
          )}
        </Muat>
      </Card>
      {tambah && <SatuanDialog onTutup={() => setTambah(false)} />}
    </>
  )
}

const skema = z.object({ namaSatuan: z.string().trim().min(1, 'Nama satuan wajib diisi') })

function SatuanDialog({ onTutup }: { onTutup: () => void }) {
  const tambah = useCreateSatuan()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: { namaSatuan: '' },
  })
  return (
    <Modal
      judul="Tambah satuan"
      lebar="sm"
      onTutup={onTutup}
      terkunci={tambah.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={tambah.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-satuan" varian="utama" loading={tambah.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="form-satuan"
        noValidate
        onSubmit={handleSubmit((v) =>
          tambah.mutate(v, {
            onSuccess: onTutup,
            onError: (err) => petakanErrorForm(err, setError, { namaSatuan: /satuan/i }),
          }),
        )}
      >
        <Field
          label="Nama satuan"
          wajib
          error={formState.errors.namaSatuan?.message}
          bantuan="Contoh: pcs, dus, atau kg. Isi per dus diatur di detail produk, tombol Konversi."
        >
          <Input {...register('namaSatuan')} />
        </Field>
      </form>
    </Modal>
  )
}
