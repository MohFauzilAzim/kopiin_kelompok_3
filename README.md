# KOPIIN POS — Next.js + JavaScript + MySQL

Proyek ini memigrasikan aplikasi KOPIIN dari PHP menjadi aplikasi **Next.js App Router dengan JavaScript (tanpa TypeScript)**. Frontend POS tetap memakai logika JavaScript aplikasi sumber, dijalankan di dalam halaman Next.js; akses data dan autentikasi sudah dipindahkan ke Route Handlers Next.js. Tidak ada file PHP yang diperlukan saat aplikasi berjalan.

## Teknologi
- Next.js 15, React 19, JavaScript
- PostgreSQL Supabase melalui `pg`
- Autentikasi cookie bertanda tangan (HMAC) dan `bcryptjs`
- Next.js Route Handlers untuk login, logout, data CRUD, workflow restock, dan laporan
- `database.sql` adalah skema + data awal dari proyek sumber

## Menjalankan dengan Supabase
1. Install Node.js versi LTS.
2. Buat project di Supabase.
3. Buka **SQL Editor**, salin seluruh isi `supabase.sql`, lalu jalankan sekali untuk membuat tabel dan data awal.
4. Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL` menggunakan connection string PostgreSQL dari menu **Connect** Supabase. Gunakan **Session pooler** jika koneksi langsung IPv6 tidak tersedia.
5. Ganti `SESSION_SECRET` dengan string acak panjang (minimal 32 karakter).
6. Dari folder proyek jalankan:

   ```bash
   npm install
   npm run dev
   ```

7. Buka http://localhost:3000

XAMPP tidak diperlukan lagi untuk database setelah migrasi ini. Server Next.js tetap harus dijalankan dengan `npm run dev` atau `npm start`.

Untuk build produksi:
```bash
npm run build
npm start
```

## Akun awal
Password awal sesuai README proyek sumber: `kopiin123`.
- `owner` — Owner
- `admintoko` — Admin Toko
- `kasir` — Kasir

Jika hash password pada database Anda berasal dari dump asli, `bcryptjs` memverifikasi hash bcrypt tersebut.

## Struktur
- `app/page.js` — halaman POS yang dilindungi login
- `app/login/page.js` — login React
- `app/ui/LegacyApp.js` — menjalankan UI POS sumber JavaScript di halaman Next.js
- `app/api/auth/*` — login/logout
- `app/api/data/route.js` — endpoint list dan penyimpanan CRUD
- `app/api/workflow/route.js` — tugas persetujuan/penerimaan restock
- `app/api/reports/route.js` — data laporan penjualan
- `public/legacy/kopiin.html` — kode UI dan logika JavaScript POS dari sumber, endpointnya sudah diarahkan ke Next.js
- `database.sql` — database MySQL

## Catatan migrasi
- Backend PHP (`config.php`, `api.php`, `login.php`, halaman workflow) digantikan Route Handlers JavaScript di Next.js.
- Aplikasi menggunakan PostgreSQL Supabase melalui `DATABASE_URL`; password database hanya boleh berada di `.env.local` dan tidak boleh diawali `NEXT_PUBLIC_`.
- Jika `database.sql` berubah, jalankan `npm run db:supabase`, lalu jalankan kembali hasilnya di SQL Editor Supabase.
- UI utama dan alur POS sumber dipertahankan agar fitur yang sudah ada tidak hilang, tetapi bagian UI utama belum direfaktor satu per satu menjadi komponen React deklaratif. Shell aplikasi, login, routing, dan backend memakai Next.js/React/JavaScript.
- Aplikasi menggunakan MySQL, jadi server database tetap diperlukan.
- Pastikan `SESSION_SECRET` diganti sebelum deployment. Untuk produksi, aktifkan HTTPS.
