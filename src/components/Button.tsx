import clsx from 'clsx'
import { LoaderCircle } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Varian = 'utama' | 'gelap' | 'garis' | 'polos' | 'bahaya' | 'sukses'

const VARIAN: Record<Varian, string> = {
  utama: 'bg-caramel text-white hover:bg-caramel-dark',
  gelap: 'bg-ink text-white hover:bg-ink/85',
  garis: 'border border-line bg-surface hover:bg-sand',
  polos: 'hover:bg-sand',
  bahaya: 'bg-bad text-white hover:bg-bad/90',
  sukses: 'bg-ok text-white hover:bg-ok/90',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: Varian
  ukuran?: 'kecil' | 'sedang' | 'besar'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { varian = 'garis', ukuran = 'sedang', loading, disabled, className, children, type, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-45',
        VARIAN[varian],
        ukuran === 'kecil' && 'h-9 px-3 text-xs',
        ukuran === 'sedang' && 'h-10 px-4 text-sm',
        ukuran === 'besar' && 'h-12 px-5 text-base',
        className,
      )}
      {...rest}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
})
