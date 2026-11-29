# Database: US-07 — Menghubungkan & Mengelola E-Wallet

## Tabel supported_ewallet_providers
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik penyedia layanan e-wallet yang didukung U-Let |
| kode_provider | string | Kode unik provider (misal: `GOPAY`, `OVO`, `DANA`, `SHOPEEPAY`) |
| nama_provider | string | Nama resmi penyedia layanan e-wallet |
| url_logo | string | Tautan/lokasi ikon atau logo resmi provider |
| status_layanan_aktif | boolean | Menandai apakah integrasi API provider sedang aktif (`true`/`false`) |
| waktu_diperbarui | Date | Tanggal dan waktu pembaruan konfigurasi provider |

## Tabel user_ewallet_connections
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik koneksi e-wallet milik pengguna |
| user_id | uuid | Pemilik akun U-Let (users.id) |
| provider_id | uuid | Referensi provider e-wallet yang dipilih (supported_ewallet_providers.id) |
| nomor_akun_ewallet | string | Nomor telepon atau identitas akun pada provider e-wallet |
| saldo_terkini | number:decimal | Nominal saldo terakhir yang disinkronkan dari API provider |
| status_koneksi | string | Status keterhubungan saat ini (`CONNECTED`, `DISCONNECTED`, `EXPIRED`, `FAILED`) |
| access_token_encrypted | string | Token akses API terenkripsi (tanpa menyimpan PIN/OTP pengguna) |
| refresh_token_encrypted | string | Token pembaruan akses API terenkripsi untuk otentikasi ulang |
| waktu_token_kadaluarsa | Date | Batas waktu masa berlaku token otorisasi API |
| waktu_terhubung | Date | Tanggal dan waktu akun e-wallet pertama kali berhasil dihubungkan |
| waktu_sinkronisasi_terakhir | Date | Tanggal dan waktu terakhir informasi saldo dan mutasi disinkronkan |

## Tabel ewallet_access_consents
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik catatan persetujuan akses data (*Data Access Consent*) |
| connection_id | uuid | Referensi koneksi e-wallet terkait (user_ewallet_connections.id) |
| user_id | uuid | Pemilik akun yang memberikan persetujuan (users.id) |
| ruang_lingkup_akses | string | Jenis data yang diizinkan untuk diakses (misal: `READ_BALANCE`, `READ_TRANSACTIONS`) |
| tujuan_penggunaan | string | Deskripsi tujuan penggunaan data yang disetujui pengguna |
| status_persetujuan | boolean | Status persetujuan aktif (`true` = disetujui, `false` = dicabut/*revoked*) |
| waktu_disetujui | Date | Tanggal dan waktu pengguna memberikan persetujuan akses data |
| waktu_berakhir_persetujuan | Date | Durasi/batas waktu berlakunya persetujuan akses data |
| waktu_dicabut | Date | Tanggal dan waktu pengguna mencabut persetujuan akses (jika ada) |

## Tabel ewallet_connection_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik log riwayat aktivitas penghubungan atau pemutusan e-wallet |
| user_id | uuid | Pemilik akun (users.id) |
| provider_id | uuid | Referensi provider e-wallet (supported_ewallet_providers.id) |
| jenis_aktivitas | string | Jenis proses (`CONNECT`, `REAUTH`, `DISCONNECT`, `SYNC_FAILED`) |
| status_hasil | string | Hasil eksekusi proses (`SUCCESS`, `FAILED`, `CANCELLED`) |
| keterangan_pesan | string | Pesan notifikasi hasil penghubungan atau alasan kegagalan/pembatalan |
| waktu_aktivitas | Date | Tanggal dan waktu kejadian tercatat |