# Database: US-01 — Landing Page & Splash Screen

## Tabel app_sessions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik setiap sesi pembukaan aplikasi |
| sudah_lihat_landing | boolean | Menandai apakah halaman pembuka sudah tampil |
| pilihan_aksi | string | Aksi yang dipilih pengguna (daftar atau masuk) |
| waktu_akses | Date | Tanggal dan waktu pembukaan aplikasi |