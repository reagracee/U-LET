# Database: US-10 — Top Up Saldo U-Let

## Tabel topup_payment_methods
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik metode pembayaran top up |
| kode_metode | string | Kode unik kanal pembayaran (misal: `INDOMARET`, `ALFAMART`, `VA_BCA`, `GOPAY_DIRECT`) |
| nama_metode | string | Nama metode pembayaran yang ditampilkan kepada pengguna |
| kategori_metode | string | Kelompok metode (`REKOMENDASI_UTAMA` atau `METODE_ALTERNATIF`) |
| jenis_kanal | string | Tipe infrastruktur pembayaran (`RETAIL_OUTLET`, `BANK_TRANSFER`, `CONNECTED_EWALLET`, `QRIS`) |
| batas_minimum | number:decimal | Batas nominal minimum transaksi top up yang diizinkan |
| batas_maksimum | number:decimal | Batas nominal maksimum transaksi top up yang diizinkan |
| biaya_admin | number:decimal | Biaya administrasi tetap yang dikenakan untuk metode ini |
| status_aktif | boolean | Menandai apakah metode pembayaran sedang tersedia dan aktif |

## Tabel topup_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi top up saldo |
| user_id | uuid | Pemilik akun pengguna yang melakukan pengisian saldo (users.id) |
| payment_method_id | uuid | Referensi metode pembayaran yang dipilih (topup_payment_methods.id) |
| kode_transaksi_unik | string | ID unik transaksi top up untuk referensi pengguna dan riwayat |
| nominal_topup | number:decimal | Nominal saldo pokok yang akan ditambahkan ke akun U-Let |
| biaya_admin | number:decimal | Biaya administrasi yang dikenakan pada transaksi ini |
| total_pembayaran | number:decimal | Total keseluruhan nominal yang harus dibayarkan (`nominal_topup + biaya_admin`) |
| kode_pembayaran | string | Nomor Virtual Account atau Kode Bayar gerai retail (Indomaret/Alfamart) |
| batas_waktu_bayar | Date | Tanggal dan waktu kedaluwarsa instruksi pembayaran (*expiry time*) |
| status_transaksi | string | Status pembayaran (`PENDING`, `SUCCESS`, `EXPIRED`, `FAILED`) |
| referensi_provider | string | Nomor referensi eksternal dari *Payment Provider* saat *webhook/callback* diterima |
| waktu_dibuat | Date | Tanggal dan waktu permintaan top up dibuat |
| waktu_dibayar | Date | Tanggal dan waktu pembayaran terverifikasi sukses oleh sistem |

## Tabel ulet_internal_wallets
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik dompet saldo internal U-Let |
| user_id | uuid | Pemilik dompet internal (users.id) |
| saldo_aktif | number:decimal | Nominal saldo internal U-Let yang tersedia saat ini |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir saldo internal diperbarui setelah top up |