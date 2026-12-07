# US-19 — Pembayaran PDAM (Water Bill Payment)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** melakukan pembayaran tagihan air PDAM dengan memilih wilayah atau perusahaan PDAM dan memasukkan ID Pelanggan,  
> **Agar** saya dapat mengetahui jumlah tagihan air dan melakukan pembayaran dengan mudah melalui U-LET serta memperoleh bukti transaksi.

**Output:** Tagihan air PDAM berhasil diperiksa dan dibayar, saldo berkurang sesuai nominal tagihan beserta denda/biaya admin, dan struk pembayaran diterbitkan dengan status operasional yang jelas (`Berhasil`, `Pending`, atau `Gagal`).

---

## 2. Deskripsi Fitur & Fungsionalitas
Pembayaran PDAM merupakan fitur yang memungkinkan pengguna U-LET melakukan pembayaran tagihan air dari berbagai perusahaan daerah air minum (PDAM) di Indonesia.

### A. Halaman Pemilihan PDAM & Pencarian
* Saat menu dibuka, sistem menampilkan kolom pencarian dan daftar PDAM berdasarkan kabupaten/kota di Indonesia yang terintegrasi.
* Pengguna dapat mencari PDAM dengan mengetik nama wilayah atau perusahaan PDAM (misal: "PDAM Kota Depok") atau menggulir daftar yang tersedia.

### B. Input ID Pelanggan & Informasi Tagihan
* Setelah memilih PDAM, pengguna memasukkan ID Pelanggan. Sistem melakukan validasi format dan mengambil data tagihan dari penyedia layanan.
* Sistem menampilkan informasi pelanggan (nama, ID, alamat, golongan) serta rincian tagihan (periode, jumlah tagihan air, denda keterlambatan jika ada, biaya administrasi, dan total pembayaran).

### C. Pembayaran & Status Transaksi
* Setelah rincian diperiksa, pengguna memilih tombol Bayar, memasukkan PIN/autentikasi setelah validasi saldo.
* Struk transaksi diterbitkan dengan nomor referensi unik dan status transaksi:
  * **Berhasil (`SUCCESS`):** Pembayaran sukses dan saldo terpotong permanen.
  * **Pending (`PENDING`):** Menunggu konfirmasi dari penyedia layanan dengan pengecekan berkala tanpa duplikasi eksekusi.
  * **Gagal (`FAILED`):** Transaksi dibatalkan; apabila saldo terlanjur terdebit, sistem memicu verifikasi dan pengembalian dana (*refund/reconciliation*) secara otomatis.

---

## 3. Ketentuan Sistem & Aturan Bisnis (Business Rules)
* **BR-01:** Pengguna wajib memilih perusahaan PDAM terlebih dahulu sebelum memasukkan ID Pelanggan.
* **BR-02:** Sistem melakukan validasi ID Pelanggan sesuai ketentuan dari masing-masing wilayah PDAM.
* **BR-03:** Sistem hanya menampilkan informasi tagihan yang berhasil ditarik dari penyedia layanan yang terintegrasi.
* **BR-04:** Transaksi berstatus *Pending* tidak boleh diproses ulang secara otomatis (*double-processing*) sebelum memperoleh status akhir.
* **BR-05:** Jika transaksi gagal namun saldo terlanjur terdebit, sistem wajib menjalankan mekanisme rekonsiliasi dan pengembalian dana ke akun pengguna.
* **BR-06:** Setiap transaksi wajib memiliki nomor referensi unik sebagai identitas audit *trail* sistem.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan kolom pencarian ketika pengguna membuka menu PDAM.
* **AC-02:** Sistem menampilkan daftar PDAM berdasarkan kabupaten dan kota yang tersedia di U-LET.
* **AC-03:** Pengguna dapat mencari PDAM berdasarkan nama perusahaan atau wilayah.
* **AC-04:** Sistem menampilkan hasil pencarian sesuai kata kunci yang dimasukkan pengguna.
* **AC-05:** Pengguna dapat memilih PDAM dari daftar atau hasil pencarian.
* **AC-06:** Sistem menampilkan halaman input ID Pelanggan setelah pengguna memilih PDAM.
* **AC-07:** Pengguna dapat memasukkan ID Pelanggan sesuai layanan PDAM yang dipilih.
* **AC-08:** Sistem memvalidasi ID Pelanggan sebelum mengambil data tagihan.
* **AC-09:** Sistem dapat mengambil dan menampilkan informasi pelanggan berdasarkan ID Pelanggan yang dimasukkan.
* **AC-10:** Sistem menampilkan rincian periode dan jumlah tagihan PDAM.
* **AC-11:** Sistem menampilkan denda dan biaya administrasi apabila berlaku.
* **AC-12:** Sistem menampilkan halaman konfirmasi pembayaran sebelum transaksi diproses.
* **AC-13:** Sistem menampilkan total pembayaran secara jelas kepada pengguna.
* **AC-14:** Sistem memeriksa kecukupan saldo dan meminta autentikasi sebelum memproses transaksi.
* **AC-15:** Sistem memproses pembayaran melalui penyedia layanan PDAM yang terintegrasi.
* **AC-16:** Sistem menampilkan struk pembayaran yang memuat informasi transaksi secara lengkap.
* **AC-17:** Sistem menampilkan status transaksi Berhasil, Pending, atau Gagal sesuai hasil pemrosesan.
* **AC-18:** Sistem melakukan pengecekan ulang terhadap transaksi Pending hingga memperoleh status akhir.
* **AC-19:** Sistem melakukan verifikasi dan proses pengembalian dana apabila transaksi gagal tetapi saldo telah terpotong.
* **AC-20:** Sistem menyimpan riwayat transaksi pembayaran PDAM pengguna.

---

## 5. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi pembayaran PDAM.
* `pdam_company_id`: Identitas perusahaan PDAM daerah.
* `customer_id`: ID Pelanggan PDAM.
* `bill_periods`: Periode tagihan air yang dibayarkan.
* `total_payment`: Total nominal pembayaran (tagihan + denda + biaya admin).
* `transaction_status`: Status akhir transaksi (`SUCCESS`, `PENDING`, `FAILED`).