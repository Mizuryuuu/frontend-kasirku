import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Modal } from '@/components/Modal'
import { Peringatan, Rincian } from '@/components/Page'
import { Muat } from '@/components/State'
import { useSesi } from '@/features/auth/hooks'
import { rupiah, tanggalJam } from '@/lib/format'
import { useDetailRetur, useSelesaikanRetur } from '../hooks'
import { PENYELESAIAN, type Retur } from '../types'
import { IsiRetur } from './IsiRetur'

export function DetailReturDialog({ id, onTutup }: { id: number; onTutup: () => void }) {
  const retur = useDetailRetur(id)
  return (
    <Modal judul="Detail retur" lebar="lg" onTutup={onTutup}>
      <Muat query={retur}>{(r) => <Isi r={r} />}</Muat>
    </Modal>
  )
}

function Isi({ r }: { r: Retur }) {
  const kasir = useSesi().role === 'KASIR'
  const selesaikan = useSelesaikanRetur()
  const [konfirmasi, setKonfirmasi] = useState(false)
  const refund = r.penyelesaian === 'REFUND'
  return (
    <div className="space-y-5">
      <Rincian
        data={[
          ['Nomor retur', r.nomorRetur],
          ['Transaksi asal', r.nomorTransaksi],
          ['Tanggal', tanggalJam(r.tanggal)],
          ['Kasir', r.kasir],
          ['Penyelesaian', PENYELESAIAN[r.penyelesaian]],
          ['Status', <StatusBadge key="s" status={r.status} />],
        ]}
      />
      <p>
        <span className="text-xs text-muted">Alasan</span>
        <span className="block font-semibold break-words">{r.alasan}</span>
      </p>
      {r.diputuskanOleh && (
        <Peringatan nada={r.status === 'DITOLAK' ? 'bad' : 'ok'}>
          {r.status === 'DITOLAK' ? 'Ditolak' : 'Disetujui'} oleh {r.diputuskanOleh}
          {r.catatanKeputusan && `. Catatan: ${r.catatanKeputusan}`}
        </Peringatan>
      )}
      <IsiRetur retur={r} />
      {kasir && (r.status === 'DISETUJUI' || r.status === 'MENUNGGU_PERSETUJUAN') && (
        <div className="space-y-3">
          {refund && (
            <Peringatan>
              Refund {rupiah(r.totalNilai)} otomatis tercatat sebagai kas keluar, jadi shift Anda harus
              terbuka saat menyelesaikan retur.
            </Peringatan>
          )}
          <div className="flex justify-end">
            <Button varian="utama" disabled={r.status !== 'DISETUJUI'} onClick={() => setKonfirmasi(true)}>
              Selesaikan retur
            </Button>
          </div>
        </div>
      )}
      {konfirmasi && (
        <ConfirmDialog
          judul="Selesaikan retur?"
          tombol="Selesaikan"
          varian="utama"
          loading={selesaikan.isPending}
          onTutup={() => setKonfirmasi(false)}
          onKonfirmasi={() => selesaikan.mutate(r.id, { onSettled: () => setKonfirmasi(false) })}
        >
          <p>
            {refund
              ? `Serahkan ${rupiah(r.totalNilai)} tunai kepada pelanggan.`
              : 'Serahkan barang pengganti kepada pelanggan. Barang pengganti tidak otomatis mengurangi stok, jadi catat lewat opname bila perlu.'}{' '}
            Barang layak jual kembali ke stok.
          </p>
        </ConfirmDialog>
      )}
    </div>
  )
}
