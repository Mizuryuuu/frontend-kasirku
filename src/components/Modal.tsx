import * as Dialog from '@radix-ui/react-dialog'
import clsx from 'clsx'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  judul: string
  deskripsi?: ReactNode
  onTutup: () => void
  /** Mencegah dialog tertutup saat permintaan masih berjalan. */
  terkunci?: boolean
  lebar?: 'sm' | 'md' | 'lg' | 'xl'
  kaki?: ReactNode
  children?: ReactNode
}

/** Dialog dipasang hanya saat dibutuhkan, jadi state isinya selalu baru setiap dibuka. */
export function Modal({ judul, deskripsi, onTutup, terkunci, lebar = 'md', kaki, children }: Props) {
  return (
    <Dialog.Root open onOpenChange={(o) => !o && !terkunci && onTutup()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45" />
        <Dialog.Content
          {...(deskripsi ? {} : { 'aria-describedby': undefined })}
          onInteractOutside={(e) => e.preventDefault()}
          className={clsx(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col',
            'rounded-2xl border border-line bg-surface shadow-xl focus:outline-none',
            { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }[lebar],
          )}
        >
          <div className="flex items-start gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-base font-bold">{judul}</Dialog.Title>
              {deskripsi && (
                <Dialog.Description asChild>
                  <div className="mt-0.5 text-xs text-muted">{deskripsi}</div>
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              disabled={terkunci}
              className="-mr-1 rounded-lg p-1.5 text-muted hover:bg-sand hover:text-ink disabled:opacity-40"
              aria-label="Tutup dialog"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {kaki && (
            <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{kaki}</div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
