# Database: US-15 — Isi Ulang Pulsa (Cellular Top-Up)

## Tabel cellular_operators
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik operator seluler yang didukung U-Let |
| kode_operator | string | Kode unik operator (`TELKOMSEL`, `XL`, `AXIS`, `INDOSAT`, `TRI`, `SMARTFREN`) |
| nama_operator | string | Nama resmi operator seluler |
| daftar_prefix_nomor | string | Pola awalan nomor HP untuk deteksi otomatis operator (misal: `0811,0812,0852`) |
| url_logo_operator | string | Tautan/lokasi ikon atau logo operator seluler |
| status_aktif | boolean | Menandai apakah layanan operator sedang aktif |

## Tabel pulsa_products
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik produk nominal pulsa dari penyedia layanan (*biller*) |
| operator_id | uuid | Referensi operator seluler pemilik produk (cellular_operators.id) |
| kode_produk_biller | string | Kode SKU/produk resmi pada sistem *biller* PPOB |
| nominal_pulsa | number:decimal | Besaran nominal pulsa yang masuk ke nomor tujuan (misal: `10000`, `25000`, `50000`) |
| harga_jual | number:decimal | Harga dasar produk pulsa yang dibayarkan pengguna |
| biaya_admin | number:decimal | Biaya administrasi tambahan apabila berlaku |
| masa_berlaku_hari | number:int | Penambahan masa aktif kartu dalam satuan hari |
| status_tersedia | boolean | Menandai ketersediaan stok produk pulsa dari *biller* |
| waktu_diperbarui | Date | Tanggal dan waktu pembaruan harga atau ketersediaan produk |

## Tabel pulsa_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi pembelian pulsa |
| user_id | uuid | Pemilik akun pengguna yang melakukan transaksi (users.id) |
| operator_id | uuid | Referensi operator seluler tujuan yang teridentifikasi (cellular_operators.id) |
| product_id | uuid | Referensi produk nominal pulsa yang dipilih (pulsa_products.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk audit trail dan struk digital |
| nomor_hp_tujuan | string | Nomor telepon seluler tujuan pengisian pulsa (nomor sendiri atau pihak lain) |
| apakah_nomor_sendiri | boolean | Menandai apakah nomor tujuan sama dengan nomor terdaftar akun U-Let |
| nominal_pulsa | number:decimal | Besaran nominal pulsa yang dibeli |
| harga_produk | number:decimal | Harga jual produk pulsa saat transaksi berlangsung |
| biaya_admin | number:decimal | Biaya administrasi transaksi (jika ada) |
| total_pembayaran | number:decimal | Total keseluruhan saldo yang dipotong (`harga_produk + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan sebelum transaksi diteruskan ke *biller* |
| status_transaksi | string | Status akhir transaksi (`PENDING`, `SUCCESS`, `FAILED`) |
| status_rekonsiliasi_refund | string | Status pengembalian dana jika transaksi gagal setelah saldo terpotong (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| serial_number_biller | string | Nomor SN/referensi bukti pengisian sukses dari operator/biller |
| jumlah_pengecekan_pending | number:int | Penghitung jumlah pengecekan status berkala untuk transaksi `PENDING` |
| waktu_transaksi | Date | Tanggal dan waktu inisiasi transaksi pembelian pulsa |
| waktu_selesai | Date | Tanggal dan waktu status akhir (`SUCCESS` atau `FAILED`) diterima |