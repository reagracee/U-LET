# Database: US-09 — Transfer (Setup, AI Allocation & Execution)

## Tabel transfer_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi transfer |
| user_id | uuid | Pemilik akun pengguna pengirim (users.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk resi digital |
| idempotency_key | string | Kunci unik pencegah eksekusi transaksi ganda (*double-charge*) |
| jenis_tujuan | string | Kategori tujuan pengiriman (`BANK_ACCOUNT` atau `EWALLET`) |
| provider_tujuan | string | Nama bank atau e-wallet tujuan (misal: `BCA`, `BRI`, `GoPay`, `DANA`) |
| nomor_rekening_tujuan | string | Nomor rekening bank atau nomor telepon e-wallet penerima |
| nama_penerima | string | Nama lengkap pemilik rekening tujuan hasil *account inquiry* |
| nominal_transfer | number:decimal | Nominal dana bersih yang diterima oleh pihak penerima |
| total_biaya_admin | number:decimal | Akumulasi seluruh biaya administrasi dari sumber dana terpilih |
| total_debit_keseluruhan | number:decimal | Total keseluruhan dana yang ditarik (`nominal_transfer + total_biaya_admin`) |
| metode_alokasi | string | Metode pembagian sumber dana (`SMART_AI` atau `MANUAL`) |
| terverifikasi_pin | boolean | Status validasi otentikasi 6-digit PIN pengguna (`true`/`false`) |
| status_transaksi | string | Status akhir eksekusi atomik (`PENDING`, `SUCCESS`, `FAILED`, `REFUND_PENDING`, `REFUNDED`) |
| catatan_transaksi | string | Catatan tambahan atau pesan keterangan kegagalan/timeout (jika ada) |
| waktu_dibuat | Date | Tanggal dan waktu inisiasi rincian transfer dibuat |
| waktu_selesai | Date | Tanggal dan waktu transaksi transfer selesai dieksekusi |

## Tabel transfer_source_allocations
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rincian alokasi penarikan dana per sumber wallet |
| transfer_transaction_id | uuid | Referensi transaksi induk transfer (transfer_transactions.id) |
| user_id | uuid | Pemilik akun pengguna pengirim (users.id) |
| connection_id | uuid | Referensi koneksi sumber dana/e-wallet asal (user_ewallet_connections.id) |
| disarankan_ai | boolean | Menandai apakah alokasi sumber dana ini merupakan rekomendasi Smart AI |
| nominal_alokasi_pokok | number:decimal | Porsi nominal pokok yang ditarik dari sumber dana ini |
| biaya_admin_sumber | number:decimal | Biaya administrasi spesifik yang dikenakan pada sumber dana ini |
| total_debit_sumber | number:decimal | Total dana yang didebit dari sumber ini (`nominal_alokasi_pokok + biaya_admin_sumber`) |
| status_debit | string | Status pendebitan pada provider sumber (`PENDING`, `SUCCESS`, `FAILED`, `REVERSED`) |
| nomor_referensi_provider | string | Nomor referensi bukti debit/reversal dari API mitra e-wallet/bank asal |
| waktu_eksekusi_debit | Date | Tanggal dan waktu proses pendebitan atau pengembalian dana dieksekusi |