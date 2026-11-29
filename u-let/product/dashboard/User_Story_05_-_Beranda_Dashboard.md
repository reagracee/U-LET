# US-05 — Beranda Dashboard & E-Wallet Vault Aggregator

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-Let,  
> **Saya ingin** melihat akumulasi total saldo dari seluruh e-wallet yang terhubung dalam satu tampilan beranda, mengakses opsi transaksi cepat (Kirim & Top-Up), serta memantau status limit e-KYC dan aktivitas transaksi terakhir,  
> **Agar** saya memiliki kontrol likuiditas keuangan yang serba cepat dan transparan.

**Output:** Tampilan dashboard utama menampilkan total likuiditas saldo gabungan, status verifikasi akun, manajemen e-wallet terhubung, serta akses cepat ke fitur transaksi dan riwayat.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Identitas & Status e-KYC):** Sistem menampilkan informasi profil pengguna serta status verifikasi e-KYC secara real-time pada halaman beranda.
* **AC-02 (Agregasi Likuiditas Saldo):** Sistem secara otomatis menghitung dan menampilkan total akumulasi saldo dari seluruh e-wallet yang terhubung.
* **AC-03 (Fitur Masking Saldo / Privacy):** Tersedia fungsi privasi untuk menyembunyikan atau menampilkan nominal saldo dalam bentuk angka tersensor (*masked*).
* **AC-04 (Akses Aksi Cepat Kirim):** Menu Kirim menyediakan pilihan tujuan pengiriman yang mencakup transfer bank, transfer e-wallet eksternal, virtual account, dan transfer sesama U-Let.
* **AC-05 (Akses Aksi Cepat Top-Up):** Menu Top-Up menyediakan pilihan metode pengisian saldo yang mencakup virtual account, mobile banking, setor tunai retail, direct debit, dan saldo e-wallet terhubung.
* **AC-06 (Peringatan Limit Akun Belum Terverifikasi):** Sistem menampilkan notifikasi informasi limit saldo dan transaksi khusus bagi akun dengan status e-KYC belum terverifikasi.
* **AC-07 (Manajemen E-Wallet Vault):** Sistem menampilkan status keterhubungan e-wallet (seperti GoPay, OVO, DANA, ShopeePay) beserta opsi untuk menghubungkan akun melalui proses otorisasi.
* **AC-08 (Widget Aktivitas Transaksi):** Beranda memuat ringkasan mutasi transaksi terbaru beserta tombol pintasan menuju halaman riwayat lengkap.
* **AC-09 (Pintasan Pemindaian QRIS):** Beranda menyediakan akses langsung menuju modul pemindaian QRIS untuk pembayaran cepat.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Total likuiditas saldo pada dashboard merupakan hasil agregasi matematis dari seluruh saldo aktif e-wallet yang berhasil terhubung.
* **BR-02:** Akun dengan status e-KYC belum terverifikasi wajib dibatasi oleh aturan limit maksimal saldo dan akumulasi transaksi yang berlaku.
* **BR-03:** Proses penambahan atau penghubungan e-wallet baru ke dalam vault wajib melalui mekanisme otorisasi eksternal (OAuth SNAP BI) yang sah.
* **BR-04:** Widget mutasi transaksi beranda menampilkan catatan aktivitas keuangan terbaru secara kronologis.

---

## 4. Kebutuhan Data (Data Requirements)
* `user_profile_data`: Informasi identitas dan status e-KYC pengguna.
* `aggregated_balance`: Total nominal akumulasi likuiditas seluruh e-wallet terhubung.
* `wallet_vault_status`: Status koneksi, logo, dan saldo masing-masing provider e-wallet (GoPay, OVO, DANA, ShopeePay).
* `recent_transactions`: Daftar catatan mutasi transaksi terbaru untuk widget beranda.
* `privacy_mode_state`: Status aktif/non-aktif sensor masking nominal saldo.