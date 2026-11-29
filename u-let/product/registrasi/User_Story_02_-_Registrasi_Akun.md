# US-02 — Registrasi Akun (Nomor HP / Email & OTP)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** calon pengguna U-Let,  
> **Saya ingin** mendaftarkan akun baru menggunakan nomor HP atau email dan memverifikasinya melalui kode OTP, serta membuat 6-digit PIN keamanan,  
> **Agar** akun saya terdaftar secara sah dan terlindungi.

**Output:** Akun terdaftar baru, OTP terverifikasi, PIN tersimpan aman, dan pengguna diarahkan ke tahap verifikasi berikutnya.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Input Data Pendaftaran):** Pengguna dapat memasukkan nomor telepon seluler atau alamat email yang valid pada form pendaftaran akun baru.
* **AC-02 (Validasi Ketersediaan Nomor/Email):** Sistem memvalidasi keunikan nomor HP atau email di database untuk memastikan belum pernah terdaftar sebelumnya.
* **AC-03 (Pengiriman Kode OTP):** Sistem mengirimkan kode verifikasi sekali pakai (*One-Time Password* / OTP) melalui SMS atau WhatsApp untuk nomor HP, atau melalui email untuk alamat email terdaftar.
* **AC-04 (Verifikasi Kode OTP):** Pengguna memasukkan kode OTP valid untuk mengonfirmasi kepemilikan nomor HP atau email.
* **AC-05 (Pembuatan 6-Digit PIN):** Setelah OTP terverifikasi, pengguna diwajibkan membuat dan mengonfirmasi 6-digit PIN keamanan sebagai kredensial transaksi.
* **AC-06 (Penyelesaian Registrasi):** Akun berhasil dibuat dan sistem mengarahkan pengguna ke tahap verifikasi KTP (Deferred e-KYC).

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Format nomor HP dan email harus sesuai dengan standar validasi yang berlaku.
* **BR-02:** PIN wajib terdiri dari tepat 6 digit angka numerik dan tidak boleh menggunakan kombinasi angka yang terlalu berurutan atau mudah ditebak.
* **BR-03:** Kode OTP memiliki masa kedaluwarsa terbatas dengan fitur permintaan ulang (*Resend OTP*) setelah jeda waktu tertentu.

---

## 4. Kebutuhan Data (Data Requirements)
* `phone_number` / `email`: Identitas akun pengguna.
* `otp_code`: Kode verifikasi sekali pakai beserta timestamp kedaluwarsa.
* `pin_hash`: Hash dari 6-digit PIN Transaksi pengguna.