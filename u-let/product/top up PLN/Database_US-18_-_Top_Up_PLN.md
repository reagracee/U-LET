# Database: US-18 — Top Up PLN (Token, Pascabayar, & Non-Taglis)

## Tabel pln_token_products
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik produk nominal token listrik PLN prabayar |
| kode_produk_biller | string | Kode SKU/produk resmi pada sistem *biller* PLN |
| nominal_token | number:decimal | Besaran nominal token listrik yang dipilih (misal: `20000`, `50000`, `100000`) |
| harga_jual | number:decimal | Harga dasar pembelian token listrik |
| biaya_admin | number:decimal | Biaya administrasi transaksi PLN |
| status_tersedia | boolean | Menandai apakah produk token sedang tersedia dari penyedia layanan |
| waktu_diperbarui | Date | Tanggal dan waktu pembaruan harga atau ketersediaan produk |

## Tabel pln_inquiries
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik hasil pengecekan (*inquiry*) data pelanggan dan tagihan PLN |
| user_id | uuid | Pemilik akun pengguna yang melakukan pengecekan (users.id) |
| jenis_layanan_pln | string | Kategori layanan PLN (`TOKEN`, `POSTPAID`, `NON_TAGLIS`) |
| nomor_pelanggan_atau_meter | string | ID Pelanggan, Nomor Meter, atau Nomor Registrasi layanan PLN |
| nama_pelanggan | string | Nama pelanggan terdaftar pada sistem PLN (biasanya tersensor sebagian) |
| tarif_dan_daya | string | Golongan tarif dan kapasitas daya listrik (misal: `R1 / 1300 VA`) |
| periode_tagihan | string | Bulan/tahun periode tagihan (khusus layanan `POSTPAID`) |
| jenis_transaksi_nontaglis | string | Nama jenis layanan non-tagihan listrik (khusus `NON_TAGLIS`, misal: `Pasang Baru`, `Ubah Daya`) |
| estimasi_kwh | number:decimal | Perkiraan jumlah kWh yang diperoleh berdasarkan tarif dan pajak (khusus `TOKEN`) |
| nominal_tagihan_pokok | number:decimal | Nominal pokok tagihan listrik atau biaya layanan dari PLN |
| biaya_admin | number:decimal | Biaya administrasi layanan PLN |
| total_tagihan | number:decimal | Total tagihan yang harus dibayarkan (`nominal_tagihan_pokok + biaya_admin`) |
| status_tagihan | string | Status hasil *inquiry* (`UNPAID`, `ALREADY_PAID`, `NOT_FOUND`) |
| waktu_inquiry | Date | Tanggal dan waktu pengecekan data ke server *biller* PLN |

## Tabel pln_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi pembayaran atau pembelian layanan PLN |
| user_id | uuid | Pemilik akun pengguna yang bertransaksi (users.id) |
| inquiry_id | uuid | Referensi hasil pengecekan data pelanggan PLN (pln_inquiries.id) |
| token_product_id | uuid | Referensi produk token prabayar jika jenis layanan `TOKEN` (pln_token_products.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk audit trail dan struk digital |
| jenis_layanan_pln | string | Kategori layanan yang dibayarkan (`TOKEN`, `POSTPAID`, `NON_TAGLIS`) |
| nomor_pelanggan_atau_meter | string | ID Pelanggan, Nomor Meter, atau Nomor Registrasi tujuan |
| nama_pelanggan | string | Snapshot nama pelanggan PLN saat transaksi dieksekusi |
| tarif_dan_daya | string | Snapshot golongan tarif dan daya listrik pelanggan |
| nomor_token_stroom | string | 20-digit kode token listrik (*Stroom Token*) untuk dimasukkan ke meteran (khusus `TOKEN`) |
| jumlah_kwh_didapat | number:decimal | Jumlah kWh aktual yang diterbitkan pada struk (khusus `TOKEN`) |
| nominal_pokok | number:decimal | Nominal pokok token atau tagihan PLN yang dibayarkan |
| biaya_admin | number:decimal | Biaya administrasi transaksi PLN |
| total_pembayaran | number:decimal | Total keseluruhan saldo yang dipotong (`nominal_pokok + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan sebelum transaksi diteruskan ke *biller* |
| status_transaksi | string | Status akhir transaksi (`PENDING`, `SUCCESS`, `FAILED`) |
| status_rekonsiliasi_refund | string | Status pengembalian dana jika transaksi gagal setelah saldo terpotong (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| referensi_biller_pln | string | Nomor referensi resmi dari PLN / *biller* sebagai bukti transaksi sah |
| jumlah_pengecekan_pending | number:int | Penghitung jumlah pengecekan status berkala untuk transaksi `PENDING` |
| waktu_transaksi | Date | Tanggal dan waktu inisiasi transaksi PLN |
| waktu_selesai | Date | Tanggal dan waktu status akhir (`SUCCESS` atau `FAILED`) diterima |