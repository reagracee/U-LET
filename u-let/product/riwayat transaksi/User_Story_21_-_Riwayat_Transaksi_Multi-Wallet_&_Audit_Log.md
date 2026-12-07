# US-21 — Riwayat Transaksi Multi-Wallet & Audit Log

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** melihat riwayat transaksi gabungan dari semua e-wallet yang terhubung, memfilter transaksi berdasarkan rentang tanggal, mengunduh laporan mutasi, serta melihat rincian pemotongan saldo multi-source (auto-split),  
> **Agar** saya memiliki visibilitas penuh dan bukti audit yang transparan atas seluruh aktivitas mutasi keuangan saya.

**Output:** Daftar mutasi gabungan multi-wallet tersaji secara kronologis, ringkasan pengeluaran dan pemasukan periode berjalan terhitung akurat, filter tanggal berfungsi, laporan mutasi dapat diunduh, dan resi digital merinci porsi pemotongan saldo setiap e-wallet.

---

## 2. Deskripsi Fitur & Fungsionalitas

### A. Ringkasan Rekap Bulanan & Daftar Mutasi Gabungan
* Sistem mengagregasi dan menampilkan seluruh riwayat transaksi dari e-wallet yang terhubung ke dalam satu daftar mutasi gabungan yang diurutkan secara kronologis (transaksi terbaru berada di urutan paling atas).
* Sistem menghitung dan menampilkan ringkasan rekapitulasi mutasi secara otomatis yang mencakup total akumulasi pengeluaran (`-`) dan total akumulasi pemasukan (`+`) sesuai periode yang aktif.
* Setiap item transaksi pada daftar memuat informasi nama merchant atau penerima, tanggal dan waktu transaksi, jenis transaksi, total nominal terpotong, serta rincian porsi pemotongan saldo per sumber dana (misalnya pemotongan gabungan antara GoPay dan OVO).

### B. Filter Rentang Tanggal Transaksi
* Sistem menyediakan fitur penyaringan transaksi berdasarkan parameter tanggal dengan dua metode pilihan:
  * **Pilihan Cepat (Preset):** Opsi rentang waktu standar meliputi *7 hari terakhir*, *30 hari terakhir*, dan *90 hari terakhir*.
  * **Rentang Tanggal Kustom (Custom Date Range):** Input manual tanggal mulai (*Dari*) dan tanggal akhir (*Sampai*).
* Pengguna dapat menerapkan filter untuk memperbarui daftar mutasi dan rekapitulasi nominal secara otomatis, atau mengatur ulang (*reset*) filter untuk kembali ke tampilan periode default.

### C. Detail Resi Digital & Unduh Laporan Mutasi
* Pengguna dapat membuka rincian transaksi untuk melihat resi digital yang memuat nomor referensi unik transaksi (`ULET-2026XXXXXXXX`), status penyelesaian transaksi (`SNAP SETTLED`), identitas merchant/penerima, waktu transaksi presisi, serta rincian pemotongan dana dari masing-masing penyedia e-wallet.
* Sistem menyediakan opsi untuk mengunduh atau membagikan resi transaksi individual maupun mengekspor rekap laporan mutasi transaksi dalam format dokumen (PDF/CSV).

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Daftar riwayat transaksi mencakup seluruh mutasi yang dieksekusi melalui website U-LET maupun mutasi yang tersinkronisasi dari e-wallet terhubung.
* **BR-02:** Perhitungan total pengeluaran dan pemasukan pada ringkasan mutasi wajib menyesuaikan secara dinamis dengan rentang tanggal yang sedang diterapkan oleh pengguna.
* **BR-03:** Setiap transaksi yang menggunakan lebih dari satu sumber dana (*multi-source / auto-split*) wajib menampilkan rincian nominal pendebitan per penyedia e-wallet secara transparan baik di ringkasan mutasi maupun pada resi digital.
* **BR-04:** Filter tanggal kustom wajib memvalidasi bahwa tanggal awal tidak boleh melebihi tanggal akhir.
* **BR-05:** Pengunduhan laporan mutasi hanya mengekspor data transaksi yang sesuai dengan kriteria filter tanggal yang sedang dipilih pengguna.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan halaman Riwayat Transaksi yang memuat rekapitulasi total pengeluaran dan total pemasukan secara akurat.
* **AC-02:** Sistem menampilkan daftar mutasi transaksi gabungan secara kronologis dari yang terbaru.
* **AC-03:** Setiap catatan transaksi menampilkan informasi nama merchant/penerima, waktu transaksi, jenis transaksi, total nominal, serta rincian pembagian pemotongan saldo per e-wallet.
* **AC-04:** Sistem menyediakan fitur filter tanggal yang mendukung opsi preset (*7 hari terakhir*, *30 hari terakhir*, *90 hari terakhir*) maupun rentang tanggal kustom (*Dari* dan *Sampai*).
* **AC-05:** Pengguna dapat menerapkan filter tanggal untuk memperbarui daftar transaksi serta ringkasan rekap nominal secara otomatis.
* **AC-06:** Pengguna dapat menghapus atau mengatur ulang filter tanggal untuk kembali ke kondisi periode default.
* **AC-07:** Pengguna dapat memilih item transaksi untuk melihat resi digital lengkap yang mencakup ID Transaksi unik, status penyelesaian (`SNAP SETTLED`), waktu, merchant/penerima, dan tabel rincian sumber dana.
* **AC-08:** Pengguna dapat mengunduh atau membagikan bukti resi digital transaksi individual.
* **AC-09:** Pengguna dapat mengunduh rekap laporan mutasi transaksi ke perangkat mereka dalam format PDF atau CSV.

---

## 5. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi (format `ULET-YYYYXXXXXXXX`).
* `user_id`: Identitas pengguna pemilik mutasi.
* `transaction_type`: Jenis aktivitas transaksi (`QRIS`, `TRANSFER`, `TOP_UP`, `PPOB`, `CASH_WITHDRAWAL`, dll).
* `counterparty_name`: Nama merchant, penerima, atau sumber dana terkait.
* `transaction_timestamp`: Tanggal dan waktu presisi eksekusi transaksi.
* `total_amount`: Total nominal mutasi transaksi.
* `flow_direction`: Arah mutasi dana (`INFLOW` / Pemasukan atau `OUTFLOW` / Pengeluaran).
* `wallet_split_breakdown`: Rincian pendebitan nominal per penyedia e-wallet (misal: `GOPAY`, `OVO`, `DANA`, `SHOPEEPAY`).
* `settlement_status`: Status akhir transaksi (`SNAP_SETTLED`, `PENDING`, `FAILED`, `REFUNDED`).