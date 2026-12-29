import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/Button'
import { Modal } from '@/components/Modal'
import { getShiftAktif } from '@/features/shift/api'
import { sessionStore } from '@/lib/session'
import { useSesi } from '../hooks'

/** Kasir diperingatkan lebih dulu bila shift masih terbuka (FE-02). */
export function LogoutButton({ className }: { className?: string }) {
  const { role } = useSesi()
  const navigate = useNavigate()
  const [cek, setCek] = useState(false)
  const [peringatan, setPeringatan] = useState(false)

  async function keluar() {
    if (role === 'KASIR') {
      setCek(true)
      // Bila server tidak bisa dihubungi, pengguna tetap boleh keluar.
      const shift = await getShiftAktif().catch(() => null)
      setCek(false)
      if (shift) return setPeringatan(true)
    }
    sessionStore.set(null)
  }

  return (
    <>
      <Button onClick={keluar} loading={cek} className={className}>
        {!cek && <LogOut className="size-4" aria-hidden />}
        Keluar
      </Button>
      {peringatan && (
        <Modal
          judul="Shift masih terbuka"
          lebar="sm"
          onTutup={() => setPeringatan(false)}
          kaki={
            <>
              <Button onClick={() => sessionStore.set(null)}>Tetap keluar</Button>
              <Button
                varian="utama"
                onClick={() => {
                  setPeringatan(false)
                  navigate('/shift')
                }}
              >
                Ke halaman Shift
              </Button>
            </>
          }
        >
          Tutup shift dan hitung kas laci sebelum keluar. Jika Anda tetap keluar, shift ini terus
          berjalan sampai Anda masuk dan menutupnya.
        </Modal>
      )}
    </>
  )
}
