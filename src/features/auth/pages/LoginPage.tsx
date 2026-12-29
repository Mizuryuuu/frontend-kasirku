import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Store } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { Field, Input } from '@/components/Field'
import { Peringatan } from '@/components/Page'
import { pesanError } from '@/lib/errors'
import { beranda, useLogin, useSesiOpsional } from '../hooks'

const skema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})

export function LoginPage() {
  const sesi = useSesiOpsional()
  const login = useLogin()
  const [lihat, setLihat] = useState(false)
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(skema),
    defaultValues: { username: '', password: '' },
  })
  const { errors } = formState

  if (sesi) return <Navigate to={beranda(sesi.role)} replace />

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-ink text-caramel-soft">
            <Store className="size-6" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">KasirKu</h1>
            <p className="text-muted">Kasir dan stok toko Anda</p>
          </div>
        </div>
        <form
          noValidate
          onSubmit={handleSubmit((v) => login.mutate(v))}
          className="space-y-4 rounded-2xl border border-line bg-surface p-6"
        >
          {login.isError && <Peringatan nada="bad">{pesanError(login.error)}</Peringatan>}
          <Field label="Username" error={errors.username?.message}>
            <Input autoFocus autoComplete="username" autoCapitalize="none" {...register('username')} />
          </Field>
          <div className="relative">
            <Field label="Password" error={errors.password?.message}>
              <Input
                type={lihat ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-11"
                {...register('password')}
              />
            </Field>
            <button
              type="button"
              onClick={() => setLihat(!lihat)}
              aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute top-[30px] right-2 rounded-lg p-1.5 text-muted hover:text-ink"
            >
              {lihat ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Button type="submit" varian="utama" ukuran="besar" className="w-full" loading={login.isPending}>
            Masuk
          </Button>
        </form>
      </div>
    </main>
  )
}
