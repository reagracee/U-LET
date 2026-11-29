# US-09 — Transfer (Setup, AI Allocation & Execution)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-Let,  
> **Saya ingin** dapat melakukan transfer ke rekening bank atau e-wallet tujuan menggunakan satu atau beberapa sumber dana dengan rekomendasi Smart AI, mengonfirmasi transaksi dengan PIN 6-digit secara aman, serta memastikan eksekusi transfer berjalan transparan dan atomic (berhasil utuh atau dikembalikan jika ada kegagalan),  
> **Agar** saya dapat mengirim dana dengan efisien dan andal.

**Output:** Transaksi transfer tervalidasi, terotorisasi dengan PIN, dieksekusi secara atomic (multi-source), dan tercatat transparan dalam riwayat mutasi.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Pemilihan & Validasi Tujuan):** Pengguna memilih jenis transfer (Rekening Bank atau E-Wallet), memasukkan nomor tujuan, dan sistem memvalidasi format serta melakukan *inquiry* untuk menampilkan Nama Penerima yang sah.
* **AC-02 (Input Nominal & Sumber Dana):** Pengguna memasukkan nominal transfer yang valid, dan sistem menampilkan daftar sumber dana yang terhubung beserta saldo dan biaya transaksinya.
* **AC-03 (Alokasi Smart AI & Manual):** Sistem menyediakan rekomendasi kombinasi sumber dana cerdas (Smart AI) berdasarkan saldo dan biaya terendah, serta memberikan kebebasan bagi pengguna untuk menyesuaikan alokasi secara manual.
* **AC-04 (Validasi Keseimbangan Alokasi):** Sistem melakukan kalkulasi *real-time* untuk memastikan total akumulasi alokasi sumber dana persis sama dengan nominal transfer serta tidak melebihi sisa saldo masing-masing dompet.
* **AC-05 (Ringkasan & Autentikasi PIN):** Sistem menampilkan halaman ringkasan transfer final dan mewajibkan pengguna memasukkan 6-digit PIN U-Let untuk otorisasi transaksi.
* **AC-06 (Idempotensi & Validasi Real-time):** Sistem men-*generate* ID transaksi unik serta *Idempotency Key*, serta mengecek ulang saldo dan ketersediaan API *real-time* sebelum pendebitan.
* **AC-07 (Eksekusi Multi-Source Atomic):** Sistem mengeksekusi debit multi-wallet secara *atomic* (*all-or-nothing*); jika seluruh *wallet* sukses, dana diteruskan ke penerima, namun jika ada satu *wallet* gagal, sistem otomatis melakukan pembatalan dan pengembalian dana (*refund/reversal*) 100%.
* **AC-08 (Penanganan Timeout & Riwayat):** Transaksi *timeout* ditandai sebagai *Pending* dengan pengecekan berkala, dan seluruh transaksi yang selesai dicetak dalam resi digital serta tercatat di riwayat mutasi.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Transfer dapat dilakukan ke tujuan rekening bank maupun e-wallet eksternal menggunakan saldo dari satu atau beberapa dompet digital/rekening bank yang terhubung di U-Let.
* **BR-02:** Nominal transfer total harus sama persis dengan jumlah akumulasi alokasi pendebitan dari sumber dana terpilih.
* **BR-03:** Setiap transaksi transfer wajib dilindungi dengan verifikasi otentikasi 6-digit PIN transaksi pengguna.
* **BR-04:** Eksekusi pendebitan multi-wallet wajib menerapkan mekanisme *Atomic* (*All-or-Nothing*) untuk mencegah pengiriman dana sebagian atau kegagalan parsial ke penerima.
* **BR-05:** Status transaksi akhir dicatat secara transparan (*Success, Failed, Pending, Refunded*) beserta riwayat resi digital yang lengkap.

---

## 4. Kebutuhan Data (Data Requirements)
* `transaction_id`: Nomor referensi unik transaksi.
* `idempotency_key`: Kunci pencegah duplikasi transaksi ganda.
* `user_id`: ID pengguna pengirim.
* `destination_provider`: Lembaga keuangan atau e-wallet tujuan.
* `destination_account_number`: Nomor rekening/telepon tujuan.
* `recipient_name`: Nama sah pemilik rekening tujuan hasil *inquiry*.
* `transfer_nominal`: Nominal transfer bersih yang diterima penerima.
* `allocation_breakdown`: Rincian pendebitan nominal dan biaya admin per sumber dana.
* `transaction_status`: Status akhir transaksi (`SUCCESS`, `PENDING`, `FAILED`, `REFUNDED`).