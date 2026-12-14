# RiFinTrack

Aplikasi manajemen keuangan pribadi berbasis web (PWA) untuk mencatat pemasukan, pengeluaran, dan transfer; mengatur anggaran; menabung dengan target; memantau laporan; serta mengelola transaksi rutin.

## Fitur

- Autentikasi email/password dengan session cookie (30 hari).
- Profil pengguna: ubah nama, email/username, dan password; menu profil + logout lewat avatar.
- Multi-rekening bank, e-wallet, tunai, dan lainnya.
- Pencatatan pemasukan, pengeluaran, transfer antar rekening, dan saldo awal.
- Buku besar (ledger) dengan pembatalan transaksi (void) yang dapat diaudit.
- Kategori default otomatis untuk setiap pengguna baru (11 pengeluaran, 5 pemasukan).
- Anggaran bulanan per kategori dengan status aman/hampir/melewati batas dan salin dari bulan sebelumnya.
- Tujuan tabungan (dana darurat, pribadi, pembelian, perjalanan) dengan kontribusi/penarikan dan progres otomatis.
- Transaksi rutin harian/mingguan/bulanan/tahunan dengan jadwal dan konfirmasi posting.
- Notifikasi in-app: pengingat jatuh tempo, peringatan anggaran, progres tabungan, evaluasi bulanan.
- Insight keuangan: rasio tabungan, kategori terbesar, status anggaran, dana darurat, estimasi target, rekomendasi.
- Laporan harian/mingguan/bulanan/tahunan + export CSV, Excel, dan PDF.
- Tema terang/gelap dengan preferensi tersimpan di browser dan mengikuti tema sistem saat pertama dibuka.
- Backup/restore seluruh data keuangan dalam format JSON.
- PWA: manifest, service worker (produksi), halaman fallback offline, dan antrean transaksi offline.

## Tech Stack

| Bagian           | Teknologi                              |
| ---------------- | -------------------------------------- |
| Framework        | Next.js 16 (App Router, Turbopack)     |
| UI               | React 19, Tailwind CSS 4, lucide-react |
| Bahasa           | TypeScript 5 (strict)                  |
| Database         | PostgreSQL 16 + Prisma ORM 6           |
| Validasi         | Zod 4                                  |
| Password hashing | `@node-rs/argon2`                      |
| Export           | ExcelJS (Excel), PDFKit (PDF)          |
| Deploy           | Vercel + Supabase PostgreSQL           |

## Prasyarat

- Node.js **20.9+** (disarankan Node 22 LTS) dan npm 10+.
- PostgreSQL 16, baik lokal, Docker, atau layanan cloud (Supabase/Neon).
- Git (opsional) dan Docker (opsional, untuk database lokal cepat).

## Mulai Cepat (Development)

### 1. Masuk ke folder proyek dan install dependency

```powershell
cd C:\Development\RiFinTrack
npm install
```

### 2. Siapkan environment

```powershell
Copy-Item .env.example .env
```

Buka `.env`, lalu isi minimal `DATABASE_URL`, `DIRECT_URL`, dan kredensial seed.

#### Opsi A - PostgreSQL lewat Docker (paling cepat)

```powershell
docker run -d --name rifintrack-pg `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=rifintrack `
  -p 55432:5432 `
  postgres:16-alpine
```

Gunakan port `55432` agar tidak bentrok dengan PostgreSQL lokal:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:55432/rifintrack"
DIRECT_URL="postgresql://postgres:postgres@localhost:55432/rifintrack"
```

Jika container sudah pernah dibuat:

```powershell
docker start rifintrack-pg
docker exec rifintrack-pg pg_isready -U postgres
```

> `DIRECT_URL` wajib diisi karena `prisma/schema.prisma` memakai `directUrl`. Prisma CLI membaca `.env` melalui `prisma.config.ts`.

### 3. Generate Prisma Client dan jalankan migrasi

```powershell
npm run db:generate
npm run db:deploy
```

Untuk development yang akan mengubah schema, gunakan:

```powershell
npx prisma migrate dev --name nama_perubahan
```

`migrate dev` otomatis membuat migrasi baru, menerapkannya, dan menjalankan seed bila dikonfigurasi. `migrate deploy` hanya menerapkan migrasi yang sudah ada (cocok untuk CI/produksi).

### 4. Isi data development (opsional)

Pastikan variabel berikut ada di `.env` sebelum seed:

```env
SEED_USER_NAME="Development User"
SEED_USER_EMAIL="dev@example.com"
SEED_USER_PASSWORD="GantiDenganPasswordKuat123!"
```

Lalu jalankan:

```powershell
npm run db:seed
```

Seed bersifat idempotent dan membuat:

- 1 user development.
- 16 kategori default.
- 4 rekening contoh (BNI, SeaBank, DANA, Tunai) dengan saldo awal 0.
- 1 anggaran bulan berjalan beserta limit per kategori.

### 5. Jalankan aplikasi

```powershell
npm run dev
```

Buka `http://localhost:3000`.

- Login memakai `SEED_USER_EMAIL` dan `SEED_USER_PASSWORD`, atau
- Daftar akun baru lewat `/register` (kategori default dibuat otomatis).

## Scripts

| Perintah              | Fungsi                                         |
| --------------------- | ---------------------------------------------- |
| `npm run dev`         | Menjalankan development server (Turbopack).    |
| `npm run build`       | Build produksi.                                |
| `npm run start`       | Menjalankan hasil build produksi.              |
| `npm run lint`        | ESLint seluruh proyek.                         |
| `npx tsc --noEmit`    | Typecheck tanpa menghasilkan file.             |
| `npm run db:generate` | Generate Prisma Client.                        |
| `npm run db:migrate`  | `prisma migrate dev` untuk development.        |
| `npm run db:deploy`   | Terapkan migrasi yang sudah ada (CI/produksi). |
| `npm run db:status`   | Cek status migrasi database.                   |
| `npm run db:seed`     | Jalankan seed development.                     |
| `npm run db:studio`   | Buka Prisma Studio.                            |
| `npm run db:validate` | Validasi schema Prisma.                        |
| `npm run db:format`   | Rapikan format schema Prisma.                  |

## Build dan Deploy

### Build lokal

```powershell
npm run build
npm run start
```

## Contributing

Contributions are welcome! If you find issues or have improvements, please create a new issue or submit a pull request.

## License

This project is licensed under the [MIT License](LICENSE).

Happy coding!
