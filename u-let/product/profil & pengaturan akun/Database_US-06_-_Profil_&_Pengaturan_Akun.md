# Database: US-06 — Profil & Pengaturan Akun

## Tabel user_profiles
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik profil pengguna |
| user_id | uuid | Pemilik akun (users.id) |
| nama_lengkap | string | Nama lengkap pengguna yang ditampilkan pada profil |
| url_foto_profil | string | Tautan/lokasi penyimpanan foto profil pengguna |
| nomor_hp | string | Nomor telepon seluler aktif terdaftar |
| email | string | Alamat email pengguna |
| status_verifikasi_email | boolean | Status apakah alamat email sudah terverifikasi (`true`/`false`) |
| status_kyc | string | Status verifikasi identitas KTP (`VERIFIED`, `UNVERIFIED`) |
| kode_referral | string | Kode unik referral pribadi milik pengguna |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir data profil diperbarui |

## Tabel user_preferences
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik preferensi pengaturan pengguna |
| user_id | uuid | Pemilik akun (users.id) |
| preferensi_bahasa | string | Pilihan bahasa antarmuka aplikasi (`ID` untuk Indonesia, `EN` untuk Inggris) |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir preferensi diubah |

## Tabel account_security_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik log keamanan dan perubahan kredensial akun |
| user_id | uuid | Pemilik akun yang melakukan aksi keamanan (users.id) |
| jenis_aksi | string | Jenis aktivitas keamanan (`UBAH_PIN`, `UBAH_NOMOR_HP`, `LOGOUT`, `HAPUS_AKUN`) |
| pin_hash_baru | string | Hash 6-digit PIN keamanan terbaru (diisi jika jenis aksi `UBAH_PIN`) |
| konfirmasi_penghapusan | boolean | Konfirmasi eksplisit pengguna untuk penghapusan akun permanen |
| status_eksekusi | string | Status proses aksi keamanan (`SUCCESS`, `FAILED`) |
| waktu_eksekusi | Date | Tanggal dan waktu dilakukannya perubahan keamanan atau keluar sesi |

## Tabel app_metadata
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik metadata informasi aplikasi |
| versi_aplikasi | string | Nomor versi rilis aplikasi/website U-Let saat ini |
| url_syarat_ketentuan | string | Tautan dokumen Syarat & Ketentuan layanan U-Let |
| url_kebijakan_privasi | string | Tautan dokumen Kebijakan Privasi pengguna U-Let |
| waktu_rilis | Date | Tanggal dan waktu pembaruan versi aplikasi |