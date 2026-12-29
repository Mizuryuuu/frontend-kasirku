import clsx from 'clsx'
import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { formatKetikan, parseAngka } from '@/lib/format'
import { gayaInput } from './Field'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number | null | undefined
  onChange: (n: number | null) => void
}

const keTeks = (n: number | null | undefined) =>
  n == null || Number.isNaN(n) ? '' : formatKetikan(String(n).replace('.', ','))

/** Input uang: tampil "10.500", nilainya tetap angka biasa. */
export const RupiahInput = forwardRef<HTMLInputElement, Props>(function RupiahInput(
  { value, onChange, className, ...rest },
  ref,
) {
  const [teks, setTeks] = useState(() => keTeks(value))
  const terakhir = useRef(value ?? null)

  // Nilai diubah dari luar (reset form, tombol uang pas).
  useEffect(() => {
    if ((value ?? null) !== terakhir.current) {
      terakhir.current = value ?? null
      setTeks(keTeks(value))
    }
  }, [value])

  return (
    <div className={clsx('relative', className)}>
      <span
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-muted"
        aria-hidden
      >
        Rp
      </span>
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={clsx(gayaInput, 'h-10 pl-9 tabular-nums')}
        {...rest}
        value={teks}
        onChange={(e) => {
          const el = e.target
          // Jaga posisi kursor: hitung karakter bermakna di kanan kursor.
          const kanan = el.value.slice(el.selectionStart ?? el.value.length).replace(/\./g, '').length
          const baru = formatKetikan(el.value)
          setTeks(baru)
          const n = parseAngka(baru)
          terakhir.current = n
          onChange(n)
          requestAnimationFrame(() => {
            if (document.activeElement !== el) return
            let pos = baru.length
            for (let sisa = kanan; sisa > 0 && pos > 0; pos--) if (baru[pos - 1] !== '.') sisa--
            el.setSelectionRange(pos, pos)
          })
        }}
      />
    </div>
  )
})
