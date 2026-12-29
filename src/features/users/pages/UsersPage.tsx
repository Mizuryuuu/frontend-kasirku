import { KeyRound, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { Badge, StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable } from '@/components/DataTable'
import { Card, Cari, Page, Toolbar } from '@/components/Page'
import { Kosong, Muat } from '@/components/State'
import { ResetPasswordDialog, TambahUserDialog, UbahUserDialog } from '../components/UserDialogs'
import { useUpdateUser, useUsers } from '../hooks'
import type { User } from '../types'

type Dialog = { jenis: 'tambah' } | { jenis: 'ubah' | 'reset' | 'aktif'; user: User }

export function UsersPage() {
  const users = useUsers()
  const ubah = useUpdateUser()
  const [q, setQ] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const tutup = () => setDialog(null)
  const cari = q.trim().toLowerCase()

  return (
    <Page
      judul="Pengguna"
      keterangan="Akun Admin dan Kasir yang dapat masuk ke KasirKu"
      aksi={
        <Button varian="utama" onClick={() => setDialog({ jenis: 'tambah' })}>
          <Plus className="size-4" aria-hidden /> Tambah pengguna
        </Button>
      }
    >
      <Card>
        <Toolbar>
          <Cari label="Cari nama atau username" value={q} onUbah={setQ} />
        </Toolbar>
        <Muat query={users}>
          {(data) => (
            <DataTable
              data={data.filter((u) => `${u.nama} ${u.username}`.toLowerCase().includes(cari))}
              kunci={(u) => u.id}
              kosong={<Kosong judul="Pengguna tidak ditemukan">Coba kata kunci lain.</Kosong>}
              kolom={[
                { judul: 'Nama', isi: (u) => <span className="font-semibold">{u.nama}</span> },
                { judul: 'Username', isi: (u) => u.username },
                { judul: 'WhatsApp', isi: (u) => u.noWhatsApp || '-' },
                {
                  judul: 'Peran',
                  isi: (u) => (
                    <Badge nada={u.role === 'ADMIN' ? 'aksen' : 'netral'}>
                      {u.role === 'ADMIN' ? 'Admin' : 'Kasir'}
                    </Badge>
                  ),
                },
                { judul: 'Status', isi: (u) => <StatusBadge status={u.aktif ? 'AKTIF' : 'NONAKTIF'} /> },
                {
                  judul: 'Tindakan',
                  aksi: true,
                  isi: (u) => (
                    <>
                      <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'ubah', user: u })}>
                        <Pencil className="size-3.5" aria-hidden /> Ubah
                      </Button>
                      <Button ukuran="kecil" onClick={() => setDialog({ jenis: 'reset', user: u })}>
                        <KeyRound className="size-3.5" aria-hidden /> Reset password
                      </Button>
                      <Button
                        ukuran="kecil"
                        varian="polos"
                        className={u.aktif ? 'text-bad' : 'text-ok'}
                        onClick={() => setDialog({ jenis: 'aktif', user: u })}
                      >
                        {u.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    </>
                  ),
                },
              ]}
            />
          )}
        </Muat>
      </Card>

      {dialog?.jenis === 'tambah' && <TambahUserDialog onTutup={tutup} />}
      {dialog?.jenis === 'ubah' && <UbahUserDialog user={dialog.user} onTutup={tutup} />}
      {dialog?.jenis === 'reset' && <ResetPasswordDialog user={dialog.user} onTutup={tutup} />}
      {dialog?.jenis === 'aktif' && (
        <ConfirmDialog
          judul={dialog.user.aktif ? 'Nonaktifkan pengguna?' : 'Aktifkan pengguna?'}
          tombol={dialog.user.aktif ? 'Nonaktifkan' : 'Aktifkan'}
          varian={dialog.user.aktif ? 'bahaya' : 'sukses'}
          loading={ubah.isPending}
          onTutup={tutup}
          onKonfirmasi={() => {
            const { id, nama, noWhatsApp, aktif } = dialog.user
            ubah.mutate({ id, nama, noWhatsApp, aktif: !aktif }, { onSettled: tutup })
          }}
        >
          {dialog.user.aktif ? (
            <p>
              <b>{dialog.user.nama}</b> tidak akan bisa masuk sampai diaktifkan kembali. Riwayat
              transaksinya tetap tersimpan.
            </p>
          ) : (
            <p>
              <b>{dialog.user.nama}</b> akan bisa masuk kembali dengan password terakhirnya.
            </p>
          )}
        </ConfirmDialog>
      )}
    </Page>
  )
}
