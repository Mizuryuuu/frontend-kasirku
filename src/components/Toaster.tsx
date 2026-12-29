import clsx from 'clsx'
import { CircleAlert, CircleCheck, TriangleAlert, X } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { dismiss, toastStore } from '@/lib/toast'

const IKON = { success: CircleCheck, error: CircleAlert, warning: TriangleAlert }

export function Toaster() {
  const items = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 top-3 z-[60] flex flex-col items-end gap-2 sm:left-auto sm:w-96"
    >
      {items.map((t) => {
        const Ikon = IKON[t.kind]
        return (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={clsx(
              'pointer-events-auto flex w-full items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg',
              t.kind === 'success' && 'bg-ok text-white',
              t.kind === 'error' && 'bg-bad text-white',
              t.kind === 'warning' && 'border border-warn/30 bg-warn-soft text-warn',
            )}
          >
            <Ikon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1 break-words">{t.text}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Tutup pesan" className="opacity-80">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}
