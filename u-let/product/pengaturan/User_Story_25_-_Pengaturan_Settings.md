# US-25 — Pengaturan (Settings)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** mengakses menu pengaturan untuk melihat dan mengelola informasi profil, PIN keamanan, serta akun e-wallet yang tertaut melalui satu pusat navigasi,  
> **Agar** saya dapat mengatur keamanan dan informasi akun saya sesuai kebutuhan pada website U-LET.

**Output:** Pusat navigasi pengaturan akun tersaji secara terpusat, pengguna dapat diarahkan menuju modul pengelolaan profil (US-06) dan akun tertaut (US-07), serta dapat memperbarui PIN keamanan secara mandiri melalui alur verifikasi yang aman.

---

## 2. Deskripsi Fitur & Fungsionalitas

Fitur Pengaturan (*Settings*) merupakan pusat navigasi terpadu pada website U-LET yang memudahkan pengguna untuk mengakses dan mengelola pengaturan akun serta preferensi keamanan mereka dalam satu tempat tanpa duplikasi fungsi.

### A. Pusat Navigasi Pengaturan Akun
* **Profil:** Menghubungkan pengguna secara langsung ke halaman pengelolaan data pribadi, foto profil, dan status verifikasi email sebagaimana diatur dalam **US-06 — Profil & Pengaturan Akun**.
* **PIN Keamanan:** Mengarahkan pengguna ke bagian **Kelola Akun** untuk melakukan pembaruan 6-digit PIN masuk/transaksi secara aman.
* **Kelola Akun Tertaut:** Menampilkan ringkasan status keterhubungan akun e-wallet dan menyediakan akses langsung menuju **US-07 — Menghubungkan dan Mengelola E-Wallet**.
* **Preferensi Lainnya:** Mempertahankan seluruh opsi pengaturan tambahan yang telah dirancang pada modul sebelumnya tanpa mengubah fungsi dasarnya.

### B. Pengelolaan PIN Keamanan (Ubah PIN Masuk)
* Pengguna dapat memperbarui 6-digit PIN keamanan dengan mengisi formulir perubahan PIN yang terdiri atas tiga kolom wajib: **PIN Saat Ini**, **PIN Baru**, dan **Konfirmasi PIN Baru**.
* Sistem melakukan validasi kecocokan PIN saat ini, memastikan PIN baru berbeda dari PIN sebelumnya, serta memverifikasi kesesuaian antara PIN baru dan konfirmasi PIN baru sebelum menyimpan perubahan ke basis data terenkripsi.

---

## 3. Alur Penggunaan Fitur (Main Flow & Scenarios)

### A. Mengakses Halaman Pengaturan
1. Pengguna masuk ke website U-LET dan membuka menu **Pengaturan** dari halaman utama atau dashboard.
2. Sistem menampilkan daftar opsi pengaturan akun yang meliputi **Profil**, **PIN Keamanan**, **Kelola Akun Tertaut**, serta opsi pengaturan lainnya.
3. Pengguna memilih salah satu menu pengaturan yang ingin dikelola.

### B. Navigasi ke Pengaturan Profil
1. Pengguna memilih menu **Profil** pada halaman Pengaturan.
2. Sistem mengarahkan pengguna ke halaman Profil dan Pengaturan sesuai ketentuan pada **US-06**.
3. Pengguna mengelola data pribadi dan menyimpan perubahan yang diperlukan.

### C. Mengubah PIN Keamanan
1. Pengguna memilih menu **PIN Keamanan** pada halaman Pengaturan, lalu sistem membuka bagian **Kelola Akun**.
2. Pengguna memilih opsi **Ubah PIN Masuk**.
3. Sistem menampilkan formulir yang memuat kolom **PIN Saat Ini**, **PIN Baru**, dan **Konfirmasi PIN Baru**.
4. Pengguna melengkapi seluruh kolom input dan menekan tombol **Simpan**.
5. Sistem memvalidasi kebenaran PIN saat ini, memastikan PIN baru tidak sama dengan PIN lama, dan mencocokkan PIN baru dengan kolom konfirmasi.
6. Apabila seluruh validasi berhasil, sistem menyimpan perubahan PIN dalam format terenkripsi dan menampilkan notifikasi keberhasilan.

