# US-05 — QRIS Scanner, Promo Hub, & Smart Auto-Split Engine

## 1. Deskripsi User Story
> **Sebagai** pengguna U-Let,  
> **Saya ingin** memindai kode QRIS (langsung atau via unggah galeri), memanfaatkan rekomendasi alokasi pemotongan saldo otomatis dari e-wallet yang memiliki promo/saldo tertinggi, atau menyesuaikan alokasi saldo secara manual, serta mengonfirmasi pembayaran dengan PIN,  
> **Agar** transaksi pembayaran dapat selesai secara aman, efisien, dan optimal.

**Output:** Transaksi pembayaran multi-wallet berhasil diselesaikan secara atomik, resi digital diterbitkan dengan status `SNAP SETTLED 🔒`, dan saldo e-wallet terhubung terpotong sesuai alokasi.

---

## 2. Spesifikasi Fungsional & Kriteria Penerimaan (Acceptance Criteria)

* **Scanner & Import Galeri (`US-05-A`):**
  * Header scanner menyediakan tombol Kembali (`←`), Bantuan (`?`), Upload Galeri (`🖼️+`), dan Senter (`⚡`).
  * Fitur Upload Galeri dapat membaca dan mem-parse file gambar QRIS dari memori penyimpanan perangkat pengguna.
  * Terdapat *Draggable Promo Hub Sheet* di bagian bawah yang menampilkan daftar promo QRIS aktif secara *scrollable*.

* **Parsing & Pemilihan Metode Alokasi (`US-05-B`):**
  * Sistem berhasil mem-parse Nama Merchant, NMID, dan Total Tagihan dari kode QRIS yang dipindai/diunggah.
  * **Tab 1 (Auto-Split Cerdas - Default):** AI menghitung kombinasi e-wallet terhemat (berdasarkan promo aktif dan saldo tertinggi). Tombol *"Terapkan Rekomendasi Cerdas"* otomatis mengisi kolom alokasi.
  * **Tab 2 (Kustom Manual):** Membuka kolom input nominal bebas bagi pengguna untuk menentukan porsi pemotongan saldo per-provider *e-wallet* secara mandiri.

* **Validasi Real-Time & Keamanan (`US-05-C`):**
  * Sistem menghitung validasi waktu nyata: $\text{Sisa Alokasi} = \text{Total Tagihan} - \sum \text{Alokasi Wallet Terpilih}$.
  * Tombol *"Bayar Sekarang"* berstatus **DISABLED** jika Sisa Alokasi $\neq 0$ dan aktif (warna hijau `#6EC030`) hanya jika Sisa Alokasi tepat sama dengan Rp0.
  * Menekan tombol *"Bayar Sekarang"* memicu pop-up input 6-digit PIN Transaksi pengguna.

* **Eksekusi Atomik & Resi Digital (`US-05-D`):**
  * Eksekusi API SNAP BI bersifat *Atomic (All-or-Nothing)*. Jika salah satu *e-wallet* gagal terpotong, sistem melakukan *rollback* 100% dan mengembalikan saldo.
  * Resi digital menampilkan rincian pemotongan multi-wallet, ID unik transaksi dengan format `ULET-XXXXXX`, dan badge keamanan resmi **`SNAP SETTLED 🔒`**.

---

## 3. Aturan Bisnis (Business Rules)

| ID | Aturan Bisnis |
| :--- | :--- |
| **BR-01** | Pemindaian QRIS mendukung dua metode: kamera langsung (*live scan*) dan impor gambar dari galeri perangkat. |
| **BR-02** | Fitur Auto-Split Cerdas wajib memprioritaskan kombinasi e-wallet yang memberikan keuntungan promo tertinggi atau sisa saldo terbesar. |
| **BR-03** | Total nominal alokasi pemotongan dari seluruh e-wallet yang dipilih **wajib sama persis** dengan total tagihan QRIS (`Sisa Alokasi == 0`). |
| **BR-04** | Konfirmasi transaksi wajib melalui otentikasi PIN transaksi 6-digit milik pengguna. |
| **BR-05** | Mekanisme pembayaran menerapkan prinsip *Atomic Transaction* (All-or-Nothing) menggunakan standar API SNAP BI untuk mencegah kegagalan parsial. |
| **BR-06** | Jika terjadi kegagalan pada salah satu provider saat pemotongan, sistem wajib menjalankan *atomic rollback* untuk membatalkan seluruh transaksi dan memulihkan saldo. |

---

## 4. Kebutuhan Data (Data Requirements)

* `qris_payload`: String data mentah hasil *parsing* QRIS (Merchant Name, NMID, Merchant City, Total Bill).
* `allocation_mode`: Mode alokasi yang dipilih (`SMART_AUTO_SPLIT` / `CUSTOM_MANUAL`).
* `wallet_allocations`: Daftar objek porsi pemotongan per e-wallet (`provider_id`, `allocated_amount`, `promo_applied_id`).
* `transaction_id`: Kode unik transaksi dengan format `ULET-XXXXXX`.
* `snap_settlement_status`: Status transaksi SNAP (`PENDING`, `SETTLED`, `ROLLED_BACK`).