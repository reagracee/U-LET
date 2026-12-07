# Database: US-11 — Withdraw Saldo Utama U-Let (Tarik Tunai Berbasis Kode & Barcode)

## Tabel withdraw_methods
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik metode penarikan tunai |
| kode_metode | string | Kode metode penarikan (`INDOMARET`, `ALFAMART`, `ATM_BANK`) |
| nama_metode | string | Nama gerai retail atau mitra bank (misal: `Indomaret`, `Alfamart`, `ATM Bank`) |
| mendukung_barcode | boolean | Menandai apakah metode ini menghasilkan barcode (`true` untuk Indomaret/Alfamart, `false` untuk ATM Bank) |
| batas_minimum | number:decimal | Batas nominal minimum penarikan tunai |
| batas_maksimum | number:decimal | Batas nominal maksimum penarikan tunai |
| biaya_admin | number:decimal | Biaya administrasi tetap yang dikenakan untuk penarikan |
| status_aktif | boolean | Menandai apakah layanan penarikan tunai di mitra tersebut sedang aktif |

## Tabel withdraw_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi penarikan tunai |
| user_id | uuid | Pemilik akun pengguna yang melakukan penarikan (users.id) |
| withdraw_method_id | uuid | Referensi metode penarikan yang dipilih (withdraw_methods.id) |
| kode_transaksi_penarikan | string | Kode unik transaksi penarikan untuk dimasukkan/disebutkan saat pencairan |
| data_barcode | string | String/payload data untuk di-generate menjadi barcode (khusus Indomaret & Alfamart) |
| nominal_penarikan | number:decimal | Nominal uang tunai bersih yang akan dicairkan pengguna |
| biaya_admin | number:decimal | Biaya administrasi penarikan tunai yang dikenakan |
| total_saldo_ditahan | number:decimal | Total dana yang dipotong/ditahan dari Saldo Utama (`nominal_penarikan + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi 6-digit PIN U-Let sebelum penerbitan kode (`true`/`false`) |
| status_transaksi | string | Status eksekusi penarikan (`PENDING`, `SUCCESS`, `EXPIRED`) |
| status_refund | string | Status pengembalian dana jika kedaluwarsa (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| waktu_dibuat | Date | Tanggal dan waktu kode/barcode penarikan diterbitkan |
| waktu_kadaluarsa | Date | Batas waktu masa berlaku kode dan barcode (1 jam sejak diterbitkan) |
| waktu_dicairkan | Date | Tanggal dan waktu uang tunai berhasil diambil di gerai atau ATM mitra |

## Tabel withdraw_refund_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik log proses pengecekan status dan pengembalian dana (*refund*) |
| withdraw_transaction_id | uuid | Referensi transaksi penarikan yang kedaluwarsa (withdraw_transactions.id) |
| user_id | uuid | Pemilik akun penerima pengembalian dana (users.id) |
| nominal_dikembalikan | number:decimal | Total nominal dana yang dikembalikan ke Saldo Utama U-Let |
| status_pengecekan_mitra | string | Hasil verifikasi status *real-time* ke mitra sebelum *refund* (`UNUSED_CONFIRMED`, `IN_PROGRESS`) |
| status_eksekusi_refund | string | Status akhir pengembalian saldo (`SUCCESS`, `FAILED`) |
| waktu_refund | Date | Tanggal dan waktu dana berhasil dikembalikan ke Saldo Utama |