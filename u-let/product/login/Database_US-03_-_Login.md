# Database: US-03 — Login & Autentikasi Pengguna

## Tabel user_devices
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik data perangkat pengguna |
| user_id | uuid | Pemilik perangkat (users.id) |
| device_id | string | Identifikasi unik perangkat keras |
| apakah_terpercaya | boolean | Status apakah perangkat sudah terverifikasi |
| biometrik_aktif | boolean | Status aktivasi login biometrik di perangkat |
| waktu_terakhir_login | Date | Waktu terakhir perangkat digunakan untuk masuk |

## Tabel auth_sessions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik sesi login pengguna |
| user_id | uuid | Pemilik sesi aktif (users.id) |
| device_id | uuid | Perangkat yang digunakan untuk sesi ini (user_devices.id) |
| session_token | string | Token akses sesi autentikasi aktif |
| percobaan_gagal | number:int | Jumlah percobaan salah memasukkan PIN |
| terkunci_sampai | Date | Batas waktu pembatasan sementara (lockout) jika gagal berulang |
| waktu_login | Date | Tanggal dan waktu sesi login berhasil dibuat |