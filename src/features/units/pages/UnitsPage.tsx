import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Field, Input } from '@/components/Field'
import { Card, Page } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { petakanErrorForm } from '@/lib/errors'
import { useCreateSatuan, useSatuan } from '../hooks'

const skema = z.object({ namaSatuan: z.string().trim().min(1, 'Nama satuan wajib diisi') })

export function UnitsPage() {
  const satuan = useSatuan()
  const tambah = useCreateSatuan()
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: { namaSatuan: '' },
  })
  return (
    <Page judul="Satuan" keterangan="Satuan jual dan beli, misalnya pcs, dus, gram, atau kg">
      <div className="grid items-start gap-4 md:grid-cols-[1fr_20rem]">
        <Card>
          <Muat query={satuan}>
            {(data) => (
              <DataTable
                data={data}
                kunci={(s) => s.id}
                kosong={<Kosong judul="Belum ada satuan">Tambahkan satuan terkecil dulu, misalnya pcs.</Kosong>}
                kolom={[
                  { judul: 'Nama satuan', isi: (s) => <span className="font-semibold">{s.namaSatuan}</span> },
                ]}
              />
            )}
          </Muat>
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 font-bold">Tambah satuan</h2>
          <form
            noValidate
            className="space-y-3"
            onSubmit={handleSubmit((v) =>
              tambah.mutate(v, {
                onSuccess: () => reset(),
                onError: (err) => petakanErrorForm(err, setError, { namaSatuan: /satuan/i }),
              }),
            )}
          >
            <Field
              label="Nama satuan"
              wajib
              error={formState.errors.namaSatuan?.message}
              bantuan="Isi per dus atau per kg diatur di halaman Produk, bagian Konversi."
            >
              <Input {...register('namaSatuan')} />
            </Field>
            <Button type="submit" varian="utama" loading={tambah.isPending} className="w-full">
              Tambah
            </Button>
          </form>
        </Card>
      </div>
    </Page>
  )
}
