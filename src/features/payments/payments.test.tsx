import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Transaksi } from '@/features/pos/types'
import { queryClient } from '@/lib/query'
import * as api from './api'
import { PaymentDialog } from './components/PaymentDialog'

const transaksi = { id: 7, nomorTransaksi: 'TRX20261228-0001', totalNeto: 10500 } as Transaksi

function buka() {
  const bayar = vi.spyOn(api, 'bayar').mockResolvedValue({} as never)
  render(
    <QueryClientProvider client={queryClient}>
      <PaymentDialog transaksi={transaksi} onLunas={() => {}} onTutup={() => {}} />
    </QueryClientProvider>,
  )
  return { bayar, tombol: screen.getByRole('button', { name: 'Bayar Rp 10.500' }), user: userEvent.setup() }
}

test('tunai: tombol aktif setelah uang cukup dan kembalian dipratinjau', async () => {
  const { bayar, tombol, user } = buka()
  expect(tombol).toBeDisabled()
  await user.type(screen.getByLabelText('Uang diterima'), '5000')
  expect(tombol).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Rp 20.000' }))
  expect(screen.getByText('Kembalian Rp 9.500')).toBeInTheDocument()
  await user.click(tombol)
  expect(bayar.mock.calls[0][0]).toEqual({
    transaksiId: 7,
    pembayaran: [{ jenis: 'TUNAI', jumlah: 10500, uangDiterima: 20000 }],
  })
})

test('split: sisa harus nol dan referensi non-tunai wajib', async () => {
  const { bayar, tombol, user } = buka()
  const jumlah = screen.getByLabelText('Jumlah tagihan yang dibayar')
  await user.clear(jumlah)
  await user.type(jumlah, '5000')
  await user.click(screen.getByRole('button', { name: 'Uang pas' }))
  expect(tombol).toBeDisabled()
  await user.click(screen.getByRole('button', { name: /Tambah metode/ }))
  expect(tombol).toBeDisabled()
  await user.type(screen.getByLabelText(/Nomor referensi/), 'QR-1')
  expect(tombol).toBeEnabled()
  await user.click(tombol)
  expect(bayar.mock.calls.at(-1)![0].pembayaran).toEqual([
    { jenis: 'TUNAI', jumlah: 5000, uangDiterima: 5000 },
    { jenis: 'QRIS', jumlah: 5500, nomorReferensi: 'QR-1' },
  ])
})
