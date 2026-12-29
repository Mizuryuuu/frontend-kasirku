import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { Field, Input, Select } from '@/components/Field'
import { Modal } from '@/components/Modal'
import { petakanErrorForm } from '@/lib/errors'
import { useCreateUser, useResetPassword, useUpdateUser } from '../hooks'
import type { User } from '../types'

const wa = z
  .string()
  .trim()
  .regex(/^(\+?\d{8,15})?$/, 'Isi 8-15 digit angka, contoh 081234567890')
const nama = z.string().trim().min(1, 'Nama wajib diisi').max(255)
const password = z.string().min(6, 'Password minimal 6 karakter')

const skemaTambah = z.object({
  nama,
  username: z.string().trim().min(4, 'Username minimal 4 karakter').regex(/^\S+$/, 'Tanpa spasi'),
  password,
  noWhatsApp: wa,
  role: z.enum(['KASIR', 'ADMIN']),
})

export function TambahUserDialog({ onTutup }: { onTutup: () => void }) {
  const simpan = useCreateUser()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(skemaTambah),
    defaultValues: { nama: '', username: '', password: '', noWhatsApp: '', role: 'KASIR' as const },
  })
  const e = formState.errors
  return (
    <Modal
      judul="Tambah pengguna"
      onTutup={onTutup}
      terkunci={simpan.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-user" varian="utama" loading={simpan.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="form-user"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((v) =>
          simpan.mutate(v, {
            onSuccess: onTutup,
            onError: (err) => petakanErrorForm(err, setError, { username: /username/i }),
          }),
        )}
      >
        <Field label="Nama" wajib error={e.nama?.message} className="sm:col-span-2">
          <Input {...register('nama')} />
        </Field>
        <Field label="Username" wajib error={e.username?.message} bantuan="Minimal 4 karakter">
          <Input autoComplete="off" autoCapitalize="none" {...register('username')} />
        </Field>
        <Field label="Password" wajib error={e.password?.message} bantuan="Minimal 6 karakter">
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </Field>
        <Field label="Nomor WhatsApp" error={e.noWhatsApp?.message}>
          <Input inputMode="tel" {...register('noWhatsApp')} />
        </Field>
        <Field label="Peran" wajib error={e.role?.message}>
          <Select {...register('role')}>
            <option value="KASIR">Kasir</option>
            <option value="ADMIN">Admin</option>
          </Select>
        </Field>
      </form>
    </Modal>
  )
}

export function UbahUserDialog({ user, onTutup }: { user: User; onTutup: () => void }) {
  const simpan = useUpdateUser()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(z.object({ nama, noWhatsApp: wa })),
    defaultValues: { nama: user.nama, noWhatsApp: user.noWhatsApp ?? '' },
  })
  const e = formState.errors
  return (
    <Modal
      judul="Ubah pengguna"
      deskripsi={`Username ${user.username} tidak dapat diubah`}
      lebar="sm"
      onTutup={onTutup}
      terkunci={simpan.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={simpan.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-user" varian="utama" loading={simpan.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="form-user"
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit((v) =>
          simpan.mutate(
            { id: user.id, aktif: user.aktif, ...v },
            { onSuccess: onTutup, onError: (err) => petakanErrorForm(err, setError) },
          ),
        )}
      >
        <Field label="Nama" wajib error={e.nama?.message}>
          <Input {...register('nama')} />
        </Field>
        <Field label="Nomor WhatsApp" error={e.noWhatsApp?.message}>
          <Input inputMode="tel" {...register('noWhatsApp')} />
        </Field>
      </form>
    </Modal>
  )
}

export function ResetPasswordDialog({ user, onTutup }: { user: User; onTutup: () => void }) {
  const reset = useResetPassword()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(z.object({ passwordBaru: password })),
    defaultValues: { passwordBaru: '' },
  })
  return (
    <Modal
      judul="Reset password"
      deskripsi={`Untuk ${user.nama} (${user.username})`}
      lebar="sm"
      onTutup={onTutup}
      terkunci={reset.isPending}
      kaki={
        <>
          <Button onClick={onTutup} disabled={reset.isPending}>
            Batal
          </Button>
          <Button type="submit" form="form-reset" varian="utama" loading={reset.isPending}>
            Reset password
          </Button>
        </>
      }
    >
      <form
        id="form-reset"
        noValidate
        onSubmit={handleSubmit((v) =>
          reset.mutate(
            { id: user.id, ...v },
            { onSuccess: onTutup, onError: (err) => petakanErrorForm(err, setError) },
          ),
        )}
      >
        <Field
          label="Password baru"
          wajib
          error={formState.errors.passwordBaru?.message}
          bantuan="Minimal 6 karakter. Beri tahu pengguna secara langsung."
        >
          <Input type="password" autoComplete="new-password" {...register('passwordBaru')} />
        </Field>
      </form>
    </Modal>
  )
}
