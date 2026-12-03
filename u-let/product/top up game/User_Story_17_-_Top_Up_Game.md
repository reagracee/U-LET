# US-17 — Top Up Game (Gaming Vouchers & Currency)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** melakukan top up game dengan memilih game dan produk top up yang tersedia,  
> **Agar** saya dapat membeli mata uang atau item dalam game dengan mudah melalui U-LET serta mengetahui rincian dan status transaksi.

**Output:** Produk top up game berhasil dibeli, saldo berkurang sesuai nominal, dan struk transaksi diterbitkan dengan status operasional yang jelas (`Berhasil`, `Pending`, atau `Gagal`).

---

## 2. Deskripsi Fitur & Fungsionalitas
Top Up Game merupakan fitur yang memungkinkan pengguna U-LET melakukan pembelian mata uang virtual atau produk top up dari berbagai game populer yang terintegrasi.

### A. Promosi & Katalog Game
* Saat menu dibuka, sistem menampilkan halaman promosi/banner penawaran khusus game serta katalog game populer (seperti Mobile Legends, PUBG Mobile, Free Fire, Genshin Impact, Roblox, Valorant, dll) lengkap dengan logo dan nama game.
* Pengguna dapat memilih salah satu game untuk mengakses daftar produk top up yang tersedia.

### B. Produk Top Up & Informasi Akun Game
* Sistem menampilkan pilihan produk top up (seperti jumlah Diamonds atau mata uang virtual lainnya) beserta harga masing-masing.
* Pengguna wajib memasukkan informasi akun tujuan yang diperlukan (seperti User ID dan Zone ID/Server ID) sesuai ketentuan game terkait.
* Sistem melakukan validasi format dan kelengkapan informasi akun sebelum melanjutkan ke konfirmasi pembayaran.

### C. Konfirmasi, Pembayaran & Status Transaksi
* Halaman konfirmasi menampilkan rincian game, informasi akun tujuan, rincian produk, serta rincian pembayaran.
* Transaksi diproses setelah pengguna memberikan konfirmasi pembayaran dan menyelesaikan autentikasi keamanan serta validasi saldo.
* Struk transaksi diterbitkan dengan nomor referensi unik dan status transaksi:
  * **Berhasil (`SUCCESS`):** Pembelian sukses dan saldo terpotong permanen.
  * **Pending (`PENDING`):** Menunggu konfirmasi dari penyedia layanan dengan pengecekan berkala tanpa duplikasi eksekusi.
  * **Gagal (`FAILED`):** Transaksi dibatalkan; apabila saldo terlanjur terdebit, sistem memicu verifikasi dan pengembalian dana (*refund/reconciliation*) secara otomatis.

---

## 3. Ketentuan Sistem & Aturan Bisnis (System Rules)
* **BR-01:** Katalog game, pilihan produk, dan harga mengikuti ketersediaan serta ketentuan dari penyedia layanan (*biller*) yang terintegrasi.
* **BR-02:** Sistem wajib melakukan validasi terhadap kelengkapan informasi akun game (User ID dan Zone ID) sebelum transaksi diteruskan ke penyedia layanan.
* **BR-03:** Transaksi hanya diproses setelah pengguna menekan tombol konfirmasi pembayaran dan menyelesaikan autentikasi serta validasi saldo.
* **BR-04:** Transaksi berstatus *Pending* tidak boleh diproses ulang secara otomatis (*double-processing*) sebelum memperoleh status akhir.
* **BR-05:** Jika transaksi dinyatakan gagal namun saldo telah terdebit, sistem wajib menjalankan mekanisme rekonsiliasi dan pengembalian dana ke akun pengguna.
* **BR-06:** Setiap transaksi wajib memiliki nomor referensi unik sebagai identitas audit *trail* sistem.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan banner promosi atau iklan game ketika pengguna membuka menu Top Up Game.
* **AC-02:** Sistem menampilkan katalog game yang tersedia beserta poster atau logo dan nama game.
* **AC-03:** Pengguna dapat memilih game melalui katalog yang ditampilkan.
* **AC-04:** Sistem menampilkan pilihan produk top up setelah pengguna memilih game.
* **AC-05:** Sistem menampilkan jumlah mata uang virtual atau rincian produk beserta harga masing-masing.
* **AC-06:** Pengguna dapat memilih produk top up yang tersedia.
* **AC-07:** Sistem meminta informasi akun game sesuai kebutuhan game yang dipilih.
* **AC-08:** Sistem memvalidasi informasi akun game sebelum transaksi diproses.
* **AC-09:** Sistem menampilkan rincian game, akun tujuan, dan produk top up pada halaman konfirmasi.
* **AC-10:** Sistem menampilkan rincian harga produk, biaya tambahan apabila berlaku, dan total pembayaran.
* **AC-11:** Sistem menyediakan tombol pembayaran untuk melanjutkan transaksi.
* **AC-12:** Sistem memeriksa kecukupan saldo dan meminta autentikasi sebelum memproses transaksi.
* **AC-13:** Sistem memproses pembelian produk top up melalui penyedia layanan yang terintegrasi.
* **AC-14:** Sistem menampilkan struk pembelian yang memuat informasi transaksi secara lengkap.
* **AC-15:** Sistem menampilkan status transaksi Berhasil, Pending, atau Gagal sesuai hasil pemrosesan.
* **AC-16:** Sistem melakukan pengecekan ulang terhadap transaksi Pending hingga memperoleh status akhir.
* **AC-17:** Sistem melakukan verifikasi dan proses pengembalian dana apabila transaksi gagal tetapi saldo telah terpotong.
* **AC-18:** Sistem menyimpan riwayat transaksi top up game pengguna.

---

## 5. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi top up game.
* `game_id`: Identitas game yang dipilih (misal: *Mobile Legends*, *PUBG Mobile*).
* `game_account_info`: Informasi akun tujuan (User ID, Zone ID / Server ID).
* `product_details`: Jenis produk, jumlah mata uang virtual/item yang dibeli.
* `total_payment`: Total nominal pembayaran (harga produk + biaya admin jika ada).
* `transaction_status`: Status akhir transaksi (`SUCCESS`, `PENDING`, `FAILED`).