import clsx from 'clsx'
import {
  cloneElement,
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

export const gayaInput =
  'w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/80 ' +
  'transition-colors hover:border-caramel/50 focus:border-caramel focus:outline-2 focus:-outline-offset-1 focus:outline-caramel ' +
  'disabled:cursor-not-allowed disabled:bg-sand disabled:text-muted aria-invalid:border-bad'

interface FieldProps {
  label: string
  error?: string
  bantuan?: ReactNode
  wajib?: boolean
  labelTersembunyi?: boolean
  className?: string
  children: ReactElement
}

/** Membungkus satu input dengan label, teks bantuan, dan pesan error yang terhubung untuk pembaca layar. */
export function Field({
  label,
  error,
  bantuan,
  wajib,
  labelTersembunyi,
  className,
  children,
}: FieldProps) {
  const id = useId()
  return (
    <div className={clsx('min-w-0', className)}>
      <label
        htmlFor={id}
        className={labelTersembunyi ? 'sr-only' : 'mb-1.5 block text-xs font-semibold text-ink'}
      >
        {label}
        {wajib && <span className="text-bad"> *</span>}
      </label>
      {cloneElement(children as ReactElement<Record<string, unknown>>, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || bantuan ? `${id}-info` : undefined,
      })}
      {(error || bantuan) && (
        <p
          id={`${id}-info`}
          className={clsx('mt-1 text-xs', error ? 'font-medium text-bad' : 'text-muted')}
        >
          {error || bantuan}
        </p>
      )}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return <input ref={ref} className={clsx(gayaInput, 'h-10', className)} {...rest} />
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, ...rest }, ref) {
    return <select ref={ref} className={clsx(gayaInput, 'h-10', className)} {...rest} />
  },
)

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} rows={3} className={clsx(gayaInput, 'py-2', className)} {...rest} />
})
