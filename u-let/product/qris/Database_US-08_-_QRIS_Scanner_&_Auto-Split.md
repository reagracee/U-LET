# Database: US-08 — QRIS Scanner, Promo Hub, & Smart Auto-Split Engine

## Tabel qris_promos
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik promo QRIS aktif pada Promo Hub |
| kode_promo | string | Kode unik promosi (misal: `HEMATQRIS50`) |
| nama_provider | string | Nama provider e-wallet penyedia promo (misal: `GoPay`, `OVO`, `DANA`, `ShopeePay`) |
| judul_promo | string | Judul penawaran promo yang ditampilkan pada Draggable Promo Hub Sheet |
| deskripsi_syarat | string | Ketentuan syarat minimum transaksi dan batas maksimal cashback/diskon |
| nominal_potongan | number:decimal | Nilai diskon atau estimasi cashback yang diberikan |
| minimum_transaksi | number:decimal | Batas minimal tagihan QRIS agar promo dapat diterapkan |
| status_aktif | boolean | Menandai apakah promo sedang aktif berlaku (`true`/`false`) |
| waktu_berlaku_mulai | Date | Tanggal dan waktu dimulainya periode promo |
| waktu_berlaku_selesai | Date | Tanggal dan waktu berakhirnya periode promo |

## Tabel qris_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik internal transaksi QRIS |
| user_id | uuid | Pemilik akun pengguna yang melakukan pembayaran (users.id) |
| kode_transaksi_unik | string | ID unik resi digital transaksi dengan format `ULET-XXXXXX` |
| metode_pemindaian | string | Metode input QRIS (`LIVE_CAMERA` atau `GALLERY_UPLOAD`) |
| payload_qris_mentah | string | String data mentah hasil parsing QRIS |
| nama_merchant | string | Nama merchant tujuan pembayaran hasil parsing QRIS |
| nmid_merchant | string | Nomor National Merchant ID (NMID) resmi dari QRIS |
| kota_merchant | string | Lokasi kota merchant terdaftar pada payload QRIS |
| total_tagihan | number:decimal | Nominal total tagihan QRIS yang harus dibayarkan |
| total_diskon_promo | number:decimal | Total potongan harga dari promo e-wallet yang diterapkan |
| total_bayar_akhir | number:decimal | Total bersih dana yang didebit dari seluruh kombinasi e-wallet |
| mode_alokasi | string | Metode pembagian saldo yang dipilih (`SMART_AUTO_SPLIT` atau `CUSTOM_MANUAL`) |
| terverifikasi_pin | boolean | Status otorisasi PIN 6-digit pengguna sebelum eksekusi |
| status_settlement_snap | string | Status eksekusi atomik SNAP BI (`PENDING`, `SETTLED`, `ROLLED_BACK`, `FAILED`) |
| waktu_transaksi | Date | Tanggal dan waktu transaksi QRIS dieksekusi |

## Tabel qris_wallet_allocations
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rincian pemotongan saldo per e-wallet |
| qris_transaction_id | uuid | Referensi transaksi induk QRIS (qris_transactions.id) |
| user_id | uuid | Pemilik akun pengguna (users.id) |
| connection_id | uuid | Referensi koneksi e-wallet sumber dana (user_ewallet_connections.id) |
| promo_id | uuid | Referensi promo yang diterapkan pada e-wallet ini jika ada (qris_promos.id) |
| nominal_alokasi | number:decimal | Porsi nominal saldo yang dipotong dari e-wallet ini |
| nominal_potongan_promo | number:decimal | Nilai diskon/cashback spesifik yang didapat pada alokasi e-wallet ini |
| status_debit_provider | string | Status pemotongan saldo pada API provider (`SUCCESS`, `FAILED`, `REVERSED`) |
| referensi_snap_provider | string | Nomor referensi settlement dari masing-masing mitra e-wallet |
| waktu_eksekusi | Date | Tanggal dan waktu pemotongan saldo pada provider dieksekusi |