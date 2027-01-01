# TokoRobux

Toko digital Roblox — menyediakan kebutuhan Roblox anda dengan harga termurah dan amanah.

## Fitur
- Halaman utama: banner geser, kategori, FAQ
- Top up Robux: pilih paket 100–5.000 atau isi sendiri 10–5.000 (kelipatan 10), cek username + avatar Roblox langsung, pilih QRIS atau Virtual Account, lalu bayar lewat popup Midtrans
- Halaman pesanan: daftar transaksi (bisa cari + filter status), detail pesanan yang statusnya update sendiri, dan bukti pengiriman dari owner
- Katalog Item Limited di /item-roblox (ada pencarian)
- Login/daftar pakai email + password
- Panel owner di /owner: Pesanan (tandai dibayar / selesai + upload bukti), Katalog (tambah, edit, hapus item + upload gambar), Harga, Keuangan, Member ID

## Teknologi
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 6, PostgreSQL (Neon), Midtrans Snap, Vercel.

## Environment
| Key | Isi |
|---|---|
| DATABASE_URL | Postgres pooled (Neon) |
| DATABASE_URL_UNPOOLED | Postgres direct |
| SESSION_SECRET | string random panjang buat cookie sesi |
| OWNER_EMAIL / OWNER_PASSWORD | akun owner (dipakai prisma/seed.ts) |
| MIDTRANS_SERVER_KEY / MIDTRANS_CLIENT_KEY | key Midtrans (sandbox/production) |
| MIDTRANS_IS_PRODUCTION | false kalau sandbox |
| APP_URL | URL situs, misal https://toko-robux-henna.vercel.app |

## Jalankan di komputer

    npm install
    copy .env.example .env
    npx prisma db push
    npx tsx prisma/seed.ts
    npm run dev

Isi .env dulu sebelum perintah di atas.

## Akun owner
Buka /login, masuk pakai OWNER_EMAIL dan OWNER_PASSWORD dari .env, lalu masuk ke /owner.

## Deploy ke Vercel
Push ke branch main, Vercel bakal deploy sendiri. Isi Environment Variables di Vercel, lalu Redeploy.
Di dashboard Midtrans (Settings → Payment → Notification URL), isi: https://domain-kamu/api/payments/midtrans/webhook

## Alur bayar
1. Pembeli buka /robux, isi data, klik Bayar Sekarang → muncul popup Midtrans (QRIS atau VA sesuai pilihan).
2. Setelah bayar, Midtrans kirim notifikasi ke /api/payments/midtrans/webhook, status pesanan jadi PAID.
3. Halaman pesanan juga cek status ke Midtrans langsung, jadi kalau notifikasi telat tetap ke-update.
4. Owner buka /owner → Tandai Selesai → upload bukti → pembeli lihat bukti di /pesanan/[no].