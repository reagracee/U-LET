# Database: US-16 — Isi Ulang Paket Data (Cellular Data Package Top-Up)

## Tabel data_package_products
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik produk paket data dari penyedia layanan (*biller*) |
| operator_id | uuid | Referensi operator seluler pemilik paket (cellular_operators.id) |
| kode_produk_biller | string | Kode SKU/produk resmi paket data pada sistem *biller* PPOB |
| nama_paket | string | Nama paket internet yang ditampilkan kepada pengguna (misal: `Combo Sakti 15GB`, `Xtra Combo Plus`) |
| rincian_kuota | string | Rincian kapasitas kuota dan fasilitas tambahan (misal: `10GB Utama + 5GB Aplikasi + Unlimited Nelpon`) |
| masa_berlaku_hari | number:int | Masa berlaku aktif paket data dalam satuan hari (misal: `7`, `30`) |
| harga_jual | number:decimal | Harga jual produk paket data yang dibayarkan pengguna |
| biaya_admin | number:decimal | Biaya administrasi tambahan apabila berlaku |
| status_tersedia | boolean | Menandai ketersediaan stok paket data dari *biller* |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir pembaruan rincian atau harga paket data |

## Tabel data_package_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi pembelian paket data |
| user_id | uuid | Pemilik akun pengguna yang melakukan transaksi (users.id) |
| operator_id | uuid | Referensi operator seluler tujuan yang teridentifikasi (cellular_operators.id) |
| product_id | uuid | Referensi produk paket data yang dipilih (data_package_products.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk audit trail dan struk digital |
| nomor_hp_tujuan | string | Nomor telepon seluler tujuan pengisian paket data (nomor sendiri atau pihak lain) |
| apakah_nomor_sendiri | boolean | Menandai apakah nomor tujuan sama dengan nomor terdaftar akun U-Let |
| nama_paket_dibeli | string | Snapshot nama paket data saat transaksi dieksekusi |
| rincian_paket_dibeli | string | Snapshot rincian kuota, fasilitas, dan masa berlaku saat transaksi dieksekusi |
| harga_paket | number:decimal | Harga dasar paket data saat transaksi berlangsung |
| biaya_admin | number:decimal | Biaya administrasi transaksi (jika ada) |
| total_pembayaran | number:decimal | Total keseluruhan saldo yang dipotong (`harga_paket + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan sebelum transaksi diteruskan ke *biller* |
| status_transaksi | string | Status akhir transaksi (`PENDING`, `SUCCESS`, `FAILED`) |
| status_rekonsiliasi_refund | string | Status pengembalian dana jika transaksi gagal setelah saldo terpotong (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| serial_number_biller | string | Nomor SN/referensi bukti aktivasi paket sukses dari operator/biller |
| jumlah_pengecekan_pending | number:int | Penghitung jumlah pengecekan status berkala untuk transaksi `PENDING` |
| waktu_transaksi | Date | Tanggal dan waktu inisiasi transaksi pembelian paket data |
| waktu_selesai | Date | Tanggal dan waktu status akhir (`SUCCESS` atau `FAILED`) diterima |