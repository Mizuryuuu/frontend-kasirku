import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Modal } from '@/components/Modal'
import { getShiftAktif } from '@/features/shift/api'
import { sessionStore } from '@/lib/session'
import { logout } from '../api'
import { useSesi } from '../hooks'

/** Selalu minta konfirmasi; Kasir juga diingatkan bila shift masih terbuka (FE-02). */
export function LogoutButton({ className }: { className?: string }) {
  const { role, token } = useSesi()
  const navigate = useNavigate()
  const [cek, setCek] = useState(false)
  const [dialog, setDialog] = useState<'biasa' | 'shift' | null>(null)
  const tutup = () => setDialog(null)
  const keluar = () => {
    void logout(token).catch(() => undefined)
    sessionStore.set(null)
  }

  async function tanya() {
    if (role !== 'KASIR') return setDialog('biasa')
    setCek(true)
    // Bila server tidak bisa dihubungi, pengguna tetap boleh keluar.
    const shift = await getShiftAktif().catch(() => null)
    setCek(false)
    setDialog(shift ? 'shift' : 'biasa')
  }

  return (
    <>
      <Button onClick={tanya} loading={cek} className={className}>
        {!cek && <LogOut className="size-4" aria-hidden />}
        Keluar
      </Button>
      {dialog === 'biasa' && (
        <ConfirmDialog judul="Apakah Anda yakin keluar?" tombol="Ya, keluar" onTutup={tutup} onKonfirmasi={keluar}>
          Anda perlu masuk lagi untuk memakai KasirKu.
        </ConfirmDialog>
      )}
      {dialog === 'shift' && (
        <Modal
          judul="Apakah Anda yakin keluar?"
          lebar="sm"
          onTutup={tutup}
          kaki={
            <>
              <Button onClick={tutup}>Batal</Button>
              <Button
                onClick={() => {
                  tutup()
                  navigate('/shift')
                }}
              >
                Ke halaman Shift
              </Button>
              <Button varian="bahaya" onClick={keluar}>
                Ya, keluar
              </Button>
            </>
          }
        >
          Shift Anda masih terbuka. Sebaiknya tutup shift dan hitung kas laci dulu. Jika tetap keluar,
          shift terus berjalan sampai Anda masuk lagi dan menutupnya.
        </Modal>
      )}
    </>
  )
}
