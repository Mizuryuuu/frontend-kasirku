import { Component, type ReactNode } from 'react'
import { Button } from '@/components/Button'
import { Kosong } from '@/components/State'

/** Kesalahan tak terduga di satu halaman tidak menjatuhkan seluruh aplikasi. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { gagal: boolean }> {
  state = { gagal: false }
  static getDerivedStateFromError() {
    return { gagal: true }
  }
  render() {
    if (!this.state.gagal) return this.props.children
    return (
      <Kosong judul="Halaman ini tidak dapat ditampilkan">
        <p className="mb-4">Data Anda aman. Muat ulang untuk mencoba lagi.</p>
        <Button varian="utama" onClick={() => window.location.reload()}>
          Muat ulang
        </Button>
      </Kosong>
    )
  }
}
