# US-03 — Login & Autentikasi Pengguna

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna terdaftar U-Let,  
> **Saya ingin** masuk ke akun menggunakan nomor HP atau email beserta PIN 6-digit atau otentikasi biometrik,  
> **Agar** saya dapat mengakses kembali dashboard dan seluruh fitur keuangan saya dengan aman.

**Output:** Sesi pengguna aktif terverifikasi, proteksi perangkat baru divalidasi (jika ada), dan pengguna diarahkan ke Dashboard Utama.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Input Kredensial):** Pengguna memasukkan nomor telepon atau email terdaftar pada halaman login.
* **AC-02 (Metode Autentikasi):** Pengguna dapat memasukkan 6-digit PIN keamanan atau menggunakan opsi otentikasi biometrik (*Fingerprint / Face ID*) yang tersedia pada perangkat tepercaya.
* **AC-03 (Proteksi Perangkat Baru - 2FA):** Login yang terdeteksi dari perangkat baru atau tidak dikenal akan memicu pengiriman dan verifikasi OTP otomatis sebelum sesi diberikan.
* **AC-04 (Penanganan Percobaan Gagal):** Sistem memberikan peringatan dan pembatasan sementara (*lockout*) apabila terjadi kesalahan input PIN berulang kali melampaui batas toleransi.
* **AC-05 (Akses Dashboard):** Autentikasi yang berhasil akan menutup sesi login dan mengarahkan pengguna langsung ke Dashboard Utama U-Let.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Proses login hanya dapat dilakukan menggunakan kredensial (nomor HP/email dan PIN) yang telah terdaftar dan aktif di sistem.
* **BR-02:** Fitur biometrik hanya dapat diaktifkan setelah verifikasi PIN pertama berhasil dilakukan pada perangkat yang didukung.
* **BR-03:** Sistem wajib memberlakukan verifikasi tambahan (OTP 2FA) demi keamanan mutlak apabila login dilakukan dari perangkat yang belum pernah dikenali sebelumnya.

---

## 4. Kebutuhan Data (Data Requirements)
* `user_identifier`: Nomor HP atau email terdaftar.
* `pin_hash`: Hash verifikasi PIN 6-digit.
* `device_id`: Identifikasi perangkat unik untuk deteksi login.
* `biometric_token`: Token status otentikasi biometrik pengguna.
* `session_token`: Token akses sesi aktif setelah login berhasil.