# Database: US-05 — Beranda Dashboard & E-Wallet Vault Aggregator

## Tabel user_dashboard_settings
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik pengaturan tampilan beranda pengguna |
| user_id | uuid | Pemilik akun (users.id) |
| mode_privasi_saldo | boolean | Status sensor/masking nominal saldo di dashboard (`true` = disembunyikan, `false` = ditampilkan) |
| total_saldo_agregasi | number:decimal | Hasil kalkulasi akumulasi total saldo dari seluruh e-wallet yang terhubung |
| waktu_sinkronisasi_terakhir | Date | Tanggal dan waktu terakhir perhitungan agregasi saldo diperbarui |

## Tabel connected_ewallets
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik keterhubungan e-wallet dalam vault |
| user_id | uuid | Pemilik akun U-Let (users.id) |
| nama_provider | string | Nama penyedia layanan e-wallet (misal: `GoPay`, `OVO`, `DANA`, `ShopeePay`) |
| url_logo_provider | string | Tautan/lokasi ikon atau logo resmi provider e-wallet |
| nomor_akun_ewallet | string | Nomor telepon atau ID akun yang terdaftar pada e-wallet terkait |
| saldo_saat_ini | number:decimal | Nominal saldo aktif terakhir yang berhasil ditarik dari provider |
| status_koneksi | string | Status keterhubungan akun (`CONNECTED`, `DISCONNECTED`, `TOKEN_EXPIRED`) |
| token_otorisasi_oauth | string | Token akses terenkripsi hasil otorisasi eksternal (OAuth SNAP BI) |
| waktu_terhubung | Date | Tanggal dan waktu e-wallet pertama kali dihubungkan ke vault |
| waktu_pembaruan_saldo | Date | Tanggal dan waktu terakhir saldo e-wallet disinkronkan |

## Tabel dashboard_recent_activities
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik catatan ringkasan aktivitas transaksi pada widget beranda |
| user_id | uuid | Pemilik aktivitas transaksi (users.id) |
| transaction_id | uuid | Referensi ID transaksi asli dari tabel mutasi utama |
| jenis_transaksi | string | Kategori aktivitas cepat (`KIRIM`, `TOP_UP`, `QRIS`, `PPOB`) |
| metode_atau_tujuan | string | Keterangan singkat sumber/tujuan (misal: `Transfer Bank`, `Virtual Account`, `GoPay`) |
| nominal | number:decimal | Nominal transaksi yang ditampilkan pada ringkasan mutasi terbaru |
| arah_arus_dana | string | Indikator masuk atau keluar (`IN` / `OUT`) |
| waktu_transaksi | Date | Tanggal dan waktu terjadinya transaksi secara kronologis |