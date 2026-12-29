import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { tanganiError, useAksi } from '@/lib/query'
import { toast } from '@/lib/toast'
import * as api from './api'
import type { ItemRequest, ItemTransaksi, Transaksi } from './types'

const kunciDetail = (id: number | null) => ['transactions', 'detail', id]

export const useRiwayatTransaksi = () =>
  useQuery({ queryKey: ['transactions', 'riwayat'], queryFn: api.getRiwayat })
export const useTransaksi = (id: number | null) =>
  useQuery({
    queryKey: kunciDetail(id),
    queryFn: () => api.getTransaksi(id!),
    enabled: id != null,
  })
export const useDitahan = () =>
  useQuery({ queryKey: ['transactions', 'ditahan'], queryFn: api.getDitahan })
export const useAjukanVoid = () =>
  useAksi(api.ajukanVoid, {
    sukses: 'Pengajuan void dikirim ke Admin',
    segarkan: [['transactions']],
  })

/** Draft dari shift yang sedang berjalan dilanjutkan setelah halaman dimuat ulang. */
export const useDraftTersisa = (shiftId: number) =>
  useQuery({
    queryKey: ['transactions', 'draft', shiftId],
    gcTime: 0,
    queryFn: async () => {
      const draft = (await api.getRiwayat()).filter(
        (t) => t.status === 'DRAFT' && t.shiftId === shiftId,
      )
      return (draft.find((t) => t.items.length) ?? draft[0])?.id ?? null
    },
  })

/**
 * Keranjang aktif. Semua perubahan diantrekan satu per satu, sehingga scan beruntun
 * tidak hilang dan tidak membuat dua transaksi sekaligus. Angka selalu dari respons server.
 */
export function useKeranjang(idAwal: number | null) {
  const qc = useQueryClient()
  const [id, setId] = useState(idAwal)
  const idKini = useRef(idAwal)
  const ekor = useRef<Promise<unknown>>(Promise.resolve())
  const [antrean, setAntrean] = useState(0)
  const query = useTransaksi(id)

  function pakai(t: Transaksi | null) {
    if (t) qc.setQueryData(kunciDetail(t.id), t)
    idKini.current = t?.id ?? null
    setId(idKini.current)
  }

  function jalankan(fn: () => Promise<void>): Promise<boolean> {
    setAntrean((n) => n + 1)
    const hasil = ekor.current.then(fn).then(
      () => true,
      (err) => {
        tanganiError(err)
        void qc.invalidateQueries({ queryKey: kunciDetail(idKini.current) })
        return false
      },
    )
    ekor.current = hasil
    return hasil.finally(() => setAntrean((n) => n - 1))
  }

  const wajibId = () => {
    if (idKini.current == null) throw new Error('Belum ada transaksi aktif')
    return idKini.current
  }
  const segarkanDaftar = () => void qc.invalidateQueries({ queryKey: ['transactions'] })

  return {
    transaksi: id == null ? null : query.data,
    query,
    sibuk: antrean > 0,
    buat: () => jalankan(async () => pakai(await api.buatTransaksi())),
    tambah: (item: ItemRequest) =>
      jalankan(async () => {
        if (idKini.current == null) pakai(await api.buatTransaksi())
        pakai(await api.tambahItem(wajibId(), item))
      }),
    hapus: (detailId: number) =>
      jalankan(async () => pakai(await api.hapusItem(wajibId(), detailId))),
    /** Server tidak punya endpoint ubah item: baris lama dihapus, lalu ditambah yang baru. */
    ganti: (lama: ItemTransaksi, itemLama: ItemRequest, baru: ItemRequest) =>
      jalankan(async () => {
        const trx = wajibId()
        pakai(await api.hapusItem(trx, lama.id))
        try {
          pakai(await api.tambahItem(trx, baru))
        } catch (err) {
          pakai(await api.tambahItem(trx, itemLama)) // kembalikan seperti semula
          throw err
        }
      }),
    diskon: (nilai: number) => jalankan(async () => pakai(await api.ubahDiskon(wajibId(), nilai))),
    kosongkan: () =>
      jalankan(async () => {
        const trx = wajibId()
        const kini = await api.getTransaksi(trx)
        // Server menolak total di bawah diskon, jadi diskon dilepas lebih dulu.
        if (kini.diskon > 0) pakai(await api.ubahDiskon(trx, 0))
        for (const i of kini.items) pakai(await api.hapusItem(trx, i.id))
      }),
    tahan: () =>
      jalankan(async () => {
        const t = await api.tahan(wajibId())
        pakai(null)
        segarkanDaftar()
        toast.success(`${t.nomorTransaksi} ditahan`)
      }),
    panggil: (trxId: number) =>
      jalankan(async () => {
        pakai(await api.panggil(trxId))
        segarkanDaftar()
      }),
    lepas: () => pakai(null),
  }
}
