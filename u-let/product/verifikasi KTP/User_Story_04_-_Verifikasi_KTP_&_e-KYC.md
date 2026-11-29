# US-04 — Verifikasi KTP & Deferred e-KYC

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-Let,  
> **Saya ingin** melakukan verifikasi KTP (atau memilih opsi verifikasi nanti / deferred e-KYC),  
> **Agar** akun saya dapat ditingkatkan statusnya menjadi terverifikasi untuk membuka seluruh fitur dan limit layanan keuangan secara penuh.

**Output:** Status akun diperbarui (`Verified` / `Unverified`), limit saldo dan akses fitur diatur secara dinamis berdasarkan status verifikasi e-KYC pengguna.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Opsi Deferred e-KYC):** Pengguna diberikan kebebasan untuk melakukan verifikasi KTP segera atau memilih menunda verifikasi (*Verify Later*) pada tahap awal pendaftaran.
* **AC-02 (Pengunggahan Dokumen KTP):** Pengguna dapat mengambil atau mengunggah foto KTP asli melalui kamera website dengan panduan bingkai yang jelas.
* **AC-03 (Liveness Check):** Sistem meminta pengguna melakukan verifikasi biometrik wajah (*liveness check*) untuk memastikan kesesuaian pemilik akun dengan dokumen KTP.
* **AC-04 (Pembaruan Status Akun):** Sistem memperbarui status akun secara otomatis atau melalui peninjauan menjadi *Verified* setelah proses verifikasi sukses, atau tetap sebagai *Unverified* jika memilih opsi tunda.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01 (Batasan Fitur Akun Belum Diverifikasi / Unverified):**  
  Akun yang belum melakukan verifikasi KTP tunduk pada batasan sistem berikut:
  * **Yang BISA diakses / dilakukan:**
    * Mendaftar dan memiliki akun menggunakan nomor telepon dan email.
    * Mengisi saldo (*top-up*) dari bank, minimarket, atau kanal lain dengan **batas maksimal saldo sebesar Rp2.000.000**.
    * Membayar belanja online di platform *e-commerce*.
    * Memindai kode QR / QRIS untuk pembayaran di toko fisik.
    * Membeli pulsa, paket data, token listrik, serta membayar berbagai tagihan rutin (PPOB).
  * **Yang TIDAK BISA diakses / dilakukan:**
    * Melakukan transfer saldo ke rekening bank.
    * Melakukan transfer saldo ke sesama pengguna e-wallet.
    * Melakukan tarik tunai (*cash withdrawal*) melalui ATM atau minimarket.
    * Menyimpan kapasitas saldo melebihi batas maksimum (di atas Rp2.000.000).
    * Mengakses fitur keuangan lanjutan (seperti layanan investasi, paylater, atau limit penyimpanan lebih tinggi).

* **BR-02 (Akses Akun Terverifikasi / Verified):**  
  Pengguna yang telah berhasil menyelesaikan verifikasi KTP mendapatkan hak akses penuh ke seluruh layanan, fitur lanjutan, serta limit transaksi yang lebih tinggi di website U-Let.

---

## 4. Kebutuhan Data (Data Requirements)
* `kyc_status`: Status verifikasi akun (`UNVERIFIED`, `PENDING_VERIFICATION`, `VERIFIED`, `REJECTED`).
* `ktp_image_url`: File/URL penyimpanan foto KTP terenkripsi.
* `liveness_data`: Token atau rekam data verifikasi biometrik wajah.
* `max_balance_limit`: Batas kapasitas maksimal saldo akun (misal: Rp2.000.000 untuk status *Unverified*).