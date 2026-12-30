import { Page } from '@/components/Page'
import { SatuanSection } from '@/features/units/components/SatuanSection'
import { KategoriSection } from '../components/KategoriSection'

export function CategoriesUnitsPage() {
  return (
    <Page judul="Kategori & satuan" keterangan="Data dasar yang dipakai saat membuat produk">
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <KategoriSection />
        <SatuanSection />
      </div>
    </Page>
  )
}
