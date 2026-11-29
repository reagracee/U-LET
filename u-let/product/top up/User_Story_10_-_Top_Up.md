# US-08 — Top Up Saldo U-Let

## 1. Deskripsi User Story
> **Sebagai** pengguna U-Let,  
> **Saya ingin** melakukan pengisian saldo U-Let melalui berbagai metode pembayaran yang tersedia, dengan rekomendasi metode pengisian melalui gerai Indomaret, Alfamart, dan transfer bank,  
> **Agar** saya dapat menambahkan dana ke saldo U-Let dengan mudah, sesuai dengan metode pembayaran yang saya miliki dan kebutuhan transaksi saya.

**Output:** Permintaan top up berhasil dibuat, pengguna mendapatkan instruksi pembayaran, dan saldo internal U-Let bertambah setelah pembayaran terverifikasi sukses.

---

## 2. Spesifikasi Fungsional (Kriteria Penerimaan)

* **Akses & Pemilihan Metode:** 
  * Pengguna dapat mengakses menu "Top Up" langsung dari halaman Dashboard Utama.
  * Sistem menampilkan kategori **Metode Rekomendasi Utama** (Indomaret, Alfamart, dan Bank Transfer).
  * Sistem juga menampilkan kategori **Metode Alternatif** (Connected E-Wallet seperti GoPay/OVO/DANA, dan QRIS jika didukung).

* **Input & Validasi Nominal:** 
  * Pengguna memasukkan nominal top up yang diinginkan.
  * Sistem otomatis melakukan validasi batas minimum dan maksimum nominal sesuai ketentuan *Payment Provider*.
  * Apabila nominal tidak memenuhi syarat, sistem menampilkan pesan *error* dan menahan pengguna di halaman tersebut.

* **Konfirmasi Transaksi:**
  * Setelah nominal valid, sistem menampilkan halaman Ringkasan Transaksi.
  * Halaman ini memuat: Metode Pembayaran, Nominal Top Up, Biaya Administrasi (jika ada), dan Total Pembayaran.
  * Pengguna harus melakukan konfirmasi sebelum sistem memproses permintaan.

* **Instruksi & Proses Pembayaran:** 
  * Sistem men-*generate* ID transaksi unik dan meneruskan permintaan ke *Payment Provider*.
  * Sistem menampilkan layar instruksi pembayaran yang spesifik (misal: Kode Bayar untuk retail, atau nomor Virtual Account untuk Bank Transfer).
  * Status transaksi di riwayat tercatat sebagai *Pending* (Menunggu Pembayaran) beserta batas waktu kedaluwarsa (*expiry time*).

* **Penyelesaian & Pembaruan Saldo:** 
  * Sistem menunggu validasi (*webhook*/*callback*) dari *Payment Provider* mengenai status pembayaran aktual.
  * **Sukses:** Jika terverifikasi dibayar, saldo internal U-Let pengguna bertambah, memunculkan notifikasi sukses, dan status di riwayat menjadi *Success*.
  * **Gagal/Kedaluwarsa:** Jika melewati batas waktu atau dibatalkan, saldo tidak bertambah, dan status transaksi berubah menjadi *Expired* atau *Failed*.