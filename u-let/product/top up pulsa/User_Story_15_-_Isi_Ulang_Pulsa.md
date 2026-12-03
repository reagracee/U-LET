# US-15 — Isi Ulang Pulsa (Cellular Top-Up)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** melakukan pembelian pulsa dengan memasukkan nomor telepon tujuan dan memilih nominal pulsa yang tersedia,  
> **Agar** saya dapat mengisi pulsa untuk nomor sendiri maupun nomor orang lain dengan mudah melalui U-LET serta mengetahui status dan rincian transaksi.

**Output:** Pulsa berhasil dibeli, saldo berkurang sesuai nominal, dan struk transaksi diterbitkan dengan status operasional yang jelas (`Berhasil`, `Pending`, atau `Gagal`).

---

## 2. Deskripsi Fitur & Fungsionalitas
Isi Ulang Pulsa merupakan fitur yang memungkinkan pengguna U-LET melakukan pembelian pulsa untuk berbagai operator seluler yang didukung secara fleksibel, baik untuk nomor sendiri maupun nomor pihak lain.

### A. Input Nomor Telepon Tujuan & Operator
* Saat menu dibuka, sistem secara otomatis menampilkan nomor telepon yang terdaftar pada akun U-LET sebagai nomor tujuan awal.
* Pengguna dapat mengubah atau mengetik nomor telepon lain secara manual untuk tujuan pihak lain.
* Sistem melakukan validasi format nomor dan mengidentifikasi operator seluler secara otomatis (misal: Telkomsel, XL, AXIS, Indosat, Tri, Smartfren) serta menampilkan identitas operator terkait.

### B. Pilihan Nominal Pulsa & Konfirmasi Pembayaran
* Sistem menampilkan daftar pilihan nominal pulsa beserta harga jual dan masa berlaku sesuai ketersediaan dari penyedia layanan.
* Halaman konfirmasi menampilkan rincian tujuan (nomor HP dan operator), rincian pembelian (nominal dan masa berlaku), serta rincian pembayaran (harga dan total tagihan) sebelum tombol pembayaran ditekan.

### C. Proses Pembayaran & Status Transaksi
* Sistem memeriksa kecukupan saldo dan meminta autentikasi keamanan sebelum meneruskan transaksi ke penyedia layanan (*biller*).
* Struk transaksi diterbitkan setelah proses selesai dengan memuat nomor referensi unik dan status transaksi:
  * **Berhasil (`SUCCESS`):** Pembelian sukses dan saldo terpotong permanen.
  * **Pending (`PENDING`):** Menunggu konfirmasi dari penyedia layanan dengan pengecekan berkala tanpa duplikasi eksekusi.
  * **Gagal (`FAILED`):** Transaksi dibatalkan; apabila saldo terlanjur terdebit, sistem memicu verifikasi dan pengembalian dana (*refund/reconciliation*) secara otomatis.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Nomor telepon akun U-LET ditampilkan secara otomatis sebagai nomor tujuan awal, namun bebas diubah oleh pengguna.
* **BR-02:** Sistem wajib memvalidasi nomor telepon dan mengenali operator seluler sebelum menyajikan pilihan produk nominal pulsa.
* **BR-03:** Transaksi hanya diproses setelah pengguna memberikan konfirmasi pembayaran dan menyelesaikan autentikasi keamanan serta validasi saldo.
* **BR-04:** Transaksi berstatus *Pending* tidak boleh diproses ulang secara otomatis (*double-processing*) sebelum memperoleh status akhir dari penyedia layanan.
* **BR-05:** Jika transaksi dinyatakan gagal namun saldo telah terdebit, sistem wajib menjalankan mekanisme rekonsiliasi dan pengembalian dana ke akun pengguna.
* **BR-06:** Setiap transaksi wajib memiliki nomor referensi unik sebagai audit trail sistem.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan nomor telepon akun U-LET secara otomatis ketika pengguna membuka menu Isi Ulang Pulsa.
* **AC-02:** Pengguna dapat mengubah nomor telepon tujuan atau memasukkan nomor lain secara manual.
* **AC-03:** Sistem memvalidasi format dan kelengkapan nomor telepon tujuan.
* **AC-04:** Sistem dapat mengidentifikasi operator seluler berdasarkan nomor tujuan.
* **AC-05:** Sistem menampilkan nama dan identitas operator seluler yang teridentifikasi.
* **AC-06:** Sistem menampilkan pilihan nominal pulsa beserta harga masing-masing.
* **AC-07:** Pengguna dapat memilih nominal pulsa yang tersedia.
* **AC-08:** Sistem menampilkan rincian nomor tujuan, operator, nominal pulsa, dan masa berlaku sebelum pembayaran.
* **AC-09:** Sistem menampilkan rincian harga pulsa, biaya tambahan apabila berlaku, dan total pembayaran.
* **AC-10:** Sistem menyediakan tombol konfirmasi pembayaran untuk melanjutkan transaksi.
* **AC-11:** Sistem memeriksa kecukupan saldo dan meminta autentikasi sebelum memproses transaksi.
* **AC-12:** Sistem memproses pembelian pulsa melalui penyedia layanan yang terintegrasi.
* **AC-13:** Sistem menampilkan struk pembelian yang memuat informasi transaksi secara lengkap.
* **AC-14:** Sistem menampilkan status transaksi Berhasil, Pending, atau Gagal sesuai hasil pemrosesan.
* **AC-15:** Sistem melakukan pengecekan ulang terhadap transaksi Pending hingga memperoleh status akhir.
* **AC-16:** Sistem melakukan verifikasi dan proses pengembalian dana apabila transaksi gagal tetapi saldo telah terpotong.
* **AC-17:** Sistem menyimpan riwayat transaksi pembelian pulsa pengguna.

---

## 5. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi pulsa.
* `target_phone_number`: Nomor telepon seluler tujuan pengisian.
* `operator_name`: Identitas operator seluler (Telkomsel, XL, Indosat, dll).
* `nominal_amount`: Besaran nominal pulsa yang dibeli.
* `total_payment`: Total nominal pembayaran (harga dasar + biaya admin jika ada).
* `transaction_status`: Status akhir transaksi (`SUCCESS`, `PENDING`, `FAILED`).