# US-06 — Profil & Pengaturan Akun

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-Let,  
> **Saya ingin** mengelola informasi profil, status verifikasi email, PIN keamanan, preferensi bahasa, serta rincian akun melalui menu Profil,  
> **Agar** data pribadi dan keamanan akun saya selalu terbaharui dan terlindungi.

**Output:** Informasi profil pengguna terkelola dengan baik, status verifikasi akun/email terpantau, kredensial keamanan diperbarui sesuai kebutuhan, dan pengguna dapat keluar sesi atau menghapus akun dengan aman.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Ringkasan Identitas Profil):** Halaman utama Profil menampilkan inisial/foto profil, nama lengkap pengguna, alamat email tersensor (*masked*), dan nomor HP tersensor (*masked*).
* **AC-02 (Peringatan Status Verifikasi):** Sistem menampilkan notifikasi peringatan kondisional apabila status verifikasi KTP (e-KYC) atau verifikasi email pengguna belum selesai, beserta akses langsung untuk menyelesaikannya.
* **AC-03 (Pembaruan Data Profil):** Pengguna dapat mengakses sub-halaman ubah profil untuk mengganti foto profil, memperbarui nama lengkap, memperbarui nomor HP, serta memverifikasi alamat email melalui pengiriman kode/tautan verifikasi.
* **AC-04 (Validasi Simpan Perubahan):** Sistem mendeteksi perubahan pada formulir profil dan hanya mengaktifkan tombol simpan apabila terdapat pembaruan data yang valid.
* **AC-05 (Pengelolaan Keamanan & Nomor HP):** Melalui menu Kelola Akun, pengguna dapat melihat nomor HP terdaftar, mengubah 6-digit PIN keamanan (memasukkan PIN lama lalu PIN baru), serta mengajukan penghapusan akun permanen dengan konfirmasi keamanan.
* **AC-06 (Preferensi Bahasa & Referral):** Pengguna dapat mengganti preferensi bahasa website (Indonesia / Inggris) serta melihat dan membagikan kode referral pribadi.
* **AC-07 (Informasi Website & Keluar Sesi):** Halaman Profil menyediakan akses informasi versi website, Syarat & Ketentuan, Kebijakan Privasi, fitur beri penilaian, serta tombol Keluar (*Logout*) yang menghapus sesi aktif pengguna.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Fitur pengelolaan akun dirancang khusus untuk penggunaan personal dan tidak memuat opsi akun bisnis atau korporat.
* **BR-02:** Perubahan 6-digit PIN wajib melewati verifikasi PIN lama yang sah sebelum kredensial baru disimpan ke sistem.
* **BR-03:** Penghapusan akun bersifat permanen dan wajib melalui langkah konfirmasi eksplisit; setelah dikonfirmasi, seluruh token sesi aktif dihapus dan pengguna diarahkan kembali ke *Landing Page*.
* **BR-04:** Aksi keluar (*Logout*) wajib mengakhiri sesi aktif pengguna di peramban dan mengarahkan pengguna kembali ke *Landing Page*.

---

## 4. Kebutuhan Data (Data Requirements)
* `user_profile`: Data nama lengkap, URL foto profil, nomor HP, dan alamat email pengguna.
* `verification_flags`: Status verifikasi e-KYC KTP (`VERIFIED` / `UNVERIFIED`) dan status verifikasi email.
* `referral_code`: Kode unik referral milik pengguna.
* `language_preference`: Preferensi bahasa antarmuka website (`ID`, `EN`).
* `pin_hash`: Hash kredensial 6-digit PIN keamanan pengguna.
* `website_metadata`: Informasi versi website, dokumen Syarat & Ketentuan, serta Kebijakan Privasi.