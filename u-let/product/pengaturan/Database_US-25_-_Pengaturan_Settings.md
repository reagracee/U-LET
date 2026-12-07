# Database: US-25 — Pengaturan (Settings)

## Tabel user_security_credentials
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik kredensial keamanan pengguna |
| user_id | uuid | Pemilik akun pengguna aktif (users.id) |
| pin_hash_aktif | string | Hash terenkripsi dari 6-digit PIN keamanan saat ini (tidak boleh plain text) |
| pin_hash_sebelumnya | string | Hash 6-digit PIN lama untuk validasi pencegahan penggunaan ulang PIN yang sama |
| jumlah_gagal_verifikasi | number:int | Penghitung percobaan salah input PIN saat verifikasi keamanan |
| status_kunci_pin | boolean | Menandai apakah perubahan atau akses PIN sedang terkunci sementara akibat gagal berulang |
| waktu_pin_diperbarui | Date | Tanggal dan waktu pembaruan terakhir kredensial PIN keamanan (`pin_updated_at`) |

## Tabel pin_change_audit_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik log audit perubahan 6-digit PIN keamanan |
| user_id | uuid | Pemilik akun pengguna yang melakukan pengubahan PIN (users.id) |
| status_verifikasi_pin_lama | boolean | Hasil validasi kecocokan input PIN Saat Ini (`true` = cocok, `false` = tidak cocok) |
| status_perubahan | string | Hasil akhir eksekusi perubahan PIN (`SUCCESS`, `FAILED_WRONG_OLD_PIN`, `FAILED_SAME_AS_OLD`, `FAILED_MISMATCH_CONFIRM`) |
| keterangan_validasi | string | Pesan keterangan hasil validasi atau alasan penolakan perubahan PIN |
| waktu_percobaan | Date | Tanggal dan waktu pengguna menekan tombol Simpan pada formulir Ubah PIN Masuk |

## Tabel user_settings_navigation_hub
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik konfigurasi ringkasan pusat navigasi pengaturan pengguna |
| user_id | uuid | Pemilik akun pengguna aktif (users.id) |
| profile_id | uuid | Referensi data profil utama pengguna pada modul US-06 (user_profiles.id) |
| jumlah_ewallet_tertaut | number:int | Ringkasan jumlah akun e-wallet aktif yang terhubung pada modul US-07 |
| waktu_akses_settings_terakhir | Date | Tanggal dan waktu terakhir pengguna membuka pusat navigasi Pengaturan |