### D. Navigasi ke Kelola Akun Tertaut
1. Pengguna memilih menu **Kelola Akun Tertaut** pada halaman Pengaturan.
2. Sistem menampilkan ringkasan informasi e-wallet yang terhubung beserta tombol **Kelola**.
3. Pengguna menekan tombol **Kelola**, dan sistem mengarahkan pengguna ke halaman pengelolaan akun tertaut sesuai ketentuan pada **US-07**.

---

## 4. Ketentuan Sistem & Aturan Bisnis (Business Rules)
* **BR-01:** Halaman Pengaturan hanya dapat diakses oleh pengguna yang memiliki sesi login aktif pada website U-LET.
* **BR-02:** US-25 berperan sebagai pusat navigasi pengaturan; pengelolaan profil merujuk sepenuhnya pada **US-06** dan pengelolaan akun e-wallet merujuk pada **US-07** untuk mencegah duplikasi sistem.
* **BR-03:** Pengubahan PIN keamanan wajib melalui verifikasi **PIN Saat Ini** yang sah terlebih dahulu.
* **BR-04:** **PIN Baru** dan **Konfirmasi PIN Baru** harus identik dan terdiri dari 6 digit angka valid.
* **BR-05:** **PIN Baru** tidak diperbolehkan sama dengan PIN yang sedang digunakan sebelumnya.
* **BR-06:** Kredensial PIN pengguna wajib disimpan menggunakan algoritma *hashing*/enkripsi yang aman dan tidak boleh disimpan dalam bentuk teks biasa (*plain text*).
* **BR-07:** Apabila terjadi kesalahan validasi (PIN saat ini salah, kolom kosong, PIN baru sama dengan PIN lama, atau tidak cocok dengan konfirmasi) maupun gangguan sistem, sistem wajib menolak penyimpanan dan menampilkan pesan pemberitahuan yang jelas.

---

## 5. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Pengguna dapat mengakses halaman Pengaturan setelah berhasil masuk ke website U-LET.
* **AC-02:** Sistem menampilkan daftar menu pengaturan akun yang mencakup Profil, PIN Keamanan, Kelola Akun Tertaut, serta opsi pengaturan lainnya.
* **AC-03:** Memilih menu Profil mengarahkan pengguna ke halaman pengelolaan profil sesuai ketentuan **US-06**.
* **AC-04:** Memilih menu PIN Keamanan mengarahkan pengguna ke bagian Kelola Akun dan menampilkan opsi Ubah PIN Masuk.
* **AC-05:** Halaman Ubah PIN Masuk menyediakan kolom input untuk PIN Saat Ini, PIN Baru, dan Konfirmasi PIN Baru.
* **AC-06:** Sistem memvalidasi kebenaran PIN Saat Ini sebelum memproses perubahan PIN.
* **AC-07:** Sistem menolak perubahan apabila PIN Baru sama dengan PIN sebelumnya atau tidak cocok dengan Konfirmasi PIN Baru.
* **AC-08:** Sistem menyimpan PIN baru secara aman dan menampilkan notifikasi keberhasilan apabila seluruh kriteria validasi terpenuhi.
* **AC-09:** Memilih menu Kelola Akun Tertaut menampilkan informasi singkat akun terhubung dan mengarahkan pengguna ke halaman pengelolaan sesuai **US-07**.
* **AC-10:** Seluruh fitur pengaturan lainnya tetap tersedia dan berjalan sesuai rancangan sebelumnya tanpa perubahan fungsi.

---

## 6. Kebutuhan Data (Data Requirements)
* `user_id`: Identifier unik pengguna U-LET yang sedang aktif.
* `profile_reference`: Referensi data profil pengguna yang dikelola melalui US-06.
* `linked_wallets_summary`: Ringkasan status koneksi e-wallet tertaut yang merujuk pada US-07.
* `current_pin_input`: Input 6-digit PIN saat ini untuk proses verifikasi identitas.
* `new_pin_hash`: Hash terenkripsi dari 6-digit PIN baru yang disimpan ke basis data keamanan.
* `pin_updated_at`: Timestamp pembaruan terakhir kredensial PIN keamanan pengguna.