# US-01 — Landing Page

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** calon pengguna U-Let,  
> **Saya ingin** melihat halaman pembuka (Landing Page) yang memuat informasi pengenalan website serta tombol akses cepat untuk mendaftar akun baru atau masuk ke akun yang sudah terdaftar,  
> **Agar** saya dapat memulai navigasi website dengan mudah.

**Output:** Pengguna disajikan halaman pembuka (Landing Page) yang informatif dengan opsi akses cepat menuju proses registrasi atau login.

---

## 2. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01 (Landing Page & Branding):** Website menampilkan halaman pembuka (*Landing Page*) yang memuat logo resmi dan identitas website U-Let.
* **AC-02 (Dual CTA Buttons):** Halaman pembuka menyediakan dua tombol *Call to Action* (CTA) utama yang jelas dan mudah diakses, yaitu tombol "Daftar Akun Baru" dan tombol "Masuk".
* **AC-03 (Navigasi Pendaftaran):** Memilih tombol "Daftar Akun Baru" mengarahkan pengguna ke modul proses registrasi akun.
* **AC-04 (Navigasi Masuk):** Memilih tombol "Masuk" mengarahkan pengguna ke modul autentikasi login akun terdaftar.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Seluruh pengguna baru maupun pengguna yang belum memiliki sesi aktif wajib melalui halaman pembuka (*Landing Page*).
* **BR-02:** Halaman pembuka harus secara transparan menyajikan pilihan bagi pengguna untuk membuat akun baru atau masuk ke akun yang sudah ada tanpa hambatan navigasi.

---

## 4. Kebutuhan Data (Data Requirements)
* `website_session_state`: Status sesi awal website (*First-time visit* / *Unauthenticated session state*).