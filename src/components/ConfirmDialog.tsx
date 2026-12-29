import { useState, type ReactNode } from 'react'
import { Button, type ButtonProps } from './Button'
import { Field, Textarea } from './Field'
import { Modal } from './Modal'

interface Props {
  judul: string
  children?: ReactNode
  tombol: string
  varian?: ButtonProps['varian']
  loading?: boolean
  /** Bila diisi, dialog menampilkan kolom catatan. */
  catatan?: { label: string; wajib?: boolean; placeholder?: string }
  onKonfirmasi: (catatan: string) => void
  onTutup: () => void
}

/** Satu komponen konfirmasi untuk semua tindakan berisiko (PRD Bagian 9). */
export function ConfirmDialog({
  judul,
  children,
  tombol,
  varian = 'bahaya',
  loading,
  catatan,
  onKonfirmasi,
  onTutup,
}: Props) {
  const [teks, setTeks] = useState('')
  const [error, setError] = useState('')

  function kirim() {
    if (catatan?.wajib && !teks.trim()) return setError(`${catatan.label} wajib diisi`)
    onKonfirmasi(teks.trim())
  }

  return (
    <Modal
      judul={judul}
      lebar="sm"
      onTutup={onTutup}
      terkunci={loading}
      kaki={
        <>
          <Button onClick={onTutup} disabled={loading}>
            Batal
          </Button>
          <Button varian={varian} loading={loading} onClick={kirim}>
            {tombol}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm leading-relaxed">
        {children}
        {catatan && (
          <Field label={catatan.label} wajib={catatan.wajib} error={error}>
            <Textarea
              value={teks}
              maxLength={255}
              placeholder={catatan.placeholder}
              onChange={(e) => {
                setTeks(e.target.value)
                setError('')
              }}
            />
          </Field>
        )}
      </div>
    </Modal>
  )
}
