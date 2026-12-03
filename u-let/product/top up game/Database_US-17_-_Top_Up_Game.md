# Database: US-17 — Top Up Game (Gaming Vouchers & Currency)

## Tabel game_catalogs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik katalog game yang tersedia di U-Let |
| kode_game | string | Kode unik game (misal: `MLBB`, `PUBGM`, `FREEFIRE`, `GENSHIN`, `VALORANT`) |
| nama_game | string | Nama resmi game yang ditampilkan pada katalog |
| url_logo_poster | string | Tautan/lokasi poster atau logo resmi game |
| memerlukan_zone_id | boolean | Menandai apakah game membutuhkan input Zone ID / Server ID selain User ID |
| petunjuk_format_akun | string | Panduan format pengisian akun game (misal: `Masukkan User ID dan Server ID`) |
| status_aktif | boolean | Menandai apakah layanan top up game sedang aktif |

## Tabel game_promo_banners
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik banner promosi khusus pada menu Top Up Game |
| game_id | uuid | Referensi game terkait jika promo spesifik untuk game tertentu (game_catalogs.id) |
| judul_banner | string | Judul promosi atau iklan penawaran game |
| url_gambar_banner | string | Tautan gambar banner promosi yang ditampilkan di halaman utama Top Up Game |
| status_aktif | boolean | Menandai apakah banner promosi sedang tayang (`true`/`false`) |
| waktu_mulai_tayang | Date | Tanggal dan waktu dimulainya penayangan banner promosi |
| waktu_selesai_tayang | Date | Tanggal dan waktu berakhirnya penayangan banner promosi |

## Tabel game_topup_products
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik produk mata uang virtual atau item top up game |
| game_id | uuid | Referensi game pemilik produk (game_catalogs.id) |
| kode_produk_biller | string | Kode SKU/produk resmi pada sistem *biller* top up game |
| nama_produk | string | Nama atau rincian item top up (misal: `86 Diamonds`, `60 UC`, `Weekly Diamond Pass`) |
| jumlah_mata_uang_virtual | number:int | Jumlah unit mata uang virtual utama yang diperoleh (jika berupa nominal angka) |
| harga_jual | number:decimal | Harga dasar produk top up game yang dibayarkan pengguna |
| biaya_admin | number:decimal | Biaya administrasi tambahan apabila berlaku |
| status_tersedia | boolean | Menandai ketersediaan stok produk dari penyedia layanan (*biller*) |
| waktu_diperbarui | Date | Tanggal dan waktu pembaruan harga atau ketersediaan produk |

## Tabel game_topup_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi pembelian top up game |
| user_id | uuid | Pemilik akun pengguna yang melakukan transaksi (users.id) |
| game_id | uuid | Referensi game yang dipilih (game_catalogs.id) |
| product_id | uuid | Referensi produk top up game yang dipilih (game_topup_products.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk audit trail dan struk digital |
| game_user_id | string | User ID akun game tujuan pengisian |
| game_zone_id | string | Zone ID atau Server ID akun game tujuan (jika diperlukan oleh game) |
| nickname_akun_game | string | Nama panggilan (*nickname*) akun game hasil validasi akun tujuan (jika tersedia) |
| nama_produk_dibeli | string | Snapshot nama produk atau jumlah mata uang virtual saat transaksi dieksekusi |
| harga_produk | number:decimal | Harga dasar produk top up game saat transaksi berlangsung |
| biaya_admin | number:decimal | Biaya administrasi transaksi (jika ada) |
| total_pembayaran | number:decimal | Total keseluruhan saldo yang dipotong (`harga_produk + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan sebelum transaksi diteruskan ke *biller* |
| status_transaksi | string | Status akhir transaksi (`PENDING`, `SUCCESS`, `FAILED`) |
| status_rekonsiliasi_refund | string | Status pengembalian dana jika transaksi gagal setelah saldo terpotong (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| referensi_biller | string | Nomor referensi bukti pengisian sukses dari penyedia layanan game |
| jumlah_pengecekan_pending | number:int | Penghitung jumlah pengecekan status berkala untuk transaksi `PENDING` |
| waktu_transaksi | Date | Tanggal dan waktu inisiasi transaksi top up game |
| waktu_selesai | Date | Tanggal dan waktu status akhir (`SUCCESS` atau `FAILED`) diterima |