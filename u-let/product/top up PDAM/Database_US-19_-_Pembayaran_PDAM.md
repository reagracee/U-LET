# Database: US-19 — Pembayaran PDAM (Water Bill Payment)

## Tabel pdam_companies
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik perusahaan PDAM daerah yang terintegrasi |
| kode_pdam_biller | string | Kode unik penyedia layanan PDAM pada sistem *biller* PPOB |
| nama_perusahaan | string | Nama resmi perusahaan PDAM (misal: `PDAM Tirta Pakuan Kota Bogor`, `PDAM Tirta Asasta Kota Depok`) |
| provinsi | string | Nama provinsi wilayah layanan PDAM |
| kabupaten_kota | string | Nama kabupaten atau kota wilayah cakupan layanan |
| biaya_admin | number:decimal | Biaya administrasi transaksi pembayaran PDAM |
| status_aktif | boolean | Menandai apakah layanan pembayaran untuk PDAM ini sedang aktif |
| waktu_diperbarui | Date | Tanggal dan waktu pembaruan data perusahaan atau biaya admin PDAM |

## Tabel pdam_bill_inquiries
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik hasil pengecekan (*inquiry*) tagihan air PDAM |
| user_id | uuid | Pemilik akun pengguna yang melakukan pengecekan (users.id) |
| pdam_company_id | uuid | Referensi perusahaan PDAM yang dipilih (pdam_companies.id) |
| nomor_pelanggan | string | ID Pelanggan PDAM yang dimasukkan pengguna |
| nama_pelanggan | string | Nama pemilik sambungan air terdaftar pada sistem PDAM |
| alamat_pelanggan | string | Alamat lokasi pelanggan terdaftar (jika tersedia dari *biller*) |
| golongan_tarif | string | Kategori/golongan tarif pelanggan PDAM (misal: `R2 - Rumah Tangga`) |
| periode_tagihan | string | Bulan/tahun atau daftar periode tagihan air yang belum dibayar |
| pemakaian_kubik | number:decimal | Jumlah volume pemakaian air dalam satuan meter kubik ($m^3$) |
| nominal_tagihan_pokok | number:decimal | Nominal pokok tagihan pemakaian air PDAM |
| nominal_denda | number:decimal | Nominal denda keterlambatan pembayaran (jika ada) |
| biaya_admin | number:decimal | Biaya administrasi layanan pembayaran PDAM |
| total_tagihan | number:decimal | Total tagihan keseluruhan (`nominal_tagihan_pokok + nominal_denda + biaya_admin`) |
| status_tagihan | string | Status hasil *inquiry* (`UNPAID`, `ALREADY_PAID`, `NOT_FOUND`) |
| waktu_inquiry | Date | Tanggal dan waktu pengecekan tagihan ke server *biller* PDAM |

## Tabel pdam_transactions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi pembayaran tagihan air PDAM |
| user_id | uuid | Pemilik akun pengguna yang bertransaksi (users.id) |
| pdam_company_id | uuid | Referensi perusahaan PDAM tujuan (pdam_companies.id) |
| inquiry_id | uuid | Referensi hasil pengecekan tagihan PDAM (pdam_bill_inquiries.id) |
| kode_referensi_transaksi | string | Nomor referensi unik transaksi untuk audit trail dan struk digital |
| nomor_pelanggan | string | ID Pelanggan PDAM yang dibayarkan |
| nama_pelanggan | string | Snapshot nama pelanggan PDAM saat transaksi dieksekusi |
| periode_tagihan | string | Snapshot periode tagihan air yang dilunasi |
| nominal_tagihan_pokok | number:decimal | Nominal pokok tagihan air PDAM yang dibayarkan |
| nominal_denda | number:decimal | Nominal denda keterlambatan yang dibayarkan |
| biaya_admin | number:decimal | Biaya administrasi transaksi PDAM |
| total_pembayaran | number:decimal | Total keseluruhan saldo yang dipotong (`nominal_tagihan_pokok + nominal_denda + biaya_admin`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan sebelum transaksi diteruskan ke *biller* |
| status_transaksi | string | Status akhir transaksi (`PENDING`, `SUCCESS`, `FAILED`) |
| status_rekonsiliasi_refund | string | Status pengembalian dana jika transaksi gagal setelah saldo terpotong (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`) |
| referensi_biller_pdam | string | Nomor referensi resmi pelunasan dari PDAM / *biller* |
| jumlah_pengecekan_pending | number:int | Penghitung jumlah pengecekan status berkala untuk transaksi `PENDING` |
| waktu_transaksi | Date | Tanggal dan waktu inisiasi transaksi pembayaran PDAM |
| waktu_selesai | Date | Tanggal dan waktu status akhir (`SUCCESS` atau `FAILED`) diterima |