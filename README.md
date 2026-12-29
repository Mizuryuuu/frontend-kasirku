# KasirKu Frontend

Aplikasi web untuk Kasir dan Admin, memakai REST API KasirKu (Spring Boot).
Dibuat dengan React 18, TypeScript, Vite, Tailwind CSS, dan TanStack Query.

## Menjalankan

1. Pasang dependensi: `npm install`
2. Salin `.env.example` menjadi `.env`, lalu isi `VITE_API_URL` dengan alamat backend, tanpa garis miring di akhir.
3. Jalankan `npm run dev`, lalu buka <http://localhost:5173>.

Saat `npm run dev`, permintaan `/api` diteruskan ke `VITE_API_URL` lewat proxy Vite, termasuk untuk alamat ngrok gratis. Hasil `npm run build` memanggil `VITE_API_URL` langsung, dan ngrok gratis akan memblokirnya dengan halaman peringatan. Untuk hasil build, pakai alamat backend yang bukan ngrok gratis.

CORS di backend hanya mengizinkan `http://localhost:5173` dan `http://localhost:3000`. Bila frontend dibuka dari alamat lain, tambahkan alamat itu di konfigurasi CORS backend.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Server pengembangan di port 5173 |
| `npm run build` | Cek tipe dan build produksi ke `dist` |
| `npm run preview` | Melihat hasil build |
| `npm test` | Menjalankan tes |
| `npm run typecheck` | Cek tipe saja |

## Struktur

```
src/
  app/         router, layout, menu, penjaga akses per role
  components/  komponen umum (Button, Field, Modal, DataTable, ...)
  features/    satu folder per fitur: api.ts, types.ts, hooks.ts, pages/, components/
  lib/         http, sesi login, format rupiah, penanganan error
```

- Token dan error 401 ditangani di `src/lib/http.ts`.
- Gunakan `useAksi` di `src/lib/query.ts` untuk aksi simpan, supaya notifikasi dan penyegaran data seragam.
- Total belanja selalu diambil dari server, tidak dihitung di frontend.

## Pintasan di halaman Kasir

| Tombol | Fungsi |
| --- | --- |
| `F2` | Fokus ke pencarian atau barcode |
| `F4` | Bayar |
| `F8` | Tahan transaksi |
| `3*kode` lalu Enter | Tambah 3 barang sekaligus |
