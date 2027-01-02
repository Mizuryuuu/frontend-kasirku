export interface Dashboard {
  tanggal: string
  totalPenjualanHariIni: number
  jumlahTransaksiHariIni: number
  shiftAktif: { shiftId: number; kasir: string; waktuBuka: string; modalAwal: number }[]
  batasStokMenipis: number
  stokMenipis: { produkId: number; nama: string; stok: number; satuan: string }[]
  menungguPersetujuan: {
    voidTransaksi: number
    retur: number
    stockOpname: number
    kas: number
    pembelian: number
    penyesuaianStok: number
    shiftBelumDiverifikasi: number
  }
  utang: { jumlahJatuhTempo: number; totalJatuhTempo: number; totalUtang: number }
}
