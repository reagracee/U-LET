# Database: US-21 — Riwayat Transaksi Multi-Wallet & Audit Log

## Tabel unified_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik catatan mutasi transaksi gabungan |
| user_id | uuid | Pemilik akun pengguna pemilik mutasi (users.id) |
| kode_transaksi_unik | string | Nomor referensi unik transaksi untuk resi digital dan audit log (format `ULET-YYYYXXXXXXXX`) |
| jenis_transaksi | string | Kategori aktivitas transaksi (`QRIS`, `TRANSFER`, `TOP_UP`, `PPOB`, `CASH_WITHDRAWAL`, `DONATION`) |
| sumber_data | string | Asal pencatatan mutasi (`ULET_INTERNAL_EXECUTION` atau `EXTERNAL_EWALLET_SYNC`) |
| nama_pihak_terkait | string | Nama merchant, penerima transfer, atau sumber dana terkait (`counterparty_name`) |
| arah_arus_dana | string | Arah mutasi dana (`INFLOW` untuk pemasukan `+` atau `OUTFLOW` untuk pengeluaran `-`) |
| nominal_total | number:decimal | Total keseluruhan nominal mutasi transaksi (`total_amount`) |
| apakah_multi_source | boolean | Menandai apakah transaksi menggunakan pemotongan lebih dari satu e-wallet (`true`/`false`) |
| status_penyelesaian | string | Status akhir penyelesaian transaksi (`SNAP_SETTLED`, `PENDING`, `FAILED`, `REFUNDED`) |
| waktu_transaksi | Date | Tanggal dan waktu presisi eksekusi transaksi untuk pengurutan kronologis dan filter tanggal |
| waktu_disinkronkan | Date | Tanggal dan waktu data mutasi tercatat atau diperbarui pada sistem agregator |

## Tabel transaction_wallet_breakdowns
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rincian porsi pemotongan/penambahan dana per penyedia e-wallet |
| unified_transaction_id | uuid | Referensi transaksi induk gabungan (unified_transactions.id) |
| user_id | uuid | Pemilik akun pengguna (users.id) |
| connection_id | uuid | Referensi koneksi e-wallet terkait jika berasal dari e-wallet terhubung (user_ewallet_connections.id) |
| kode_provider | string | Kode penyedia sumber dana (misal: `GOPAY`, `OVO`, `DANA`, `SHOPEEPAY`, `ULET_MAIN`) |
| nama_provider | string | Nama resmi penyedia sumber dana yang ditampilkan pada resi digital |
| nominal_porsi | number:decimal | Nominal spesifik dana yang terpotong atau masuk pada provider e-wallet ini |
| referensi_settlement_provider | string | Nomor referensi resmi dari masing-masing penyedia e-wallet untuk audit log |
| urutan_tampilan | number:int | Urutan tampilan rincian sumber dana pada resi digital |

## Tabel mutation_export_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik riwayat pengunduhan laporan mutasi atau resi digital |
| user_id | uuid | Pemilik akun pengguna yang mengunduh laporan (users.id) |
| jenis_ekspor | string | Jenis dokumen yang diunduh (`MUTATION_REPORT` atau `SINGLE_RECEIPT`) |
| format_dokumen | string | Format file unduhan (`PDF` atau `CSV`) |
| tipe_filter_tanggal | string | Jenis filter waktu yang diterapkan (`PRESET_7D`, `PRESET_30D`, `PRESET_90D`, `CUSTOM_RANGE`, `SINGLE_TX`) |
| tanggal_mulai_filter | Date | Batas tanggal awal data transaksi yang diekspor |
| tanggal_akhir_filter | Date | Batas tanggal akhir data transaksi yang diekspor |
| total_transaksi_terekspor | number:int | Jumlah baris catatan mutasi yang disertakan dalam file laporan |
| waktu_unduh | Date | Tanggal dan waktu pengguna mengunduh laporan mutasi/resi |