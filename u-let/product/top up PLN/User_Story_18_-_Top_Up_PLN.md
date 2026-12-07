# US-18 — Top Up PLN (Token, Pascabayar, & Non-Taglis)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** melakukan pembayaran layanan listrik PLN melalui pilihan Token, Pascabayar, atau Non-Taglis dengan memasukkan ID Pelanggan atau Nomor Meter,  
> **Agar** saya dapat membeli token listrik maupun membayar tagihan dan layanan PLN lainnya dengan mudah melalui U-LET serta memperoleh bukti transaksi.

**Output:** Pembelian token listrik atau pembayaran tagihan/layanan PLN berhasil diproses, nomor token (Stroom Token) atau bukti pembayaran diterbitkan, dan status transaksi tercatat dengan jelas (`Berhasil`, `Pending`, atau `Gagal`).

---

## 2. Deskripsi Fitur & Fungsionalitas
Top Up PLN merupakan fitur terintegrasi yang memungkinkan pengguna U-LET melakukan pembelian token listrik prabayar, pembayaran tagihan listrik pascabayar, dan pembayaran layanan Non-Taglis PLN.

### A. Halaman Utama & Pilihan Layanan
* Sistem menyediakan kolom input ID Pelanggan atau Nomor Meter beserta validasi format yang ketat.
* Terdapat tiga pilihan jenis layanan utama:
  * **Token PLN (Prabayar):** Pembelian token listrik untuk meteran prabayar berdasarkan pilihan nominal harga dan perkiraan kWh.
  * **Pascabayar:** Pembayaran tagihan listrik bulanan berdasarkan data tagihan aktual dari penyedia layanan.
  * **Non-Taglis:** Pembayaran layanan non-tagihan listrik bulanan (seperti penyambungan baru, perubahan daya, penyambungan sementara, dll).

### B. Konfirmasi & Proses Pembayaran
* Sistem menampilkan halaman konfirmasi yang memuat rincian pelanggan, jenis layanan, rincian pembelian/tagihan, serta total pembayaran (termasuk biaya administrasi jika berlaku).
* Transaksi diproses setelah pengguna memberikan konfirmasi pembayaran, validasi saldo, dan penyelesaian autentikasi keamanan.

### C. Struk & Status Transaksi
* Struk diterbitkan memuat informasi lengkap dan nomor referensi transaksi.
* Khusus pembelian **Token PLN**, struk menampilkan nomor token listrik (*Stroom Token*) untuk dimasukkan ke meteran.
* Status transaksi terbagi atas:
  * **Berhasil (`SUCCESS`):** Transaksi sukses dan saldo terpotong permanen.
  * **Pending (`PENDING`):** Menunggu konfirmasi dari penyedia layanan dengan pengecekan berkala tanpa duplikasi eksekusi.
  * **Gagal (`FAILED`):** Transaksi dibatalkan; apabila saldo terlanjur terdebit, sistem memicu verifikasi dan pengembalian dana (*refund/reconciliation*) secara otomatis.

---

## 3. Ketentuan Sistem & Aturan Bisnis (Business Rules)
* **BR-01:** Pengguna wajib memilih salah satu jenis layanan (Token, Pascabayar, atau Non-Taglis) dan memasukkan nomor identifikasi yang valid sebelum melanjutkan transaksi.
* **BR-02:** Perkiraan jumlah kWh pada Token PLN dihitung berdasarkan tarif, golongan pelanggan, pajak, dan komponen biaya resmi lainnya.
* **BR-03:** Pembayaran tagihan Pascabayar hanya dapat dilakukan jika data tagihan ditemukan dan belum dinyatakan lunas.
* **BR-04:** Transaksi berstatus *Pending* tidak boleh diproses ulang secara otomatis (*double-processing*) sebelum memperoleh kepastian status akhir.
* **BR-05:** Jika transaksi gagal namun saldo terlanjur terdebit, sistem wajib menjalankan rekonsiliasi dan pengembalian dana (*refund*) ke akun pengguna.
* **BR-06:** Setiap transaksi wajib memiliki nomor referensi unik sebagai audit *trail* sistem.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan kolom ID Pelanggan/Nomor Meter pada bagian atas halaman Top Up PLN.
* **AC-02:** Sistem menampilkan tiga pilihan layanan, yaitu Token, Pascabayar, dan Non-Taglis.
* **AC-03:** Pengguna dapat memilih salah satu jenis layanan yang tersedia.
* **AC-04:** Sistem memvalidasi nomor identifikasi sesuai jenis layanan yang dipilih.
* **AC-05:** Pada layanan Token, sistem menampilkan pilihan nominal token beserta harga dan perkiraan kWh.
* **AC-06:** Pengguna dapat memilih nominal token yang tersedia.
* **AC-07:** Sistem menampilkan rincian pembelian token sebelum pembayaran.
* **AC-08:** Pada layanan Pascabayar, sistem dapat mengambil dan menampilkan informasi tagihan berdasarkan ID Pelanggan atau Nomor Meter.
* **AC-09:** Sistem menampilkan periode dan jumlah tagihan Pascabayar beserta biaya tambahan apabila berlaku.
* **AC-10:** Pada layanan Non-Taglis, sistem dapat mengambil dan menampilkan informasi layanan serta rincian biaya berdasarkan nomor identifikasi atau registrasi.
* **AC-11:** Sistem menampilkan halaman konfirmasi sesuai jenis layanan yang dipilih.
* **AC-12:** Sistem menampilkan total pembayaran sebelum pengguna melakukan konfirmasi.
* **AC-13:** Sistem memeriksa kecukupan saldo dan meminta autentikasi sebelum memproses transaksi.
* **AC-14:** Sistem memproses transaksi melalui penyedia layanan yang terintegrasi.
* **AC-15:** Sistem menampilkan struk pembelian atau pembayaran yang memuat informasi transaksi secara lengkap.
* **AC-16:** Sistem menampilkan nomor token listrik pada struk apabila pembelian Token PLN berhasil.
* **AC-17:** Sistem menampilkan status transaksi Berhasil, Pending, atau Gagal sesuai hasil pemrosesan.
* **AC-18:** Sistem melakukan pengecekan ulang terhadap transaksi Pending hingga memperoleh status akhir.
* **AC-19:** Sistem melakukan verifikasi dan proses pengembalian dana apabila transaksi gagal tetapi saldo telah terpotong.
* **AC-20:** Sistem menyimpan riwayat transaksi Top Up PLN pengguna.

---

## 5. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi PLN.
* `pln_service_type`: Jenis layanan PLN (`TOKEN`, `POSTPAID`, `NON_TAGLIS`).
* `customer_id`: ID Pelanggan atau Nomor Meter / Nomor Registrasi.
* `meter_token`: Nomor token listrik (Stroom Token) khusus layanan prabayar.
* `total_payment`: Total nominal pembayaran (tagihan/harga token + biaya admin).
* `transaction_status`: Status akhir transaksi (`SUCCESS`, `PENDING`, `FAILED`).