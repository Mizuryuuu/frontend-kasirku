import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { Field, Input } from '@/components/Field'
import { Card, Page } from '@/components/Page'
import { Muat } from '@/components/State'
import type { User } from '@/features/users/types'
import { petakanErrorForm } from '@/lib/errors'
import { useProfile, useUpdateProfile } from '../hooks'

const skema = z
  .object({
    nama: z.string().trim().min(1, 'Nama wajib diisi'),
    noWhatsApp: z
      .string()
      .trim()
      .regex(/^(\+?\d{8,15})?$/, 'Isi 8-15 digit angka, contoh 081234567890'),
    passwordLama: z.string(),
    passwordBaru: z.string().refine((v) => !v || v.length >= 6, 'Password minimal 6 karakter'),
    ulangi: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.passwordLama && !v.passwordBaru)
      ctx.addIssue({ code: 'custom', path: ['passwordBaru'], message: 'Password baru wajib diisi' })
    if (!v.passwordBaru) return
    if (!v.passwordLama)
      ctx.addIssue({ code: 'custom', path: ['passwordLama'], message: 'Password lama wajib diisi' })
    if (v.ulangi !== v.passwordBaru)
      ctx.addIssue({ code: 'custom', path: ['ulangi'], message: 'Password baru tidak sama' })
  })

export function ProfilePage() {
  const profil = useProfile()
  return (
    <Page judul="Profil saya">
      <Card className="max-w-2xl p-5">
        <Muat query={profil}>{(user) => <FormProfil user={user} />}</Muat>
      </Card>
    </Page>
  )
}

function FormProfil({ user }: { user: User }) {
  const simpan = useUpdateProfile()
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: {
      nama: user.nama,
      noWhatsApp: user.noWhatsApp ?? '',
      passwordLama: '',
      passwordBaru: '',
      ulangi: '',
    },
  })
  const e = formState.errors
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={handleSubmit(({ nama, noWhatsApp, passwordLama, passwordBaru }) =>
        simpan.mutate(
          { nama, noWhatsApp, ...(passwordBaru ? { passwordLama, passwordBaru } : {}) },
          {
            onSuccess: () => reset({ nama, noWhatsApp, passwordLama: '', passwordBaru: '', ulangi: '' }),
            onError: (err) => petakanErrorForm(err, setError, { passwordLama: /password lama/i }),
          },
        ),
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Username">
          <Input value={user.username} disabled readOnly />
        </Field>
        <Field label="Peran">
          <Input value={user.role === 'ADMIN' ? 'Admin' : 'Kasir'} disabled readOnly />
        </Field>
        <Field label="Nama" wajib error={e.nama?.message}>
          <Input autoComplete="name" {...register('nama')} />
        </Field>
        <Field label="Nomor WhatsApp" error={e.noWhatsApp?.message}>
          <Input inputMode="tel" autoComplete="tel" {...register('noWhatsApp')} />
        </Field>
      </div>
      <fieldset className="border-t border-line pt-5">
        <legend className="sr-only">Ganti password</legend>
        <h2 className="font-bold">Ganti password</h2>
        <p className="mb-4 text-xs text-muted">Kosongkan jika tidak ingin mengganti.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password lama" error={e.passwordLama?.message} className="sm:col-span-2">
            <Input type="password" autoComplete="current-password" {...register('passwordLama')} />
          </Field>
          <Field label="Password baru" error={e.passwordBaru?.message} bantuan="Minimal 6 karakter">
            <Input type="password" autoComplete="new-password" {...register('passwordBaru')} />
          </Field>
          <Field label="Ulangi password baru" error={e.ulangi?.message}>
            <Input type="password" autoComplete="new-password" {...register('ulangi')} />
          </Field>
        </div>
      </fieldset>
      <Button type="submit" varian="utama" loading={simpan.isPending}>
        Simpan perubahan
      </Button>
    </form>
  )
}
