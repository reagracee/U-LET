# US-11 — Withdraw Saldo Utama U-Let (Tarik Tunai Berbasis Kode & Barcode)

## 1. Deskripsi User Story
> **Sebagai** pengguna U-Let,  
> **Saya ingin** menarik dana dari Saldo Utama U-Let menjadi uang tunai melalui metode penarikan berbasis kode dan barcode (Indomaret, Alfamart) atau kode transaksi (ATM Bank),  
> **Agar** saya dapat mencairkan saldo utama dengan mudah di gerai retail terdekat melalui pemindaian barcode/kasir atau melalui mesin ATM tanpa kartu.

**Output:** Sistem menghasilkan barcode (khusus Indomaret/Alfamart) dan kode transaksi penarikan tunai dengan masa berlaku 1 jam, Saldo Utama U-Let terpotong/tertahan, dan dana dapat diambil di lokasi penyedia layanan.

---

## 2. Pilihan Metode Penarikan
Pengguna memiliki tiga pilihan metode penarikan tunai:
1. **Indomaret:** Tarik tunai menggunakan **barcode** yang dapat dipindai oleh kasir atau **kode transaksi** di gerai Indomaret.
2. **Alfamart:** Tarik tunai menggunakan **barcode** yang dapat dipindai oleh kasir atau **kode transaksi** di gerai Alfamart.
3. **ATM Bank:** Tarik tunai menggunakan **kode transaksi** (tanpa kartu) di ATM bank mitra yang mendukung fitur *cardless withdrawal*.

---

## 3. Alur Pengguna (Main Flow)
Alur interaksi pengguna dari awal hingga proses pencairan selesai:
* Pengguna membuka menu **Withdraw / Tarik Tunai**.
* Sistem menampilkan **Saldo Utama (Main Balance)** U-Let saat ini.
* Pengguna memilih salah satu metode penarikan: **Indomaret**, **Alfamart**, atau **ATM Bank**.
* Pengguna memasukkan **nominal penarikan**.
* Sistem melakukan **validasi nominal dan kecukupan saldo**.
* Sistem menampilkan **ringkasan penarikan**, termasuk rincian nominal dan biaya administrasi (jika ada).
* Pengguna menekan tombol **Konfirmasi dan Tarik**.
* Sistem meminta pengguna memasukkan **PIN U-Let**.
* Setelah PIN terverifikasi, sistem memotong atau menahan dana dari Saldo Utama.
* Sistem menghasilkan informasi penarikan yang mencakup:
  * **Barcode** (Khusus metode Indomaret dan Alfamart, diletakkan tepat di atas kode transaksi agar bisa langsung di-scan oleh kasir).
  * **Kode transaksi penarikan**.
  * Nominal penarikan.
  * Metode dan lokasi pencairan.
  * Masa berlaku kode selama **1 jam**.
  * Hitung mundur waktu kedaluwarsa (*countdown timer*).
  * Instruksi pencairan di lokasi.
* Pengguna mendatangi lokasi, lalu menunjukkan **barcode** (untuk discan kasir) atau menyebutkan **kode transaksi** (untuk Indomaret/Alfamart/ATM Bank).
* Penyedia layanan memverifikasi barcode/kode dan memproses penarikan uang tunai.
* Setelah pencairan berhasil dikonfirmasi oleh sistem mitra, status transaksi berubah menjadi **SUCCESS**.

---

## 4. Mekanisme Kedaluwarsa dan Refund
Ketiga metode penarikan memiliki standar penanganan status dan kedaluwarsa yang seragam:

| Kondisi Transaksi | Tindakan Sistem |
| :--- | :--- |
| **Barcode/kode berhasil digunakan** | Transaksi berstatus `SUCCESS` dan saldo tetap terpotong secara permanen. |
| **Barcode/kode belum digunakan dalam 1 jam** | Barcode/kode kedaluwarsa secara otomatis dan transaksi berubah menjadi `EXPIRED`. |
| **Kode kedaluwarsa** | Sistem memproses pengembalian dana (*refund*) ke Saldo Utama. |
| **Refund berhasil** | Status transaksi menjadi `REFUNDED` dan saldo kembali bertambah ke Saldo Utama. |
| **Kode sedang diproses saat kedaluwarsa** | Sistem memeriksa status pencairan secara real-time ke *partner* terlebih dahulu sebelum memproses *refund* untuk mencegah konflik data. |

---

## 5. Aturan Bisnis (Business Rules)

| ID | Aturan Bisnis |
| :--- | :--- |
| **BR-01** | Penarikan dana hanya dapat menggunakan sumber dana dari **Saldo Utama U-Let**. |
| **BR-02** | Metode penarikan terdiri dari tiga pilihan: **Indomaret**, **Alfamart**, dan **ATM Bank**. |
| **BR-03** | Khusus metode **Indomaret** dan **Alfamart**, sistem wajib menampilkan **barcode** di atas kode transaksi untuk memudahkan pemindaian oleh kasir. |
| **BR-04** | Barcode dan kode transaksi penarikan hanya berlaku selama **1 jam** sejak berhasil diterbitkan. |
| **BR-05** | Saldo Utama dipotong atau ditahan (*held balance*) segera setelah pengguna mengonfirmasi penarikan dan PIN berhasil diverifikasi. |
| **BR-06** | Jika barcode/kode tidak digunakan hingga batas waktu kedaluwarsa tercapai, sistem secara otomatis mengembalikan dana ke Saldo Utama. |
| **BR-07** | Proses *refund* hanya dijalankan setelah sistem memastikan barcode/kode tidak berhasil digunakan dan tidak sedang dalam status transaksi aktif (*on-progress*). |
| **BR-08** | Barcode dan kode transaksi yang telah kedaluwarsa atau sudah digunakan bersifat tidak valid dan tidak dapat digunakan kembali. |

---

## 6. Kebutuhan Data & UI/UX

### Atribut Data (Data Requirements)
* `withdrawal_method`: `INDOMARET` / `ALFAMART` / `ATM_BANK`
* `barcode_data`: String/Payload data untuk digenerate menjadi barcode (Hanya untuk `INDOMARET` & `ALFAMART`)
* `transaction_code`: Kode unik penarikan tunai
* `code_expiry`: Timestamp batas waktu kedaluwarsa (1 jam)
* `transaction_status`: Status transaksi (`PENDING`, `SUCCESS`, `EXPIRED`)
* `refund_status`: Status pengembalian dana (`NOT_REQUIRED`, `PENDING_REFUND`, `REFUNDED`)

### Kebutuhan Halaman UI/UX
* Withdraw Page (Halaman Utama Tarik Tunai)
* Method Selection (Pilihan Indomaret, Alfamart, ATM Bank)
* Withdrawal Form (Input Nominal)
* Transaction Summary (Ringkasan & Biaya)
* PIN Verification (Input PIN 6-digit)
* **Barcode Display & Withdrawal Code Screen** (Menampilkan **Barcode di atas Kode Transaksi** khusus Indomaret/Alfamart, beserta Countdown Timer)
* Transaction Success / Expired / Refund Status Screen
* Transaction History (Riwayat Transaksi)