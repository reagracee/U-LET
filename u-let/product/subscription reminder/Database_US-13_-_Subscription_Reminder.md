# Database: US-13 — Subscription Reminder & Billing Tracker

## Tabel user_subscriptions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik data langganan pengguna |
| user_id | uuid | Pemilik catatan langganan (users.id) |
| nama_layanan | string | Nama website atau layanan berbayar (misal: `Netflix`, `Spotify`, `YouTube Premium`, `Google One`) |
| nominal_pembayaran | number:decimal | Nominal biaya langganan per periode pembayaran |
| tanggal_jatuh_tempo | Date | Tanggal jatuh tempo pembayaran berikutnya |
| waktu_pengingat | string | Preferensi jadwal pengingat (`7_DAYS_BEFORE`, `3_DAYS_BEFORE`, `1_DAY_BEFORE`, `ON_DUE_DATE`) |
| frekuensi_pengingat | string | Frekuensi pengiriman pengingat (`ONCE` untuk satu kali, `DAILY` untuk setiap hari) |
| status_langganan | string | Status keaktifan langganan (`ACTIVE`, `INACTIVE`) |
| waktu_dibuat | Date | Tanggal dan waktu catatan langganan pertama kali ditambahkan |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir data atau tanggal jatuh tempo diperbarui |

## Tabel subscription_reminder_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik riwayat pengiriman notifikasi pengingat langganan |
| subscription_id | uuid | Referensi langganan terkait (user_subscriptions.id) |
| user_id | uuid | Pemilik akun penerima notifikasi (users.id) |
| tanggal_jatuh_tempo_target | Date | Tanggal jatuh tempo tagihan yang diingatkan pada siklus tersebut |
| judul_notifikasi | string | Judul pengingat tagihan langganan yang dikirim ke pengguna |
| pesan_notifikasi | string | Isi rincian pengingat (nama layanan, nominal tagihan, dan sisa hari jatuh tempo) |
| status_pengiriman | string | Status eksekusi pengingat (`SCHEDULED`, `SENT`, `CANCELLED`) |
| sudah_dibaca | boolean | Status apakah pengguna sudah membaca notifikasi pengingat |
| waktu_dijadwalkan | Date | Tanggal dan waktu notifikasi dijadwalkan untuk dikirim |
| waktu_terkirim | Date | Tanggal dan waktu notifikasi aktual berhasil dikirimkan |