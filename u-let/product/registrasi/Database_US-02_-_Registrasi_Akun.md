# Database: US-02 — Registrasi Akun (Nomor HP / Email & OTP)

## Tabel users
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik pengguna |
| nomor_hp | string | Nomor telepon seluler terdaftar |
| email | string | Alamat email terdaftar |
| pin_hash | string | Hash keamanan dari 6-digit PIN transaksi |
| status_verifikasi | boolean | Status apakah akun sudah terverifikasi OTP |
| waktu_daftar | Date | Tanggal dan waktu pendaftaran akun |

## Tabel otp_verifications
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik permintaan verifikasi OTP |
| user_id | uuid | Pemilik akun yang diverifikasi (users.id) |
| kode_otp | string | Kode verifikasi sekali pakai (OTP) |
| kanal_pengiriman | string | Media pengiriman OTP (SMS, WhatsApp, email) |
| sudah_terverifikasi | boolean | Status apakah kode OTP sudah berhasil diverifikasi |
| waktu_kadaluarsa | Date | Batas waktu kedaluwarsa kode OTP |